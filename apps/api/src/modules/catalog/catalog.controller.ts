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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { CatalogService } from './catalog.service';
import { CreateProductDto } from './dto/create-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Catalog')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('catalog/products')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Create a product' })
  create(@CurrentUser() user: { tenantId: string }, @Body() dto: CreateProductDto) {
    return this.catalogService.createProduct(user.tenantId, dto);
  }

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'List products' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(
    @CurrentUser() user: { tenantId: string },
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.catalogService.findAll(user.tenantId, +page, +limit);
  }

  @Get(':id')
  @Version('1')
  @ApiOperation({ summary: 'Get a product by ID' })
  findOne(@CurrentUser() user: { tenantId: string }, @Param('id') id: string) {
    return this.catalogService.findById(id, user.tenantId);
  }

  @Put(':id')
  @Version('1')
  @ApiOperation({ summary: 'Update a product' })
  update(
    @CurrentUser() user: { tenantId: string },
    @Param('id') id: string,
    @Body() dto: Partial<CreateProductDto>,
  ) {
    return this.catalogService.update(id, user.tenantId, dto);
  }

  @Delete(':id')
  @Version('1')
  @ApiOperation({ summary: 'Delete a product' })
  remove(@CurrentUser() user: { tenantId: string }, @Param('id') id: string) {
    return this.catalogService.remove(id, user.tenantId);
  }
}
