import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { PlatformTenant } from './entities/tenant.entity';
import { TenantDatabase } from './entities/tenant-database.entity';
import { PlatformTenantService } from './platform-tenant.service';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      name: 'platform',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        name: 'platform',
        type: 'postgres',
        host: config.get<string>('platformDb.host', 'localhost'),
        port: config.get<number>('platformDb.port', 5432),
        database: config.get<string>('platformDb.database', 'recolayer_platform'),
        username: config.get<string>('platformDb.username', 'recolayer_platform'),
        password: config.get<string>('platformDb.password', 'recolayer_dev_password'),
        entities: [PlatformTenant, TenantDatabase],
        migrations: [__dirname + '/migrations/*{.ts,.js}'],
        synchronize: false,
        migrationsRun: true,
        logging: config.get('nodeEnv') === 'development',
        ssl: config.get('nodeEnv') === 'production' ? { rejectUnauthorized: false } : false,
      }),
    }),
    TypeOrmModule.forFeature([PlatformTenant, TenantDatabase], 'platform'),
  ],
  providers: [PlatformTenantService],
  exports: [PlatformTenantService],
})
export class PlatformDatabaseModule {}
