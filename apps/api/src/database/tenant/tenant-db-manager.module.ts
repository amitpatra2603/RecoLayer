import { Module } from '@nestjs/common';

import { TenantDatabaseManager } from './tenant-db-manager.service';
import { PlatformDatabaseModule } from '../platform/platform-database.module';

@Module({
  imports: [PlatformDatabaseModule],
  providers: [TenantDatabaseManager],
  exports: [TenantDatabaseManager],
})
export class TenantDatabaseModule {}
