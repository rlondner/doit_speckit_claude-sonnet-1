import type { Goal, CreateGoalInput, UpdateGoalInput, StorageAdapter } from './types';

export class ApiStorageAdapter implements StorageAdapter {
  constructor(private readonly baseUrl: string) {}

  async listGoals(): Promise<Goal[]> {
    const res = await fetch(`${this.baseUrl}/goals`);
    if (!res.ok) throw new Error('Failed to list goals');
    return res.json();
  }

  async createGoal(input: CreateGoalInput): Promise<Goal> {
    const res = await fetch(`${this.baseUrl}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error('Failed to create goal');
    return res.json();
  }

  async updateGoal(id: string, input: UpdateGoalInput): Promise<Goal> {
    const res = await fetch(`${this.baseUrl}/goals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error('Failed to update goal');
    return res.json();
  }

  async deleteGoal(id: string): Promise<void> {
    const res = await fetch(`${this.baseUrl}/goals/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete goal');
  }
}
