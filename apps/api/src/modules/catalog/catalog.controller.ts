import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Version,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

import { CatalogService } from './catalog.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { ProductResponseDto, PaginatedProductsDto } from './dto/product-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantDb } from '../../common/decorators/tenant-db.decorator';

@ApiTags('Catalog')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiResponse({ status: 401, description: 'Unauthorized — missing or invalid JWT' })
@Controller('catalog/products')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Create a product' })
  @ApiResponse({ status: 201, type: ProductResponseDto })
  create(
    @TenantDb() ds: DataSource,
    @CurrentUser() user: { tenantId: string },
    @Body() dto: CreateProductDto,
  ) {
    return this.catalogService.createProduct(ds, user.tenantId, dto);
  }

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'List products' })
  @ApiResponse({ status: 200, type: PaginatedProductsDto })
  findAll(@TenantDb() ds: DataSource, @Query() query: ListProductsDto) {
    return this.catalogService.findAll(ds, query.page, query.limit);
  }

  @Get(':id')
  @Version('1')
  @ApiOperation({ summary: 'Get a product by ID' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Product not found' })
  findOne(@TenantDb() ds: DataSource, @Param('id', ParseUUIDPipe) id: string) {
    return this.catalogService.findById(ds, id);
  }

  @Put(':id')
  @Version('1')
  @ApiOperation({ summary: 'Update a product' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, type: ProductResponseDto })
  update(
    @TenantDb() ds: DataSource,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateProductDto>,
  ) {
    return this.catalogService.update(ds, id, dto);
  }

  @Delete(':id')
  @Version('1')
  @ApiOperation({ summary: 'Soft-delete a product' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  remove(@TenantDb() ds: DataSource, @Param('id', ParseUUIDPipe) id: string) {
    return this.catalogService.remove(ds, id);
  }
}
