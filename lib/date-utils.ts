import { differenceInCalendarDays } from 'date-fns';

export function daysRemaining(endDate: Date): number {
  return differenceInCalendarDays(endDate, new Date());
}

export function isUrgent(endDate: Date): boolean {
  return daysRemaining(endDate) <= 3;
}

export function daysLabel(endDate: Date): string {
  const days = daysRemaining(endDate);
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}
