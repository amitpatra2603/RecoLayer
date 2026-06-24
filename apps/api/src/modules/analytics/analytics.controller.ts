import { Controller, Get, Query, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery, ApiResponse } from '@nestjs/swagger';

import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiResponse({ status: 401, description: 'Unauthorized — missing or invalid JWT' })
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @Version('1')
  @ApiOperation({ summary: 'Dashboard overview metrics' })
  @ApiQuery({ name: 'days', required: false, schema: { type: 'integer', default: 30 }, description: 'Lookback window in days' })
  @ApiResponse({
    status: 200,
    description: 'Overview metrics for the dashboard',
    schema: {
      properties: {
        totalEvents: { type: 'integer' },
        uniqueUsers: { type: 'integer' },
        totalRecommendations: { type: 'integer' },
        clickThroughRate: { type: 'number', description: 'CTR as a decimal (0–1)' },
        eventBreakdown: {
          type: 'object',
          additionalProperties: { type: 'integer' },
          example: { product_view: 1200, add_to_cart: 340, purchase: 80 },
        },
      },
    },
  })
  getOverview(@CurrentUser() user: { tenantId: string }, @Query('days') days = 30) {
    return this.analyticsService.getOverview(user.tenantId, +days);
  }

  @Get('recommendations')
  @Version('1')
  @ApiOperation({ summary: 'Recommendation performance metrics' })
  @ApiQuery({ name: 'days', required: false, schema: { type: 'integer', default: 30 }, description: 'Lookback window in days' })
  @ApiResponse({
    status: 200,
    description: 'Recommendation strategy performance breakdown',
    schema: {
      properties: {
        totalServed: { type: 'integer' },
        totalClicked: { type: 'integer' },
        clickThroughRate: { type: 'number' },
        byStrategy: {
          type: 'array',
          items: {
            properties: {
              strategy: { type: 'string' },
              served: { type: 'integer' },
              clicked: { type: 'integer' },
              ctr: { type: 'number' },
            },
          },
        },
      },
    },
  })
  getRecommendationMetrics(@CurrentUser() user: { tenantId: string }, @Query('days') days = 30) {
    return this.analyticsService.getRecommendationMetrics(user.tenantId, +days);
  }
}
