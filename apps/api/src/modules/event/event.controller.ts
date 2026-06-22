import { Controller, Post, Body, UseGuards, Version } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity } from '@nestjs/swagger';

import { EventService } from './event.service';
import { TrackEventDto } from './dto/track-event.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';

@ApiTags('Events')
@ApiSecurity('tenant-api-key')
@UseGuards(ApiKeyGuard)
@Controller('events')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Track a user event' })
  track(@Body() dto: TrackEventDto, @Body('tenantId') tenantId: string) {
    return this.eventService.track(tenantId, dto);
  }
}
