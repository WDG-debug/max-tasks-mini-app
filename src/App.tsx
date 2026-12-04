import {
  Button,
  Container,
  Counter,
  Flex,
  IconButton,
  Input,
  MaxUI,
  Panel,
  Segmented,
  Select,
  SnackbarProvider,
  Typography,
  useSnackbar,
} from '@maxhub/max-ui';
import { useEffect, useMemo, useState } from 'react';
import { ConfirmSheet } from './components/ConfirmSheet';
import { EmptyState } from './components/EmptyState';
import { SettingsScreen } from './components/SettingsScreen';
import { TaskActionsSheet } from './components/TaskActionsSheet';
import { TaskFormSheet } from './components/TaskFormSheet';
import { TaskItem } from './components/TaskItem';
import { GearIcon, PlusIcon, SearchIcon } from './icons';
import { loadTasks, loadTheme, saveTasks, saveTheme } from './storage';
import type { Theme } from './storage';
import {
  FILTER_SEGMENTS,
  PRIORITY_FILTER_OPTIONS,
  PRIORITY_RANK,
} from './types';
import type { Priority, Task, TaskDraft, TaskFilter } from './types';

type PriorityFilter = 'all' | Priority;

type FormState = { mode: 'create' } | { mode: 'edit'; task: Task };

const SNACKBAR_OFFSET = 88;

function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatToday(): string {
  const label = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function TaskApp({ theme, onThemeChange }: { theme: Theme; onThemeChange: (theme: Theme) => void }) {
  const { showSnackbar } = useSnackbar();
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [form, setForm] = useState<FormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [actionsTarget, setActionsTarget] = useState<Task | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const total = tasks.length;
  const doneCount = useMemo(() => tasks.filter((task) => task.done).length, [tasks]);
  const activeCount = total - doneCount;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const today = useMemo(() => formatToday(), []);

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (filter === 'active') return !task.done;
        if (filter === 'done') return task.done;
        return true;
      })
      .filter((task) => priorityFilter === 'all' || task.priority === priorityFilter)
      .filter(
        (task) =>
          normalizedQuery.length === 0 ||
          task.title.toLowerCase().includes(normalizedQuery) ||
          task.description.toLowerCase().includes(normalizedQuery),
      )
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        const byPriority = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        return byPriority !== 0 ? byPriority : b.createdAt - a.createdAt;
      });
  }, [tasks, filter, priorityFilter, query]);

  const notify = (text: string) => {
    showSnackbar({ text, offset: SNACKBAR_OFFSET, duration: 2400 });
  };

  const handleToggle = (task: Task) => {
    const nextDone = !task.done;
    setTasks((previous) =>
      previous.map((item) =>
        item.id === task.id
          ? { ...item, done: nextDone, completedAt: nextDone ? Date.now() : null }
          : item,
      ),
    );
    notify(nextDone ? 'Задача выполнена' : 'Задача возвращена в работу');
  };

  const handleSubmit = (draft: TaskDraft) => {
    if (form?.mode === 'edit') {
      const id = form.task.id;
      setTasks((previous) =>
        previous.map((task) => (task.id === id ? { ...task, ...draft } : task)),
      );
      notify('Изменения сохранены');
    } else {
      const task: Task = {
        id: createTaskId(),
        ...draft,
        done: false,
        createdAt: Date.now(),
        completedAt: null,
      };
      setTasks((previous) => [task, ...previous]);
      notify('Задача создана');
    }
    setForm(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setTasks((previous) => previous.filter((task) => task.id !== id));
    setDeleteTarget(null);
    notify('Задача удалена');
  };

  const handleClear = () => {
    setTasks([]);
    notify('Список задач очищен');
  };

  if (settingsOpen) {
    return (
      <SettingsScreen
        tasks={tasks}
        theme={theme}
        onThemeChange={onThemeChange}
        onBack={() => setSettingsOpen(false)}
        onClear={handleClear}
      />
    );
  }

  let emptyState: { icon: 'inbox' | 'search' | 'done'; title: string; description: string } | null = null;
  if (total === 0) {
    emptyState = {
      icon: 'inbox',
      title: 'Пока нет задач',
      description: 'Добавьте первую задачу — и она появится в этом списке.',
    };
  } else if (visibleTasks.length === 0) {
    if (query.trim() !== '' || priorityFilter !== 'all') {
      emptyState = {
        icon: 'search',
        title: 'Ничего не найдено',
        description: 'Попробуйте изменить поисковый запрос или фильтр по приоритету.',
      };
    } else if (filter === 'active') {
      emptyState = {
        icon: 'done',
        title: 'Активных задач нет',
        description: 'Все задачи уже выполнены. Отличная работа!',
      };
    } else {
      emptyState = {
        icon: 'done',
        title: 'Пока нет выполненных задач',
        description: 'Отметьте задачу выполненной — она появится в этой категории.',
      };
    }
  }

  return (
    <Container fullWidth className="app-shell">
      <header className="app-header">
        <div className="app-header__title">
          <Typography.Text variant="header">Мои задачи</Typography.Text>
          <Typography.Text variant="body" color="secondary">
            {today}
          </Typography.Text>
        </div>
        <IconButton
          variant="secondary"
          size="medium"
          aria-label="Открыть настройки"
          onClick={() => setSettingsOpen(true)}
        >
          <GearIcon size={22} />
        </IconButton>
      </header>

      <Panel mode="primary" className="card progress-card">
        <Flex direction="column" align="stretch" gap={12}>
          <Flex align="center" justify="space-between">
            <Typography.Text variant="body" color="secondary">
              Прогресс за сегодня
            </Typography.Text>
            <Flex align="center" gap={6}>
              <Counter value={activeCount} variant="primary" />
              <Typography.Text variant="description" color="tertiary">
                активных
              </Typography.Text>
            </Flex>
          </Flex>

          <Typography.Text variant="hero" className="progress-value">
            {doneCount} из {total}
          </Typography.Text>

          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={`Выполнено ${percent}%`}
            aria-label="Прогресс выполнения задач"
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>

          <Typography.Text variant="description" color="tertiary">
            {total === 0
              ? 'Добавьте первую задачу, чтобы начать.'
              : activeCount === 0
                ? 'Все задачи выполнены. Отличная работа!'
                : `Осталось выполнить: ${activeCount} из ${total}`}
          </Typography.Text>
        </Flex>
      </Panel>

      <div className="filters">
        <Segmented
          items={FILTER_SEGMENTS}
          activeItem={filter}
          onClick={(id) => setFilter(id as TaskFilter)}
          innerClassNames={{ list: 'app-segmented' }}
        />

        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск по названию"
          aria-label="Поиск по названию"
          iconBefore={<SearchIcon size={20} />}
          withClearButton
        />

        <Select
          options={PRIORITY_FILTER_OPTIONS}
          value={priorityFilter}
          onValueChange={(value) => setPriorityFilter(value as PriorityFilter)}
          placeholder="Все приоритеты"
          aria-label="Фильтр по приоритету"
        />
      </div>

      <div className="list-heading">
        <Typography.Text variant="label" color="secondary">
          Задачи
        </Typography.Text>
        <Typography.Text variant="description" color="tertiary">
          {visibleTasks.length} из {total}
        </Typography.Text>
      </div>

      {emptyState ? (
        <EmptyState
          icon={emptyState.icon}
          title={emptyState.title}
          description={emptyState.description}
          onAdd={total === 0 ? () => setForm({ mode: 'create' }) : undefined}
        />
      ) : (
        <Panel mode="primary" className="card task-list">
          {visibleTasks.map((task, index) => (
            <TaskItem
              key={task.id}
              task={task}
              separator={index < visibleTasks.length - 1}
              onToggle={handleToggle}
              onMenu={setActionsTarget}
            />
          ))}
        </Panel>
      )}

      <div className="fab-wrap">
        <Button
          size="large"
          stretched
          iconBefore={<PlusIcon size={22} />}
          onClick={() => setForm({ mode: 'create' })}
        >
          Новая задача
        </Button>
      </div>

      {form ? (
        <TaskFormSheet
          key={form.mode === 'edit' ? form.task.id : 'new'}
          mode={form.mode}
          initial={form.mode === 'edit' ? form.task : undefined}
          onClose={() => setForm(null)}
          onSubmit={handleSubmit}
        />
      ) : null}

      {actionsTarget ? (
        <TaskActionsSheet
          task={actionsTarget}
          onClose={() => setActionsTarget(null)}
          onEdit={() => {
            const task = actionsTarget;
            setActionsTarget(null);
            setForm({ mode: 'edit', task });
          }}
          onDelete={() => {
            const task = actionsTarget;
            setActionsTarget(null);
            setDeleteTarget(task);
          }}
        />
      ) : null}

      {deleteTarget ? (
        <ConfirmSheet
          title="Удалить задачу?"
          description={`Задача «${deleteTarget.title}» будет удалена без возможности восстановления.`}
          confirmLabel="Удалить"
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      ) : null}
    </Container>
  );
}

export default function Root() {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = loadTheme();
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    saveTheme(theme);
    document.body.dataset.theme = theme;
  }, [theme]);

  return (
    <MaxUI colorScheme={theme} resetBody className="app-root">
      <SnackbarProvider defaultPlacement="bottom-center">
        <TaskApp theme={theme} onThemeChange={setTheme} />
      </SnackbarProvider>
    </MaxUI>
  );
}
