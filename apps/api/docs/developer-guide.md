# Developer Guide — API

## Language Rules

- **TypeScript strict mode** is on. No `any` without a comment explaining why.
- **Classes everywhere** — NestJS is class-based. No standalone functions in modules.
- Decorators are the primary mechanism for metadata: `@Injectable()`, `@Controller()`, `@Get()`, etc.

## Adding a New Feature Module

Follow this exact structure for every new domain (e.g. `subscription`):

```
src/modules/subscription/
├── subscription.module.ts
├── subscription.controller.ts
├── subscription.service.ts
├── entities/
│   └── subscription.entity.ts
└── dto/
    ├── create-subscription.dto.ts
    └── update-subscription.dto.ts
```

### 1. Entity

```typescript
// entities/subscription.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  PAST_DUE = 'past_due',
}

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  tenantId: string;           // always index tenantId

  @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.ACTIVE })
  status: SubscriptionStatus;

  @Column({ nullable: true, type: 'timestamptz' })
  cancelledAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

Rules:
- `PrimaryGeneratedColumn('uuid')` — always UUID, never auto-increment int
- `@Index()` on every column used in `WHERE` clauses
- `tenantId: string` on every entity (no FK relation needed — indexed string is enough)
- `nullable: true` only when the business domain genuinely has no value
- Timestamps always `timestamptz` (timezone-aware)

### 2. DTO

```typescript
// dto/create-subscription.dto.ts
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSubscriptionDto {
  @ApiProperty({ enum: SubscriptionStatus })
  @IsEnum(SubscriptionStatus)
  status: SubscriptionStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  planId?: string;
}
```

Rules:
- Every DTO uses `class-validator` decorators — `ValidationPipe` rejects invalid input at the boundary
- Every property has an `@ApiProperty` or `@ApiPropertyOptional` for Swagger
- Use `@Type(() => Number)` from `class-transformer` when converting query string numbers

### 3. Service

```typescript
// subscription.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from './entities/subscription.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepo: Repository<Subscription>,
  ) {}

  async create(tenantId: string, dto: CreateSubscriptionDto): Promise<Subscription> {
    const sub = this.subscriptionRepo.create({ ...dto, tenantId });
    return this.subscriptionRepo.save(sub);
  }

  async findById(id: string, tenantId: string): Promise<Subscription> {
    const sub = await this.subscriptionRepo.findOne({ where: { id, tenantId } });
    if (!sub) throw new NotFoundException(`Subscription ${id} not found`);
    return sub;
  }

  async cancel(id: string, tenantId: string): Promise<Subscription> {
    await this.subscriptionRepo.update(
      { id, tenantId },
      { status: SubscriptionStatus.CANCELLED, cancelledAt: new Date() },
    );
    return this.findById(id, tenantId);
  }
}
```

Rules:
- `@Injectable()` — every service
- Always inject via constructor (never `new SomeService()`)
- Always scope queries by `tenantId` — `where: { id, tenantId }` not just `where: { id }`
- Throw `NotFoundException`, `ConflictException`, `BadRequestException` from `@nestjs/common` — never throw plain `Error`
- Async/await — no `.then()/.catch()` chains
- No business logic in controllers — all logic lives in services

### 4. Controller

```typescript
// subscription.controller.ts
import { Controller, Get, Post, Body, Param, Delete, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionService } from './subscription.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Subscriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('subscriptions')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Create a subscription' })
  create(
    @CurrentUser() user: { tenantId: string },
    @Body() dto: CreateSubscriptionDto,
  ) {
    return this.subscriptionService.create(user.tenantId, dto);
  }

  @Get(':id')
  @Version('1')
  @ApiOperation({ summary: 'Get a subscription' })
  findOne(@CurrentUser() user: { tenantId: string }, @Param('id') id: string) {
    return this.subscriptionService.findById(id, user.tenantId);
  }

  @Delete(':id')
  @Version('1')
  @ApiOperation({ summary: 'Cancel a subscription' })
  cancel(@CurrentUser() user: { tenantId: string }, @Param('id') id: string) {
    return this.subscriptionService.cancel(id, user.tenantId);
  }
}
```

Rules:
- `@ApiTags()` — every controller (groups in Swagger)
- `@Version('1')` — every route
- `@CurrentUser()` to extract the authenticated user — never trust data from the request body for tenantId
- Controllers return the service result directly — no response shaping in controllers
- HTTP method matches intent: `GET` read, `POST` create, `PUT` full replace, `PATCH` partial update, `DELETE` remove

### 5. Module

```typescript
// subscription.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';
import { Subscription } from './entities/subscription.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Subscription])],
  controllers: [SubscriptionController],
  providers: [SubscriptionService],
  exports: [SubscriptionService],    // export if other modules need it
})
export class SubscriptionModule {}
```

### 6. Register in AppModule

```typescript
// app.module.ts
import { SubscriptionModule } from './modules/subscription/subscription.module';

@Module({
  imports: [
    // ...existing modules
    SubscriptionModule,
  ],
})
export class AppModule {}
```

## Neo4j Integration Pattern

When a module needs graph data, inject `Neo4jService` (global — no import needed):

```typescript
@Injectable()
export class SomeService {
  constructor(private readonly neo4j: Neo4jService) {}

  async getGraphData(tenantId: string, userId: string) {
    const result = await this.neo4j.read(
      `MATCH (u:User {id: $userId, tenantId: $tenantId})-[r:PURCHASED]->(p:Product)
       RETURN p.id AS productId, r.weight AS score
       ORDER BY score DESC LIMIT 10`,
      { userId, tenantId },
    );
    return result.records.map((r) => ({
      productId: r.get('productId') as string,
      score: r.get('score').toNumber() as number,
    }));
  }
}
```

Use `neo4j.read()` for `MATCH` queries, `neo4j.write()` for `MERGE/CREATE/SET`.

## Custom Guard Template

```typescript
// common/guards/some-feature.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class SomeFeatureGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) throw new ForbiddenException('Not authenticated');
    // custom logic
    return true;
  }
}
```

## Custom Decorator Template

```typescript
// common/decorators/some-decorator.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const SomeDecorator = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.someProperty;
  },
);
```

## Naming Conventions

| Type | Convention | Example |
|---|---|---|
| Class | PascalCase | `SubscriptionService` |
| File | kebab-case | `subscription.service.ts` |
| Method | camelCase | `findById` |
| Database column | camelCase (TypeORM maps to snake_case) | `tenantId` |
| DTO | PascalCase + Dto suffix | `CreateSubscriptionDto` |
| Entity | PascalCase, singular | `Subscription` |
| Table | snake_case, plural | `subscriptions` |
| Guard | PascalCase + Guard | `JwtAuthGuard` |
| Module | PascalCase + Module | `SubscriptionModule` |

## Import Order

```typescript
// 1. NestJS core
import { Injectable, NotFoundException } from '@nestjs/common';

// 2. Third-party
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// 3. Internal absolute (libs)
import { EventType } from '@recolayer/types';

// 4. Internal relative (same module)
import { Subscription } from './entities/subscription.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
```
