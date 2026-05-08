'use client';

import { useEffect, useState, useCallback } from 'react';
import { createStorageAdapter } from '@/lib/storage/factory';
import { GoalColumn } from '@/components/GoalColumn';
import { AddGoalModal } from '@/components/AddGoalModal';
import { Button } from '@/components/ui/button';
import type { Goal, CreateGoalInput } from '@/lib/storage/types';

const adapter = createStorageAdapter();

export default function Home() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const loadGoals = useCallback(async () => {
    const all = await adapter.listGoals();
    setGoals(all);
  }, []);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const handleComplete = async (id: string) => {
    await adapter.updateGoal(id, { status: 'completed' });
    await loadGoals();
  };

  const handleDelete = async (id: string) => {
    await adapter.deleteGoal(id);
    await loadGoals();
  };

  const handleAddGoal = async (input: CreateGoalInput) => {
    await adapter.createGoal(input);
    setShowAddModal(false);
    await loadGoals();
  };

  const activeGoals = goals.filter((g) => g.status === 'active');
  const completedGoals = goals.filter((g) => g.status === 'completed');

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Do It</h1>
        <Button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-primary to-primary-dark text-primary-fg"
        >
          Add Goal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GoalColumn
          title="Active Goals"
          goals={activeGoals}
          emptyMessage="No active goals yet"
          onComplete={handleComplete}
          onDelete={handleDelete}
        />
        <GoalColumn
          title="Completed"
          goals={completedGoals}
          emptyMessage="No completed goals yet"
          readonly
        />
      </div>

      {showAddModal && (
        <AddGoalModal
          onSubmit={handleAddGoal}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </main>
  );
}
