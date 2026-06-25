import { Controller, Get, Query, UseGuards, Version, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiResponse } from '@nestjs/swagger';
import { Request } from 'express';

import { RecommendationService } from './recommendation.service';
import { GetRecommendationsDto } from './dto/get-recommendations.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { TenantRequest } from '../../common/middleware/tenant-context.middleware';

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
    description: 'Returns a ranked list of product IDs. Requires `x-api-key` header.',
  })
  getRecommendations(@Req() req: Request, @Query() query: GetRecommendationsDto) {
    const tenantId = (req as TenantRequest).tenantId;
    return this.recommendationService.getRecommendations(
      tenantId,
      query.userId,
      query.productId,
      query.limit,
    );
  }
}
