# Error Handling — API

## Global Exception Filter

`AllExceptionsFilter` (`src/common/filters/all-exceptions.filter.ts`) catches every unhandled exception and returns a consistent JSON shape:

```json
{
  "statusCode": 404,
  "timestamp": "2026-06-22T05:30:00.000Z",
  "path": "/api/v1/catalog/products/nonexistent-id",
  "message": {
    "message": "Product nonexistent-id not found",
    "error": "Not Found",
    "statusCode": 404
  }
}
```

500-level errors are also logged with full stack trace via `Logger`.

## NestJS Built-in Exceptions

Always throw from `@nestjs/common`. Never throw plain `Error` or `new Error(...)`:

```typescript
import {
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  ConflictException,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';

// Resource not found
throw new NotFoundException(`Product ${id} not found`);

// Invalid input that passed DTO validation but fails business rules
throw new BadRequestException('Cannot cancel an already cancelled subscription');

// Auth failure
throw new UnauthorizedException('Invalid credentials');

// Valid auth but insufficient permission
throw new ForbiddenException('Admin access required');

// Duplicate resource
throw new ConflictException('Email already in use');

// External service failure (Neo4j unreachable, etc.)
throw new InternalServerErrorException('Graph database unavailable');
```

## Custom Business Exception

For domain-specific errors, extend `HttpException`:

```typescript
// common/exceptions/tenant-limit.exception.ts
import { HttpException, HttpStatus } from '@nestjs/common';

export class TenantLimitExceededException extends HttpException {
  constructor(resource: string, limit: number) {
    super(
      {
        message: `${resource} limit of ${limit} exceeded for your plan`,
        error: 'TenantLimitExceeded',
        statusCode: HttpStatus.PAYMENT_REQUIRED,
        upgradeUrl: 'https://recolayer.ai/pricing',
      },
      HttpStatus.PAYMENT_REQUIRED,
    );
  }
}

// Usage in service
if (productCount >= planLimit) {
  throw new TenantLimitExceededException('products', planLimit);
}
```

## Validation Errors (400)

`ValidationPipe` automatically returns `400 Bad Request` with field-level messages when DTO validation fails:

```json
{
  "statusCode": 400,
  "message": [
    "name must be longer than or equal to 2 characters",
    "email must be an email"
  ],
  "error": "Bad Request"
}
```

No custom code needed — just define DTOs with `class-validator` decorators.

## Database Error Handling

Catch TypeORM-specific errors to return meaningful HTTP responses:

```typescript
import { QueryFailedError } from 'typeorm';

async create(dto: CreateProductDto): Promise<Product> {
  try {
    const product = this.productRepo.create(dto);
    return await this.productRepo.save(product);
  } catch (err) {
    if (err instanceof QueryFailedError) {
      // PostgreSQL unique constraint violation code: 23505
      if ((err as any).code === '23505') {
        throw new ConflictException('A product with this externalId already exists');
      }
    }
    throw err;  // rethrow unknown errors → caught by AllExceptionsFilter → 500
  }
}
```

## Neo4j Error Handling

```typescript
async syncToGraph(params: Record<string, unknown>): Promise<void> {
  try {
    await this.neo4j.write('MERGE (u:User {id: $id}) ...', params);
  } catch (err) {
    // Neo4j errors are non-fatal for event tracking — log but don't fail the request
    this.logger.warn('Neo4j sync failed, event saved to PostgreSQL', err);
  }
}
```

Neo4j is secondary storage — PostgreSQL writes should not roll back because Neo4j is unreachable.

## Async Error Propagation

NestJS handles async exceptions automatically. No need for `try/catch` in controllers:

```typescript
// CORRECT — let the exception propagate
@Get(':id')
async findOne(@Param('id') id: string) {
  return this.service.findById(id);  // NotFoundException propagates → filter catches it → 404
}

// WRONG — redundant catch that swallows context
@Get(':id')
async findOne(@Param('id') id: string) {
  try {
    return await this.service.findById(id);
  } catch (err) {
    throw new HttpException('Error', 500);  // loses original error info
  }
}
```

## Logging

Use NestJS `Logger` in every class that needs logging:

```typescript
import { Logger } from '@nestjs/common';

@Injectable()
export class SomeService {
  private readonly logger = new Logger(SomeService.name);

  async doSomething() {
    this.logger.log('Starting operation');
    this.logger.warn('Degraded mode active');
    this.logger.error('Something failed', error.stack);
    this.logger.debug('Detailed debug info');  // only in development
  }
}
```

Log levels by environment:
- `development`: debug + log + warn + error
- `production`: warn + error only (set `logger: ['warn', 'error']` in NestFactory)

## Error Response Reference

| Scenario | Exception | HTTP Status |
|---|---|---|
| Resource not found | `NotFoundException` | 404 |
| Invalid request data | `BadRequestException` | 400 |
| DTO validation failure | `ValidationPipe` auto | 400 |
| Wrong credentials | `UnauthorizedException` | 401 |
| Missing auth header | `UnauthorizedException` | 401 |
| Insufficient permissions | `ForbiddenException` | 403 |
| Duplicate unique field | `ConflictException` | 409 |
| Plan limit exceeded | `TenantLimitExceededException` | 402 |
| External service down | `InternalServerErrorException` | 500 |
| Too many requests | `ThrottlerException` | 429 |
