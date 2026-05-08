import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class UpdateGoalDto {
  @ApiProperty({ example: 'completed', enum: ['active', 'completed'] })
  @IsIn(['active', 'completed'])
  status!: 'active' | 'completed';
}
