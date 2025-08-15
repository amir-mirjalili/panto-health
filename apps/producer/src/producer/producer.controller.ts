import { Controller, Post, Get, Param, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ProducerService } from './producer.service';

@ApiTags('producer')
@Controller('producer')
export class ProducerController {
  constructor(private readonly producerService: ProducerService) {}

  @Post('send-sample')
  @ApiOperation({ summary: 'Send sample X-ray data' })
  @ApiResponse({ status: 201, description: 'Sample data sent successfully' })
  sendSample() {
    const success = this.producerService.sendSampleData();
    return {
      success,
      message: success ? 'Sample data sent' : 'Failed to send sample data',
    };
  }

  @Post('send-random')
  @ApiOperation({ summary: 'Send random X-ray data' })
  @ApiResponse({ status: 201, description: 'Random data sent successfully' })
  sendRandom() {
    const success = this.producerService.sendRandomData();
    return {
      success,
      message: success ? 'Random data sent' : 'Failed to send random data',
    };
  }

  @Post('send-custom/:deviceId')
  @ApiOperation({ summary: 'Send custom X-ray data for specific device' })
  @ApiParam({ name: 'deviceId', description: 'Device ID' })
  @ApiQuery({
    name: 'dataPoints',
    required: false,
    description: 'Number of data points (default: 10)',
  })
  sendCustom(
    @Param('deviceId') deviceId: string,
    @Query('dataPoints') dataPoints?: number,
  ) {
    const count = dataPoints ? parseInt(dataPoints.toString()) : 10;
    const success = this.producerService.sendCustomData(deviceId, count);
    return {
      success,
      message: success
        ? `Custom data sent for device ${deviceId}`
        : 'Failed to send custom data',
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get producer statistics' })
  async getStats() {
    return this.producerService.getProducerStats();
  }
}
