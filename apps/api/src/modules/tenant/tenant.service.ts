import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { Tenant } from './entities/tenant.entity';
import { ApiKey } from './entities/api-key.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantService {
  constructor(
    @InjectRepository(Tenant) private readonly tenantRepo: Repository<Tenant>,
    @InjectRepository(ApiKey) private readonly apiKeyRepo: Repository<ApiKey>,
  ) {}

  async create(dto: CreateTenantDto): Promise<Tenant> {
    const slug = dto.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const tenant = this.tenantRepo.create({ ...dto, slug });
    return this.tenantRepo.save(tenant);
  }

  async findById(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepo.findOne({ where: { id } });
    if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);
    return tenant;
  }

  async generateApiKey(tenantId: string, name: string): Promise<ApiKey> {
    const key = `rl_${uuidv4().replace(/-/g, '')}`;
    const apiKey = this.apiKeyRepo.create({ key, name, tenantId });
    return this.apiKeyRepo.save(apiKey);
  }

  async validateApiKey(key: string): Promise<ApiKey | null> {
    return this.apiKeyRepo.findOne({
      where: { key, isActive: true },
      relations: ['tenant'],
    });
  }

  async listApiKeys(tenantId: string): Promise<ApiKey[]> {
    return this.apiKeyRepo.find({ where: { tenantId } });
  }

  async revokeApiKey(id: string, tenantId: string): Promise<void> {
    await this.apiKeyRepo.update({ id, tenantId }, { isActive: false });
  }
}
