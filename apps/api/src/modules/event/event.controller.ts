import { Controller, Post, Body, UseGuards, Version, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiResponse } from '@nestjs/swagger';
import { Request } from 'express';

import { EventService } from './event.service';
import { TrackEventDto } from './dto/track-event.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { TenantDb } from '../../common/decorators/tenant-db.decorator';
import { TenantRequest } from '../../common/middleware/tenant-context.middleware';
import { DataSource } from 'typeorm';

@ApiTags('Events')
@ApiSecurity('tenant-api-key')
@UseGuards(ApiKeyGuard)
@ApiResponse({ status: 401, description: 'Unauthorized — missing or invalid x-api-key header' })
@Controller('events')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Post()
  @Version('1')
  @ApiOperation({
    summary: 'Track a user event',
    description: 'Called from the SDK on the storefront. Requires `x-api-key` header.',
  })
  track(@TenantDb() ds: DataSource, @Req() req: Request, @Body() dto: TrackEventDto) {
    const tenantId = (req as TenantRequest).tenantId;
    return this.eventService.track(ds, tenantId, dto);
  }
}
