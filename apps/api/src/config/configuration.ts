export default () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),

  appDomain: process.env.APP_DOMAIN || 'recolayer.app',

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    expiry: process.env.JWT_EXPIRY || '7d',
  },

  // Platform (registry) database
  platformDb: {
    host: process.env.PLATFORM_DB_HOST || 'localhost',
    port: parseInt(process.env.PLATFORM_DB_PORT || '5432', 10),
    database: process.env.PLATFORM_DB_NAME || 'recolayer_platform',
    username: process.env.PLATFORM_DB_USER || 'recolayer_platform',
    password: process.env.PLATFORM_DB_PASSWORD || 'recolayer_dev_password',
  },

  // Postgres admin credentials — used to CREATE DATABASE for new tenants
  adminDb: {
    host: process.env.DB_ADMIN_HOST || 'localhost',
    port: parseInt(process.env.DB_ADMIN_PORT || '5432', 10),
    user: process.env.DB_ADMIN_USER || 'postgres',
    password: process.env.DB_ADMIN_PASSWORD || 'postgres',
  },

  neo4j: {
    uri: process.env.NEO4J_URI || 'bolt://localhost:7687',
    user: process.env.NEO4J_USER || 'neo4j',
    password: process.env.NEO4J_PASSWORD || 'recolayer_neo4j_password',
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },

  email: {
    from: process.env.EMAIL_FROM || '',
  },
});
