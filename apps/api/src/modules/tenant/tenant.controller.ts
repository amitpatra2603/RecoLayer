import { Controller, Get, Post, Body, Param, Delete, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { TenantService } from './tenant.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Tenant')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Get current tenant' })
  getTenant(@CurrentUser() user: { tenantId: string }) {
    return this.tenantService.findById(user.tenantId);
  }

  @Get('api-keys')
  @Version('1')
  @ApiOperation({ summary: 'List API keys' })
  listApiKeys(@CurrentUser() user: { tenantId: string }) {
    return this.tenantService.listApiKeys(user.tenantId);
  }

  @Post('api-keys')
  @Version('1')
  @ApiOperation({ summary: 'Generate a new API key' })
  generateApiKey(
    @CurrentUser() user: { tenantId: string },
    @Body('name') name: string,
  ) {
    return this.tenantService.generateApiKey(user.tenantId, name);
  }

  @Delete('api-keys/:id')
  @Version('1')
  @ApiOperation({ summary: 'Revoke an API key' })
  revokeApiKey(@Param('id') id: string, @CurrentUser() user: { tenantId: string }) {
    return this.tenantService.revokeApiKey(id, user.tenantId);
  }
}
