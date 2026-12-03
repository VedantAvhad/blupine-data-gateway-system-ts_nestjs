import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import { LiveDataService } from './live-data.service.js';

import { IngestLiveDataDto } from './dto/ingest-live-data.dto.js';
import { IngestBatchLiveDataDto } from './dto/ingest-batch-live-data.dto.js';

@Controller('live-data')
export class LiveDataController {
  constructor(
    private readonly liveDataService: LiveDataService,
  ) {}

  @Post()
  async ingestLiveData(
    @Body() dto: IngestLiveDataDto,
  ) {
    await this.liveDataService.ingestLiveData(
      null,
      dto.deviceName,
      dto.data,
      dto.timestamp ?? null,
    );

    return {
      success: true,
      message: 'Data stored',
    };
  }

  @Post('batch')
  async ingestBatchLiveData(
    @Body() dto: IngestBatchLiveDataDto,
  ) {
    const ackedEventIds: string[] = [];

    for (const payload of dto.payloads) {
      try {
        await this.liveDataService.ingestLiveData(
          payload.event_id,
          payload.deviceName,
          payload.data,
          payload.timestamp ?? null,
        );

        ackedEventIds.push(payload.event_id);
      } catch {
        // Failed payloads are deliberately not acknowledged.
        // The poller can retry them.
      }
    }

    return {
      success: true,
      acked_event_ids: ackedEventIds,
    };
  }
}