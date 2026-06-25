import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

import { TenantDatabaseManager } from '../../database/tenant/tenant-db-manager.service';
import { PlatformTenantService } from '../../database/platform/platform-tenant.service';

export interface TenantRequest extends Request {
  tenantSlug: string;
  tenantId: string;
  tenantDataSource: DataSource;
}

@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantContextMiddleware.name);

  constructor(
    private readonly tenantDbManager: TenantDatabaseManager,
    private readonly platformTenantService: PlatformTenantService,
    private readonly config: ConfigService,
  ) {}

  async use(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const slug = this.extractSlug(req);

    if (slug) {
      try {
        const [tenant, dataSource] = await Promise.all([
          this.platformTenantService.findBySlug(slug),
          this.tenantDbManager.getDataSource(slug),
        ]);

        if (tenant && dataSource) {
          (req as TenantRequest).tenantSlug = slug;
          (req as TenantRequest).tenantId = tenant.id;
          (req as TenantRequest).tenantDataSource = dataSource;
        }
      } catch (err) {
        this.logger.warn(`Could not load tenant context for slug "${slug}": ${(err as Error).message}`);
      }
    }

    next();
  }

  private extractSlug(req: Request): string | null {
    const host = req.hostname;
    const appDomain = this.config.get<string>('appDomain', 'recolayer.app');

    const suffix = `.${appDomain}`;
    if (host && host.endsWith(suffix)) {
      const subdomain = host.slice(0, -suffix.length);
      if (subdomain && !subdomain.includes('.')) return subdomain;
    }

    // Local dev fallback: ?tenant=slug or X-Tenant-Slug header
    if (this.config.get('nodeEnv') === 'development') {
      const header = req.headers['x-tenant-slug'] as string | undefined;
      if (header) return header;

      const param = (req.query as Record<string, string>)['tenant'];
      if (param) return param;
    }

    return null;
  }
}
