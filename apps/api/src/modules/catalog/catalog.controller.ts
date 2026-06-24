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

import { CatalogService } from './catalog.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { ProductResponseDto, PaginatedProductsDto } from './dto/product-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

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
  @ApiResponse({ status: 201, description: 'Product created', type: ProductResponseDto })
  create(@CurrentUser() user: { tenantId: string }, @Body() dto: CreateProductDto) {
    return this.catalogService.createProduct(user.tenantId, dto);
  }

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'List products' })
  @ApiResponse({ status: 200, description: 'Paginated product list', type: PaginatedProductsDto })
  findAll(@CurrentUser() user: { tenantId: string }, @Query() query: ListProductsDto) {
    return this.catalogService.findAll(user.tenantId, query.page, query.limit);
  }

  @Get(':id')
  @Version('1')
  @ApiOperation({ summary: 'Get a product by ID' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, description: 'Product details', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Product not found' })
  findOne(@CurrentUser() user: { tenantId: string }, @Param('id', ParseUUIDPipe) id: string) {
    return this.catalogService.findById(id, user.tenantId);
  }

  @Put(':id')
  @Version('1')
  @ApiOperation({ summary: 'Update a product' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, description: 'Updated product', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Product not found' })
  update(
    @CurrentUser() user: { tenantId: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateProductDto>,
  ) {
    return this.catalogService.update(id, user.tenantId, dto);
  }

  @Delete(':id')
  @Version('1')
  @ApiOperation({ summary: 'Soft-delete a product (sets isActive = false)' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, description: 'Product deactivated' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  remove(@CurrentUser() user: { tenantId: string }, @Param('id', ParseUUIDPipe) id: string) {
    return this.catalogService.remove(id, user.tenantId);
  }
}
