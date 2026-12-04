export type Priority = 'low' | 'medium' | 'high';
export type Category = 'study' | 'work' | 'personal';
export type TaskFilter = 'all' | 'active' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  done: boolean;
  createdAt: number;
  completedAt: number | null;
}

export interface TaskDraft {
  title: string;
  description: string;
  priority: Priority;
  category: Category;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_RANK: Record<Priority, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

export const CATEGORY_LABELS: Record<Category, string> = {
  study: 'Учёба',
  work: 'Работа',
  personal: 'Личное',
};

export const PRIORITY_SEGMENTS = [
  { id: 'low', title: PRIORITY_LABELS.low },
  { id: 'medium', title: PRIORITY_LABELS.medium },
  { id: 'high', title: PRIORITY_LABELS.high },
];

export const CATEGORY_OPTIONS = [
  { value: 'study', label: CATEGORY_LABELS.study },
  { value: 'work', label: CATEGORY_LABELS.work },
  { value: 'personal', label: CATEGORY_LABELS.personal },
];

export const FILTER_SEGMENTS = [
  { id: 'all', title: 'Все' },
  { id: 'active', title: 'Активные' },
  { id: 'done', title: 'Выполненные' },
];

export const PRIORITY_FILTER_OPTIONS = [
  { value: 'all', label: 'Все приоритеты' },
  { value: 'low', label: 'Низкий приоритет' },
  { value: 'medium', label: 'Средний приоритет' },
  { value: 'high', label: 'Высокий приоритет' },
];
