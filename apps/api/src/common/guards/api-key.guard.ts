import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { DataSource } from 'typeorm';

import { TenantService } from '../../modules/tenant/tenant.service';
import { TenantRequest } from '../middleware/tenant-context.middleware';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly tenantService: TenantService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & Partial<TenantRequest>>();

    const apiKey = (request.headers['x-api-key'] as string) || (request.query['apiKey'] as string);
    if (!apiKey) throw new UnauthorizedException('API key required');

    const ds: DataSource | undefined = request.tenantDataSource;
    if (!ds) throw new UnauthorizedException('No tenant context — use your subdomain URL');

    const key = await this.tenantService.validateApiKey(ds, apiKey);
    if (!key) throw new UnauthorizedException('Invalid or revoked API key');

    await ds.getRepository('api_keys').update(key.id, { lastUsedAt: new Date() }).catch(() => null);

    return true;
  }
}
