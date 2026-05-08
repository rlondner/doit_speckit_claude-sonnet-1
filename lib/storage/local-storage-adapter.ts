import type { Goal, CreateGoalInput, UpdateGoalInput, StorageAdapter } from './types';

const STORAGE_KEY = 'doit_goals';

export class StorageUnavailableError extends Error {
  constructor() {
    super('localStorage is not available. This app requires localStorage to function in demo mode.');
    this.name = 'StorageUnavailableError';
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  private readGoals(): Goal[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as Goal[];
    } catch {
      throw new StorageUnavailableError();
    }
  }

  private writeGoals(goals: Goal[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    } catch {
      throw new StorageUnavailableError();
    }
  }

  async listGoals(): Promise<Goal[]> {
    return this.readGoals();
  }

  async createGoal(input: CreateGoalInput): Promise<Goal> {
    const goals = this.readGoals();
    const goal: Goal = {
      id: crypto.randomUUID(),
      title: input.title,
      endDate: input.endDate,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    goals.push(goal);
    this.writeGoals(goals);
    return goal;
  }

  async updateGoal(id: string, input: UpdateGoalInput): Promise<Goal> {
    const goals = this.readGoals();
    const index = goals.findIndex((g) => g.id === id);
    if (index === -1) throw new Error(`Goal not found: ${id}`);
    goals[index] = { ...goals[index], ...input };
    this.writeGoals(goals);
    return goals[index];
  }

  async deleteGoal(id: string): Promise<void> {
    const goals = this.readGoals();
    this.writeGoals(goals.filter((g) => g.id !== id));
  }
}
