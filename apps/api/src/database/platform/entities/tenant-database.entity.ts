import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';

import { PlatformTenant } from './tenant.entity';

@Entity('tenant_databases')
export class TenantDatabase {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tenantId: string;

  @OneToOne(() => PlatformTenant, (tenant) => tenant.database)
  @JoinColumn({ name: 'tenantId' })
  tenant: PlatformTenant;

  @Column({ length: 100 })
  dbName: string;

  @Column({ length: 255 })
  dbHost: string;

  @Column({ default: 5432 })
  dbPort: number;

  @Column({ length: 100 })
  dbUser: string;

  @Column({ length: 255 })
  dbPassword: string;

  @CreateDateColumn()
  createdAt: Date;
}
