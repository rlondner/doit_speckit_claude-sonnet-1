import { Injectable, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { Goal } from './goals/entities/goal.entity';
import { CreateGoalDto } from './goals/dto/create-goal.dto';
import { UpdateGoalDto } from './goals/dto/update-goal.dto';

@Injectable()
export class GoalsService {
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  private mapRow(row: Record<string, unknown>): Goal {
    return {
      id: row.id as string,
      title: row.title as string,
      endDate: (row.end_date as Date).toISOString().split('T')[0],
      status: row.status as 'active' | 'completed',
      createdAt: (row.created_at as Date).toISOString(),
    };
  }

  async listGoals(): Promise<Goal[]> {
    const result = await this.pool.query('SELECT * FROM goals ORDER BY created_at DESC');
    return result.rows.map((r) => this.mapRow(r));
  }

  async createGoal(dto: CreateGoalDto): Promise<Goal> {
    const result = await this.pool.query(
      'INSERT INTO goals (title, end_date) VALUES ($1, $2) RETURNING *',
      [dto.title, dto.endDate],
    );
    return this.mapRow(result.rows[0]);
  }

  async updateGoal(id: string, dto: UpdateGoalDto): Promise<Goal> {
    const result = await this.pool.query(
      'UPDATE goals SET status = $1 WHERE id = $2 RETURNING *',
      [dto.status, id],
    );
    if (result.rows.length === 0) throw new NotFoundException(`Goal ${id} not found`);
    return this.mapRow(result.rows[0]);
  }

  async deleteGoal(id: string): Promise<void> {
    const result = await this.pool.query('DELETE FROM goals WHERE id = $1', [id]);
    if (result.rowCount === 0) throw new NotFoundException(`Goal ${id} not found`);
  }
}
