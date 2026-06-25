import { Controller, Get, Post, Body, Param, Delete, UseGuards, Version, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';

import { TenantService } from './tenant.service';
import { PlatformTenantService } from '../../database/platform/platform-tenant.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantDb } from '../../common/decorators/tenant-db.decorator';
import { DataSource } from 'typeorm';

@ApiTags('Tenant')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiResponse({ status: 401, description: 'Unauthorized — missing or invalid JWT' })
@Controller('tenant')
export class TenantController {
  constructor(
    private readonly tenantService: TenantService,
    private readonly platformTenantService: PlatformTenantService,
  ) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Get current tenant info' })
  getTenant(@CurrentUser() user: { tenantSlug: string }) {
    return this.platformTenantService.findBySlug(user.tenantSlug);
  }

  @Get('api-keys')
  @Version('1')
  @ApiOperation({ summary: 'List API keys' })
  listApiKeys(@TenantDb() ds: DataSource) {
    return this.tenantService.listApiKeys(ds);
  }

  @Post('api-keys')
  @Version('1')
  @ApiOperation({ summary: 'Generate a new API key' })
  @ApiBody({ schema: { properties: { name: { type: 'string', example: 'Production key' } }, required: ['name'] } })
  @ApiResponse({ status: 201, description: 'New API key — the full key is only shown once' })
  generateApiKey(@TenantDb() ds: DataSource, @Body('name') name: string) {
    return this.tenantService.generateApiKey(ds, name);
  }

  @Delete('api-keys/:id')
  @Version('1')
  @ApiOperation({ summary: 'Revoke an API key' })
  @ApiParam({ name: 'id', description: 'API key UUID' })
  revokeApiKey(@TenantDb() ds: DataSource, @Param('id', ParseUUIDPipe) id: string) {
    return this.tenantService.revokeApiKey(ds, id);
  }
}
