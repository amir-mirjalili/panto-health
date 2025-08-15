import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { SignalStatusEnum } from '../enum/signals.process-status.enum';

export class FilterSignalDto {
  @ApiPropertyOptional({ description: 'Filter by device ID' })
  @IsOptional()
  @IsString()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'Filter by processing status' })
  @IsOptional()
  @IsString()
  processingStatus?: SignalStatusEnum;

  @ApiPropertyOptional({ description: 'Start date for time range filter' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  startTime?: number;

  @ApiPropertyOptional({ description: 'End date for time range filter' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  endTime?: number;

  @ApiPropertyOptional({ description: 'Minimum data length' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minDataLength?: number;

  @ApiPropertyOptional({ description: 'Maximum data length' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDataLength?: number;

  @ApiPropertyOptional({ description: 'Minimum average speed' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minSpeed?: number;

  @ApiPropertyOptional({ description: 'Maximum average speed' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxSpeed?: number;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of items per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Sort field',
    enum: ['time', 'deviceId', 'dataLength', 'averageSpeed', 'createdAt'],
    default: 'time',
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'time';

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: ['asc', 'desc'],
    default: 'desc',
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}
