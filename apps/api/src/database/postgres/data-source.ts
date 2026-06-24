import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// __dirname = apps/api/src/database/postgres — 5 levels from repo root
dotenv.config({ path: join(__dirname, '../../../../../.env') });

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  database: process.env.POSTGRES_DB || 'recolayer',
  username: process.env.POSTGRES_USER || 'recolayer',
  password: process.env.POSTGRES_PASSWORD || 'recolayer_dev_password',
  entities: [join(__dirname, '../../**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, './migrations/*{.ts,.js}')],
  synchronize: false,
  logging: true,
});
