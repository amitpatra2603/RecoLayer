# Testing — API

## Stack

| Type | Tool | Location |
|---|---|---|
| Unit | Jest + `@nestjs/testing` | `*.spec.ts` next to source |
| Integration | Jest + Supertest | `test/*.e2e-spec.ts` |
| Coverage | Jest `--coverage` | `coverage/apps/api/` |

## Running Tests

```bash
# All tests
pnpm nx test api

# Watch mode
pnpm nx test api --watch

# With coverage
pnpm nx test api --coverage

# Single file
pnpm nx test api --testFile=catalog.service.spec.ts

# E2E
pnpm nx test api --testFile=app.e2e-spec.ts
```

## Unit Test — Service

Test services in isolation by mocking the TypeORM repository and any injected services.

```typescript
// catalog/catalog.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

import { CatalogService } from './catalog.service';
import { Product } from './entities/product.entity';
import { Neo4jService } from '../../database/neo4j/neo4j.service';

const mockProductRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  findAndCount: jest.fn(),
  update: jest.fn(),
});

const mockNeo4j = () => ({
  write: jest.fn().mockResolvedValue({}),
  read: jest.fn().mockResolvedValue({ records: [] }),
});

describe('CatalogService', () => {
  let service: CatalogService;
  let productRepo: jest.Mocked<Repository<Product>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogService,
        { provide: getRepositoryToken(Product), useFactory: mockProductRepo },
        { provide: Neo4jService, useFactory: mockNeo4j },
      ],
    }).compile();

    service = module.get(CatalogService);
    productRepo = module.get(getRepositoryToken(Product));
  });

  describe('findById', () => {
    it('returns product when found', async () => {
      const product = { id: 'p1', tenantId: 't1', name: 'iPhone' } as Product;
      productRepo.findOne.mockResolvedValue(product);

      const result = await service.findById('p1', 't1');

      expect(result).toEqual(product);
      expect(productRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'p1', tenantId: 't1' },
        relations: ['category'],
      });
    });

    it('throws NotFoundException when product does not exist', async () => {
      productRepo.findOne.mockResolvedValue(null);

      await expect(service.findById('nonexistent', 't1')).rejects.toThrow(NotFoundException);
    });

    it('does not return products from other tenants', async () => {
      productRepo.findOne.mockResolvedValue(null);  // other tenant's product returns null

      await expect(service.findById('p1', 'other-tenant')).rejects.toThrow(NotFoundException);
    });
  });

  describe('createProduct', () => {
    it('saves product and syncs to Neo4j', async () => {
      const dto = { name: 'iPhone', price: 99999 };
      const saved = { id: 'p1', tenantId: 't1', ...dto } as Product;

      productRepo.create.mockReturnValue(saved);
      productRepo.save.mockResolvedValue(saved);

      const result = await service.createProduct('t1', dto as any);

      expect(productRepo.save).toHaveBeenCalled();
      expect(result).toEqual(saved);
    });
  });
});
```

## Unit Test — Controller

Controllers are thin — test that they call the service with the correct arguments.

```typescript
// catalog/catalog.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

describe('CatalogController', () => {
  let controller: CatalogController;
  let service: jest.Mocked<CatalogService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CatalogController],
      providers: [
        {
          provide: CatalogService,
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
            createProduct: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(CatalogController);
    service = module.get(CatalogService) as jest.Mocked<CatalogService>;
  });

  it('calls service.findAll with tenantId', async () => {
    const user = { tenantId: 't1', id: 'u1', email: 'a@b.com' };
    service.findAll.mockResolvedValue({ items: [], total: 0, page: 1, limit: 20, totalPages: 0 });

    await controller.findAll(user, 1, 20);

    expect(service.findAll).toHaveBeenCalledWith('t1', 1, 20);
  });
});
```

## Unit Test — Guard

```typescript
// common/guards/api-key.guard.spec.ts
import { ExecutionContext } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import { ApiKeyGuard } from './api-key.guard';

describe('ApiKeyGuard', () => {
  let guard: ApiKeyGuard;
  let mockTenantService: any;

  beforeEach(() => {
    mockTenantService = { validateApiKey: jest.fn() };
    guard = new ApiKeyGuard(mockTenantService);
  });

  const mockContext = (headers: Record<string, string>) => ({
    switchToHttp: () => ({
      getRequest: () => ({ headers, body: {} }),
    }),
  } as unknown as ExecutionContext);

  it('throws UnauthorizedException when no API key provided', async () => {
    await expect(guard.canActivate(mockContext({}))).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException for invalid key', async () => {
    mockTenantService.validateApiKey.mockResolvedValue(null);

    await expect(
      guard.canActivate(mockContext({ 'x-api-key': 'invalid' })),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('allows request with valid API key', async () => {
    mockTenantService.validateApiKey.mockResolvedValue({ tenantId: 't1', key: 'rl_abc' });
    const ctx = mockContext({ 'x-api-key': 'rl_abc' });

    const result = await guard.canActivate(ctx);

    expect(result).toBe(true);
  });
});
```

## E2E Test

```typescript
// test/app.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: 1, defaultVersion: '1' } as any);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/auth/register → 201 with tokens', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        name: 'Test User',
        email: `test+${Date.now()}@recolayer.ai`,
        password: 'Test@123456',
        tenantName: 'Test Tenant',
      })
      .expect(201);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
  });

  it('POST /api/v1/auth/login with wrong password → 401', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'nonexistent@test.com', password: 'wrong' })
      .expect(401);
  });
});
```

## Test Conventions

- One `describe` block per class
- Nested `describe` per method
- Test names in plain English: `'returns product when found'` not `'should return product'`
- Use `beforeEach` for per-test isolation; `beforeAll` only for expensive E2E setup
- Mock external dependencies (TypeORM repositories, Neo4j, Redis) — never call real DBs in unit tests
- E2E tests require real database — run against `docker-compose.dev.yml` infra

## Coverage Targets

| Module | Target |
|---|---|
| Services | 90%+ |
| Guards | 100% |
| Filters | 80%+ |
| Controllers | 70%+ (thin wrappers) |
