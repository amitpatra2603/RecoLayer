import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Event, EventType } from './entities/event.entity';
import { TrackEventDto } from './dto/track-event.dto';
import { Neo4jService } from '../../database/neo4j/neo4j.service';

// Interaction weights used for recommendation scoring
const EVENT_WEIGHTS: Record<EventType, number> = {
  [EventType.PURCHASE]: 10,
  [EventType.ADD_TO_CART]: 6,
  [EventType.WISHLIST]: 5,
  [EventType.PRODUCT_VIEW]: 2,
  [EventType.CLICK]: 1,
  [EventType.SEARCH]: 1,
  [EventType.PAGE_VIEW]: 0,
  [EventType.REMOVE_FROM_CART]: -1,
};

@Injectable()
export class EventService {
  constructor(
    @InjectRepository(Event) private readonly eventRepo: Repository<Event>,
    private readonly neo4j: Neo4jService,
  ) {}

  async track(tenantId: string, dto: TrackEventDto): Promise<Event> {
    const event = this.eventRepo.create({ ...dto, tenantId });
    const saved = await this.eventRepo.save(event);

    if (dto.productId) {
      await this.syncToGraph(tenantId, dto);
    }

    return saved;
  }

  private async syncToGraph(tenantId: string, dto: TrackEventDto): Promise<void> {
    const weight = EVENT_WEIGHTS[dto.type] ?? 0;
    if (weight <= 0) return;

    const rel = this.getRelationshipType(dto.type);
    if (!rel) return;

    await this.neo4j.write(
      `MERGE (u:User {id: $userId, tenantId: $tenantId})
       MERGE (p:Product {id: $productId, tenantId: $tenantId})
       MERGE (u)-[r:${rel}]->(p)
       ON CREATE SET r.weight = $weight, r.count = 1, r.lastAt = datetime()
       ON MATCH SET r.weight = r.weight + $weight, r.count = r.count + 1, r.lastAt = datetime()`,
      { userId: dto.userId, productId: dto.productId, tenantId, weight },
    );
  }

  private getRelationshipType(type: EventType): string | null {
    const map: Partial<Record<EventType, string>> = {
      [EventType.PURCHASE]: 'PURCHASED',
      [EventType.ADD_TO_CART]: 'CARTED',
      [EventType.WISHLIST]: 'WISHLISTED',
      [EventType.PRODUCT_VIEW]: 'VIEWED',
      [EventType.CLICK]: 'CLICKED',
    };
    return map[type] ?? null;
  }

  async getRecentUserEvents(tenantId: string, userId: string, limit = 20): Promise<Event[]> {
    return this.eventRepo.find({
      where: { tenantId, userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
