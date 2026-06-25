import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { TenantRequest } from '../middleware/tenant-context.middleware';

export const TenantDb = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): DataSource => {
    const req = ctx.switchToHttp().getRequest<TenantRequest>();
    if (!req.tenantDataSource) {
      throw new UnauthorizedException('No tenant context. Use your subdomain URL to access this endpoint.');
    }
    return req.tenantDataSource;
  },
);

export const TenantSlug = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const req = ctx.switchToHttp().getRequest<TenantRequest>();
    return req.tenantSlug;
  },
);
