import { Controller, Get, Query, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @Version('1')
  @ApiOperation({ summary: 'Dashboard overview metrics' })
  getOverview(@CurrentUser() user: { tenantId: string }, @Query('days') days = 30) {
    return this.analyticsService.getOverview(user.tenantId, +days);
  }

  @Get('recommendations')
  @Version('1')
  @ApiOperation({ summary: 'Recommendation performance metrics' })
  getRecommendationMetrics(@CurrentUser() user: { tenantId: string }, @Query('days') days = 30) {
    return this.analyticsService.getRecommendationMetrics(user.tenantId, +days);
  }
}
