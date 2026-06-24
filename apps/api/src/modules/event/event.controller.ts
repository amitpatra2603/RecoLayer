import { Controller, Post, Body, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiResponse } from '@nestjs/swagger';

import { EventService } from './event.service';
import { TrackEventDto } from './dto/track-event.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';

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
  @ApiResponse({
    status: 201,
    description: 'Event tracked',
    schema: {
      properties: {
        id: { type: 'string', format: 'uuid' },
        type: { type: 'string' },
        userId: { type: 'string' },
        productId: { type: 'string', nullable: true },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  track(@TenantId() tenantId: string, @Body() dto: TrackEventDto) {
    return this.eventService.track(tenantId, dto);
  }
}
