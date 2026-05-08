export type GoalStatus = 'active' | 'completed';

export interface Goal {
  id: string;
  title: string;
  endDate: string;       // "YYYY-MM-DD"
  status: GoalStatus;
  createdAt: string;     // ISO 8601 datetime
}

export interface CreateGoalInput {
  title: string;         // validated: non-empty
  endDate: string;       // validated: ISO date
}

export interface UpdateGoalInput {
  status: GoalStatus;
}

export interface StorageAdapter {
  listGoals(): Promise<Goal[]>;
  createGoal(input: CreateGoalInput): Promise<Goal>;
  updateGoal(id: string, input: UpdateGoalInput): Promise<Goal>;
  deleteGoal(id: string): Promise<void>;
}
