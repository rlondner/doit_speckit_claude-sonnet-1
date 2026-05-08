import { GoalCard } from './GoalCard';
import type { Goal } from '@/lib/storage/types';

interface GoalColumnProps {
  title: string;
  goals: Goal[];
  emptyMessage: string;
  onComplete?: (id: string) => void;
  onDelete?: (id: string) => void;
  readonly?: boolean;
}

export function GoalColumn({
  title,
  goals,
  emptyMessage,
  onComplete,
  onDelete,
  readonly,
}: GoalColumnProps) {
  return (
    <div className="bg-muted rounded-xl p-4 flex flex-col gap-3">
      <h2 className="font-semibold text-base text-foreground">{title}</h2>
      {goals.length === 0 ? (
        <p className="text-sm text-muted-fg">{emptyMessage}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {goals.map((goal) =>
            readonly ? (
              <div
                key={goal.id}
                className="rounded-lg p-3 bg-card border border-border"
              >
                <span className="text-sm font-medium truncate block">{goal.title}</span>
              </div>
            ) : (
              <GoalCard
                key={goal.id}
                goal={goal}
                onComplete={onComplete}
                onDelete={onDelete}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
