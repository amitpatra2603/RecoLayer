import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PlatformTenant, TenantPlan, TenantStatus } from './entities/tenant.entity';
import { TenantDatabase } from './entities/tenant-database.entity';

export interface CreateTenantData {
  slug: string;
  companyName: string;
  ownerName: string;
  ownerEmail: string;
  ownerMobile?: string;
  plan?: TenantPlan;
}

export interface TenantDbConfig {
  dbName: string;
  dbHost: string;
  dbPort: number;
  dbUser: string;
  dbPassword: string;
}

@Injectable()
export class PlatformTenantService {
  constructor(
    @InjectRepository(PlatformTenant, 'platform')
    private readonly tenantRepo: Repository<PlatformTenant>,
    @InjectRepository(TenantDatabase, 'platform')
    private readonly tenantDbRepo: Repository<TenantDatabase>,
  ) {}

  async isSlugTaken(slug: string): Promise<boolean> {
    return (await this.tenantRepo.count({ where: { slug } })) > 0;
  }

  async isEmailTaken(email: string): Promise<boolean> {
    return (await this.tenantRepo.count({ where: { ownerEmail: email } })) > 0;
  }

  async create(data: CreateTenantData): Promise<PlatformTenant> {
    const tenant = this.tenantRepo.create({
      ...data,
      plan: data.plan ?? TenantPlan.FREE_TRIAL,
      status: TenantStatus.PROVISIONING,
    });
    return this.tenantRepo.save(tenant);
  }

  async saveTenantDatabase(tenantId: string, cfg: TenantDbConfig): Promise<TenantDatabase> {
    const record = this.tenantDbRepo.create({ tenantId, ...cfg });
    return this.tenantDbRepo.save(record);
  }

  async activate(tenantId: string): Promise<void> {
    await this.tenantRepo.update(tenantId, { status: TenantStatus.ACTIVE });
  }

  async delete(tenantId: string): Promise<void> {
    await this.tenantRepo.delete(tenantId);
  }

  async findBySlug(slug: string): Promise<PlatformTenant | null> {
    return this.tenantRepo.findOne({ where: { slug } });
  }

  async findBySlugOrFail(slug: string): Promise<PlatformTenant> {
    const tenant = await this.findBySlug(slug);
    if (!tenant) throw new NotFoundException(`Tenant "${slug}" not found`);
    return tenant;
  }

  async findDatabaseBySlug(slug: string): Promise<TenantDatabase | null> {
    const tenant = await this.tenantRepo.findOne({
      where: { slug },
      relations: ['database'],
    });
    return tenant?.database ?? null;
  }

  async findDatabaseByTenantId(tenantId: string): Promise<TenantDatabase | null> {
    return this.tenantDbRepo.findOne({ where: { tenantId } });
  }
}
