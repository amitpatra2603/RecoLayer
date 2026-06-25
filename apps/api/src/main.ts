import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import compression from 'compression';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  const config = app.get(ConfigService);
  const port = config.get<number>('PORT', 3001);
  const isDev = config.get('NODE_ENV') !== 'production';

  // Security
  app.use(helmet());
  app.use(compression());

  // CORS — allow explicit origins + any subdomain of the app domain
  const appDomain = config.get<string>('appDomain', 'recolayer.app');
  const escapedDomain = appDomain.replace(/\./g, '\\.');
  // Matches apex (recolayer.app) and any subdomain (aura.recolayer.app), with or without port
  const domainPattern = new RegExp(`^https?://([a-z0-9]+\\.)?${escapedDomain}(:\\d+)?$`);

  app.enableCors({
    origin: (origin, callback) => {
      const allowed = [
        config.get('DASHBOARD_URL', 'http://localhost:3000'),
        config.get('STORE_URL', 'http://localhost:3002'),
      ];
      if (!origin || allowed.includes(origin) || domainPattern.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed`));
      }
    },
    credentials: true,
  });

  // Global prefix and versioning
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Global filters and interceptors
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Swagger docs (dev only)
  if (isDev) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('RecoLayer API')
      .setDescription('Recommendation Engine as a Service')
      .setVersion('1.0')
      .addBearerAuth()
      .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'tenant-api-key')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  await app.listen(port);
  console.log(`RecoLayer API running on http://localhost:${port}/api/v1`);
  if (isDev) console.log(`Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();
