import { Controller, Get, Query, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiQuery } from '@nestjs/swagger';

import { RecommendationService } from './recommendation.service';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';

@ApiTags('Recommendations')
@ApiSecurity('tenant-api-key')
@UseGuards(ApiKeyGuard)
@Controller('recommendations')
export class RecommendationController {
  constructor(private readonly recommendationService: RecommendationService) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Get recommendations for a user' })
  @ApiQuery({ name: 'userId', required: true })
  @ApiQuery({ name: 'productId', required: false, description: 'Context product for FBT' })
  @ApiQuery({ name: 'limit', required: false })
  getRecommendations(
    @Query('tenantId') tenantId: string,
    @Query('userId') userId: string,
    @Query('productId') productId?: string,
    @Query('limit') limit = 10,
  ) {
    return this.recommendationService.getRecommendations(tenantId, userId, productId, +limit);
  }
}
