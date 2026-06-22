import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum RecommendationStrategy {
  FREQUENTLY_BOUGHT_TOGETHER = 'frequently_bought_together',
  SIMILAR_USERS = 'similar_users',
  CATEGORY_SIMILARITY = 'category_similarity',
  TRENDING = 'trending',
}

@Entity('recommendations')
@Index(['tenantId', 'userId', 'strategy'])
export class Recommendation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tenantId: string;

  @Column({ nullable: true })
  userId: string;

  @Column({ nullable: true })
  contextProductId: string;

  @Column({ type: 'enum', enum: RecommendationStrategy })
  strategy: RecommendationStrategy;

  @Column({ type: 'jsonb' })
  productIds: string[];

  @Column({ type: 'jsonb', nullable: true })
  scores: Record<string, number>;

  @CreateDateColumn()
  createdAt: Date;
}
