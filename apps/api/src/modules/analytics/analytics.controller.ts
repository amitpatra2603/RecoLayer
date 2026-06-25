import { Controller, Get, Query, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantDb } from '../../common/decorators/tenant-db.decorator';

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
  @ApiQuery({ name: 'days', required: false, schema: { type: 'integer', default: 30 } })
  getOverview(@TenantDb() ds: DataSource, @Query('days') days = 30) {
    return this.analyticsService.getOverview(ds, +days);
  }

  @Get('recommendations')
  @Version('1')
  @ApiOperation({ summary: 'Recommendation performance metrics' })
  @ApiQuery({ name: 'days', required: false, schema: { type: 'integer', default: 30 } })
  getRecommendationMetrics(@TenantDb() ds: DataSource, @Query('days') days = 30) {
    return this.analyticsService.getRecommendationMetrics(ds, +days);
  }
}
