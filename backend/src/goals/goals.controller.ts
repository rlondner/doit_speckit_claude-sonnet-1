import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GoalsService } from '../goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { Goal } from './entities/goal.entity';

@ApiTags('goals')
@Controller('goals')
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Get()
  @ApiOperation({ summary: 'List all goals' })
  @ApiResponse({ status: 200, description: 'List of goals', type: [Goal] })
  listGoals(): Promise<Goal[]> {
    return this.goalsService.listGoals();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a goal' })
  @ApiResponse({ status: 201, description: 'Goal created', type: Goal })
  createGoal(@Body() dto: CreateGoalDto): Promise<Goal> {
    return this.goalsService.createGoal(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a goal' })
  @ApiResponse({ status: 200, description: 'Goal updated', type: Goal })
  @ApiResponse({ status: 404, description: 'Goal not found' })
  updateGoal(@Param('id') id: string, @Body() dto: UpdateGoalDto): Promise<Goal> {
    return this.goalsService.updateGoal(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a goal' })
  @ApiResponse({ status: 204, description: 'Goal deleted' })
  @ApiResponse({ status: 404, description: 'Goal not found' })
  deleteGoal(@Param('id') id: string): Promise<void> {
    return this.goalsService.deleteGoal(id);
  }
}
