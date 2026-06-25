import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

export const PlatformDataSource = new DataSource({
  name: 'platform',
  type: 'postgres',
  host: process.env.PLATFORM_DB_HOST || 'localhost',
  port: parseInt(process.env.PLATFORM_DB_PORT || '5432', 10),
  database: process.env.PLATFORM_DB_NAME || 'recolayer_platform',
  username: process.env.PLATFORM_DB_USER || 'recolayer_platform',
  password: process.env.PLATFORM_DB_PASSWORD || 'recolayer_dev_password',
  entities: [__dirname + '/entities/*{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});
