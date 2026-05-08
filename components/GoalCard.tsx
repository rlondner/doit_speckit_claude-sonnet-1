'use client';

import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { daysLabel, isUrgent } from '@/lib/date-utils';
import type { Goal } from '@/lib/storage/types';

interface GoalCardProps {
  goal: Goal;
  onComplete?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function GoalCard({ goal, onComplete, onDelete }: GoalCardProps) {
  const [checked, setChecked] = useState(false);
  const endDate = new Date(goal.endDate + 'T00:00:00');
  const urgent = isUrgent(endDate);
  const label = daysLabel(endDate);

  return (
    <div
      className={`flex flex-col gap-2 rounded-lg p-3 border ${
        urgent
          ? 'bg-urgent border-urgent-border'
          : 'bg-card border-border'
      }`}
    >
      <div className="flex items-center gap-3">
        <Checkbox
          checked={checked}
          onCheckedChange={(val) => setChecked(!!val)}
        />
        <span className="truncate flex-1 font-medium text-sm">{goal.title}</span>
        <span className="text-xs text-muted-fg shrink-0">{label}</span>
      </div>
      {checked && (
        <div className="flex gap-2 pl-7">
          <Button
            size="sm"
            variant="default"
            onClick={() => onComplete?.(goal.id)}
          >
            Mark Complete
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete?.(goal.id)}
          >
            Delete
          </Button>
        </div>
      )}
    </div>
  );
}
