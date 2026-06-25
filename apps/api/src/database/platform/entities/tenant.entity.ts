import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
} from 'typeorm';

import { TenantDatabase } from './tenant-database.entity';

export enum TenantPlan {
  FREE_TRIAL = 'free_trial',
  STARTER = 'starter',
  GROWTH = 'growth',
  ENTERPRISE = 'enterprise',
}

export enum TenantStatus {
  PROVISIONING = 'provisioning',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

@Entity('tenants')
export class PlatformTenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 30 })
  slug: string;

  @Column({ length: 100 })
  companyName: string;

  @Column({ length: 100 })
  ownerName: string;

  @Column({ unique: true, length: 255 })
  ownerEmail: string;

  @Column({ nullable: true, length: 20 })
  ownerMobile: string;

  @Column({ type: 'enum', enum: TenantPlan, default: TenantPlan.FREE_TRIAL })
  plan: TenantPlan;

  @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.PROVISIONING })
  status: TenantStatus;

  @OneToOne(() => TenantDatabase, (db) => db.tenant, { nullable: true, eager: false })
  database: TenantDatabase;

  @CreateDateColumn()
  createdAt: Date;
}
