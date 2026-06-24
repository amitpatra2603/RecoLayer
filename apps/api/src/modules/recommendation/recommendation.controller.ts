import { Controller, Get, Query, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiResponse } from '@nestjs/swagger';

import { RecommendationService } from './recommendation.service';
import { GetRecommendationsDto } from './dto/get-recommendations.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';

@ApiTags('Recommendations')
@ApiSecurity('tenant-api-key')
@UseGuards(ApiKeyGuard)
@ApiResponse({ status: 401, description: 'Unauthorized — missing or invalid x-api-key header' })
@Controller('recommendations')
export class RecommendationController {
  constructor(private readonly recommendationService: RecommendationService) {}

  @Get()
  @Version('1')
  @ApiOperation({
    summary: 'Get recommendations for a user',
    description:
      'Returns a ranked list of product IDs. Pass `productId` to include frequently-bought-together results. Requires `x-api-key` header.',
  })
  @ApiResponse({
    status: 200,
    description: 'Ranked recommendation list',
    schema: {
      type: 'array',
      items: {
        properties: {
          productId: { type: 'string' },
          score: { type: 'number' },
          strategy: {
            type: 'string',
            enum: ['frequently_bought_together', 'similar_users', 'trending', 'personalized'],
          },
        },
      },
    },
  })
  getRecommendations(@TenantId() tenantId: string, @Query() query: GetRecommendationsDto) {
    return this.recommendationService.getRecommendations(
      tenantId,
      query.userId,
      query.productId,
      query.limit,
    );
  }
}
