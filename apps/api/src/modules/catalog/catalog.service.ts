import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from './entities/product.entity';
import { Category } from './entities/category.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { Neo4jService } from '../../database/neo4j/neo4j.service';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
    private readonly neo4j: Neo4jService,
  ) {}

  async createProduct(tenantId: string, dto: CreateProductDto): Promise<Product> {
    const product = this.productRepo.create({ ...dto, tenantId });
    const saved = await this.productRepo.save(product);

    // Mirror product node in Neo4j for graph-based recommendations
    await this.neo4j.write(
      `MERGE (p:Product {id: $id, tenantId: $tenantId})
       SET p.name = $name, p.categoryId = $categoryId`,
      { id: saved.id, tenantId, name: saved.name, categoryId: saved.categoryId ?? null },
    );

    return saved;
  }

  async findAll(tenantId: string, page = 1, limit = 20) {
    const [items, total] = await this.productRepo.findAndCount({
      where: { tenantId, isActive: true },
      relations: ['category'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string, tenantId: string): Promise<Product> {
    const product = await this.productRepo.findOne({
      where: { id, tenantId },
      relations: ['category'],
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateProductDto>): Promise<Product> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await this.productRepo.update({ id, tenantId }, dto as any);
    return this.findById(id, tenantId);
  }

  async remove(id: string, tenantId: string): Promise<void> {
    await this.productRepo.update({ id, tenantId }, { isActive: false });
  }
}
