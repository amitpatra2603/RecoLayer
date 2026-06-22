import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

import { TenantService } from '../../modules/tenant/tenant.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly tenantService: TenantService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = request.headers['x-api-key'] as string;

    if (!apiKey) throw new UnauthorizedException('API key required');

    const key = await this.tenantService.validateApiKey(apiKey);
    if (!key) throw new UnauthorizedException('Invalid API key');

    // Attach tenantId to request body and request object for downstream use
    (request as Request & { tenantId: string }).tenantId = key.tenantId;
    request.body = { ...request.body, tenantId: key.tenantId };

    return true;
  }
}
