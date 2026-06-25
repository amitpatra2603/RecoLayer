import { Module } from '@nestjs/common';

import { TenantController } from './tenant.controller';
import { TenantService } from './tenant.service';
import { PlatformDatabaseModule } from '../../database/platform/platform-database.module';

@Module({
  imports: [PlatformDatabaseModule],
  controllers: [TenantController],
  providers: [TenantService],
  exports: [TenantService],
})
export class TenantModule {}
