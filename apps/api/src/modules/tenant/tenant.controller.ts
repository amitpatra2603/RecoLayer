import { Controller, Get, Post, Body, Param, Delete, UseGuards, Version, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';

import { TenantService } from './tenant.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Tenant')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiResponse({ status: 401, description: 'Unauthorized — missing or invalid JWT' })
@Controller('tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Get current tenant' })
  @ApiResponse({
    status: 200,
    description: 'Tenant details',
    schema: {
      properties: {
        id: { type: 'string', format: 'uuid' },
        name: { type: 'string' },
        plan: { type: 'string', enum: ['free', 'starter', 'growth', 'enterprise'] },
        websiteUrl: { type: 'string', nullable: true },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  getTenant(@CurrentUser() user: { tenantId: string }) {
    return this.tenantService.findById(user.tenantId);
  }

  @Get('api-keys')
  @Version('1')
  @ApiOperation({ summary: 'List API keys' })
  @ApiResponse({
    status: 200,
    description: 'Array of API keys (secret masked)',
    schema: {
      type: 'array',
      items: {
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          keyPrefix: { type: 'string', example: 'rl_live_abc1' },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  listApiKeys(@CurrentUser() user: { tenantId: string }) {
    return this.tenantService.listApiKeys(user.tenantId);
  }

  @Post('api-keys')
  @Version('1')
  @ApiOperation({ summary: 'Generate a new API key' })
  @ApiBody({ schema: { properties: { name: { type: 'string', example: 'Production key' } }, required: ['name'] } })
  @ApiResponse({
    status: 201,
    description: 'New API key — the full key is only shown once',
    schema: {
      properties: {
        id: { type: 'string', format: 'uuid' },
        name: { type: 'string' },
        key: { type: 'string', example: 'rl_live_abc123...', description: 'Full key — save it now' },
      },
    },
  })
  generateApiKey(
    @CurrentUser() user: { tenantId: string },
    @Body('name') name: string,
  ) {
    return this.tenantService.generateApiKey(user.tenantId, name);
  }

  @Delete('api-keys/:id')
  @Version('1')
  @ApiOperation({ summary: 'Revoke an API key' })
  @ApiParam({ name: 'id', description: 'API key UUID' })
  @ApiResponse({ status: 200, description: 'API key revoked' })
  @ApiResponse({ status: 404, description: 'API key not found' })
  revokeApiKey(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: { tenantId: string }) {
    return this.tenantService.revokeApiKey(id, user.tenantId);
  }
}
