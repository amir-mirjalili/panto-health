import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateSignalDto {
  @ApiPropertyOptional({ description: 'Processing status' })
  @IsOptional()
  @IsString()
  processingStatus?: string;

  @ApiPropertyOptional({ description: 'Error message' })
  @IsOptional()
  @IsString()
  errorMessage?: string;
}
