import { DataSource, DataSourceOptions } from 'typeorm';

export interface TenantDbCredentials {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

export function createTenantDataSource(creds: TenantDbCredentials): DataSource {
  const options: DataSourceOptions = {
    type: 'postgres',
    host: creds.host,
    port: creds.port,
    database: creds.database,
    username: creds.username,
    password: creds.password,
    entities: [__dirname + '/../../modules/**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    synchronize: false,
    migrationsRun: false,
    logging: process.env.NODE_ENV === 'development',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  };
  return new DataSource(options);
}
