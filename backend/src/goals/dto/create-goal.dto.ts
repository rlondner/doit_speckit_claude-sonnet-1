import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsDateString, MinLength, MaxLength } from 'class-validator';

export class CreateGoalDto {
  @ApiProperty({ example: 'Launch MVP', minLength: 1, maxLength: 255 })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @ApiProperty({ example: '2026-06-01', format: 'date' })
  @IsDateString()
  endDate!: string;
}
