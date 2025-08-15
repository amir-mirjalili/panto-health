import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { SignalsService } from './signals.service';
import { CreateSignalDto, FilterSignalDto, UpdateSignalDto } from './dto';
import { Signal } from './interfaces/signal';

@ApiTags('signals')
@Controller('signals')
export class SignalsController {
  private readonly logger = new Logger(SignalsController.name);

  constructor(private readonly signalsService: SignalsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new signal manually' })
  @ApiResponse({
    status: 201,
    description: 'Signal created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async create(@Body() createSignalDto: CreateSignalDto): Promise<Signal> {
    this.logger.log('Creating new signal manually');
    return this.signalsService.createSignal(createSignalDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all signals with optional filtering' })
  @ApiResponse({
    status: 200,
    description: 'Signals retrieved successfully',
  })
  async findAll(@Query() filterDto: FilterSignalDto) {
    this.logger.log('Retrieving signals with filters:', filterDto);
    return this.signalsService.findAllWithFilter(filterDto);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get overall statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getOverallStats() {
    this.logger.log('Retrieving overall statistics');
    return this.signalsService.getOverallStats();
  }

  @Get('device/:deviceId')
  @ApiOperation({ summary: 'Get all signals for a specific device' })
  @ApiParam({ name: 'deviceId', description: 'Device ID' })
  @ApiResponse({
    status: 200,
    description: 'Device signals retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Device not found',
  })
  async findByDevice(@Param('deviceId') deviceId: string): Promise<Signal[]> {
    this.logger.log(`Retrieving signals for device: ${deviceId}`);
    return this.signalsService.findByDeviceId(deviceId);
  }

  @Get('device/:deviceId/stats')
  @ApiOperation({ summary: 'Get statistics for a specific device' })
  @ApiParam({ name: 'deviceId', description: 'Device ID' })
  @ApiResponse({
    status: 200,
    description: 'Device statistics retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Device not found',
  })
  async getDeviceStats(@Param('deviceId') deviceId: string) {
    this.logger.log(`Retrieving statistics for device: ${deviceId}`);
    return this.signalsService.getStatsByDevice(deviceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a signal by ID' })
  @ApiParam({ name: 'id', description: 'Signal ID' })
  @ApiResponse({
    status: 200,
    description: 'Signal retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Signal not found',
  })
  async findOne(@Param('id') id: string): Promise<Signal> {
    this.logger.log(`Retrieving signal with ID: ${id}`);
    return this.signalsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a signal' })
  @ApiParam({ name: 'id', description: 'Signal ID' })
  @ApiResponse({
    status: 200,
    description: 'Signal updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Signal not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updateSignalDto: UpdateSignalDto,
  ): Promise<Signal> {
    this.logger.log(`Updating signal with ID: ${id}`);
    return this.signalsService.update(id, updateSignalDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a signal' })
  @ApiParam({ name: 'id', description: 'Signal ID' })
  @ApiResponse({
    status: 204,
    description: 'Signal deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Signal not found',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting signal with ID: ${id}`);
    return this.signalsService.remove(id);
  }
}
