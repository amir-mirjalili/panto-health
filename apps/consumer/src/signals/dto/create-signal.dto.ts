import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsObject,
  IsEnum,
} from 'class-validator';

export class CreateSignalDto {
  @ApiProperty({ description: 'Device ID' })
  @IsString()
  deviceId: string;

  @ApiProperty({ description: 'Timestamp' })
  @IsNumber()
  time: number;

  @ApiProperty({ description: 'Data length' })
  @IsNumber()
  dataLength: number;

  @ApiProperty({ description: 'Data volume in bytes' })
  @IsNumber()
  dataVolume: number;

  @ApiPropertyOptional({ description: 'Average speed' })
  @IsOptional()
  @IsNumber()
  averageSpeed?: number;

  @ApiPropertyOptional({ description: 'Total distance' })
  @IsOptional()
  @IsNumber()
  totalDistance?: number;

  @ApiPropertyOptional({ description: 'Start coordinate' })
  @IsOptional()
  @IsObject()
  startCoordinate?: { x: number; y: number };

  @ApiPropertyOptional({ description: 'End coordinate' })
  @IsOptional()
  @IsObject()
  endCoordinate?: { x: number; y: number };

  @ApiPropertyOptional({ description: 'Duration in milliseconds' })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional({ description: 'Maximum speed' })
  @IsOptional()
  @IsNumber()
  maxSpeed?: number;

  @ApiPropertyOptional({ description: 'Minimum speed' })
  @IsOptional()
  @IsNumber()
  minSpeed?: number;

  @ApiPropertyOptional({ description: 'Raw data' })
  @IsOptional()
  @IsObject()
  rawData?: any;

  @ApiPropertyOptional({
    description: 'Processing status',
    enum: ['processed', 'failed', 'pending'],
  })
  @IsOptional()
  @IsEnum(['processed', 'failed', 'pending'])
  processingStatus?: string;

  @ApiPropertyOptional({ description: 'Error message' })
  @IsOptional()
  @IsString()
  errorMessage?: string;
}
