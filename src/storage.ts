import type { Category, Priority, Task } from './types';

const TASKS_KEY = 'max-tasks:tasks:v1';
const THEME_KEY = 'max-tasks:theme:v1';

export type Theme = 'light' | 'dark';

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const CATEGORIES: Category[] = ['study', 'work', 'personal'];

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const task = value as Record<string, unknown>;
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    typeof task.done === 'boolean' &&
    typeof task.createdAt === 'number' &&
    (task.completedAt === null || typeof task.completedAt === 'number') &&
    PRIORITIES.includes(task.priority as Priority) &&
    CATEGORIES.includes(task.category as Category)
  );
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // Storage can be unavailable (private mode, quota) — the app keeps working in memory.
  }
}

export function loadTheme(): Theme | null {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return raw === 'light' || raw === 'dark' ? raw : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage failures.
  }
}
