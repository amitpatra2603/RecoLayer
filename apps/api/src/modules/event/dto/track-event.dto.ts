import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { EventType } from '../entities/event.entity';

export class TrackEventDto {
  @ApiProperty({ enum: EventType, example: EventType.PRODUCT_VIEW })
  @IsEnum(EventType)
  type: EventType;

  @ApiProperty({ description: 'User identifier (your platform user ID)' })
  @IsString()
  userId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiPropertyOptional({ description: 'Product ID (for product events)' })
  @IsOptional()
  @IsString()
  productId?: string;

  @ApiPropertyOptional({ description: 'Search query (for SEARCH events)' })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional({ description: 'Extra context data' })
  @IsOptional()
  metadata?: Record<string, unknown>;
}
