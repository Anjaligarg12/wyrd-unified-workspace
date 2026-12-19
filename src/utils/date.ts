import type { ISODateString } from '@/types';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function startOfDay(input: ISODateString): number {
  const date = new Date(input);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function formatShortDate(input: ISODateString): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(input));
}

export function formatFullDate(input: ISODateString): string {
  const date = new Date(input);
  const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date);
  const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric' }).format(date);
  const month = new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date);
  const year = new Intl.DateTimeFormat('en-IN', { year: 'numeric' }).format(date);
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatDateTime(input: ISODateString): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(input));
}

export function getDayDelta(target: ISODateString, reference: ISODateString): number {
  return Math.round((startOfDay(target) - startOfDay(reference)) / MS_PER_DAY);
}

export function isOverdue(target: ISODateString, reference: ISODateString): boolean {
  return getDayDelta(target, reference) < 0;
}

export function isDueToday(target: ISODateString, reference: ISODateString): boolean {
  return getDayDelta(target, reference) === 0;
}

export function formatRelativeDay(target: ISODateString, reference: ISODateString): string {
  const delta = getDayDelta(target, reference);
  if (delta === 0) return 'Today';
  if (delta === 1) return 'Tomorrow';
  if (delta === -1) return 'Yesterday';
  if (delta < -1) return `${Math.abs(delta)}d overdue`;
  return `In ${delta}d`;
}

export function formatRelativeTimestamp(target: ISODateString, reference: ISODateString): string {
  const diffMs = new Date(reference).getTime() - new Date(target).getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}
