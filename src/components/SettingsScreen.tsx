import {
  Button,
  CellSimple,
  Container,
  Counter,
  Flex,
  IconButton,
  Panel,
  StatusBadge,
  Switch,
  Typography,
} from '@maxhub/max-ui';
import type { CounterVariant } from '@maxhub/max-ui';
import { useState } from 'react';
import { BackIcon, MoonIcon, SunIcon, TrashIcon } from '../icons';
import type { Priority, Task } from '../types';
import type { Theme } from '../storage';
import { PRIORITY_LABELS } from '../types';
import { ConfirmSheet } from './ConfirmSheet';

interface SettingsScreenProps {
  tasks: Task[];
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onBack: () => void;
  onClear: () => void;
}

const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

const START_OF_TODAY = (() => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime();
})();

function StatRow({ label, value, variant }: { label: string; value: number; variant: CounterVariant }) {
  return (
    <Flex align="center" justify="space-between" className="stat-row">
      <Typography.Text variant="body" color="secondary">
        {label}
      </Typography.Text>
      <Counter value={value} variant={variant} />
    </Flex>
  );
}

export function SettingsScreen({ tasks, theme, onThemeChange, onBack, onClear }: SettingsScreenProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const active = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  const startOfDay = START_OF_TODAY;
  const doneToday = tasks.filter((task) => task.completedAt !== null && task.completedAt >= startOfDay).length;

  const priorityCounts: Record<Priority, number> = { low: 0, medium: 0, high: 0 };
  for (const task of tasks) {
    priorityCounts[task.priority] += 1;
  }

  return (
    <Container fullWidth className="app-shell app-shell--settings">
      <header className="app-header">
        <Flex align="center" gap={10}>
          <IconButton variant="secondary" size="medium" aria-label="Назад" onClick={onBack}>
            <BackIcon size={22} />
          </IconButton>
          <Typography.Text variant="header">Настройки</Typography.Text>
        </Flex>
      </header>

      <Panel mode="primary" className="card card--list">
        <CellSimple
          title="Тёмная тема"
          subtitle={theme === 'dark' ? 'Включено' : 'Выключено'}
          before={
            <span className="cell-icon">
              {theme === 'dark' ? <MoonIcon size={20} /> : <SunIcon size={20} />}
            </span>
          }
          after={
            <Switch
              checked={theme === 'dark'}
              onChange={(event) => onThemeChange(event.target.checked ? 'dark' : 'light')}
              aria-label="Тёмная тема"
            />
          }
        />
      </Panel>

      <Panel mode="primary" className="card">
        <Flex direction="column" align="stretch" gap={14}>
          <Flex align="center" justify="space-between">
            <Typography.Text variant="title">Статистика</Typography.Text>
            <Typography.Text variant="description" color="tertiary">
              {percent}% выполнено
            </Typography.Text>
          </Flex>

          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Доля выполненных задач"
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>

          <Flex direction="column" align="stretch" gap={2}>
            <StatRow label="Всего задач" value={total} variant="mute" />
            <StatRow label="Активные" value={active} variant="primary" />
            <StatRow label="Выполненные" value={done} variant="mute" />
          </Flex>

          <Flex gap={8} wrap="wrap">
            {PRIORITIES.map((priority) => (
              <StatusBadge
                key={priority}
                status={priority === 'high' ? 'negative' : priority === 'medium' ? 'warning' : 'neutral'}
                text={`${PRIORITY_LABELS[priority]} · ${priorityCounts[priority]}`}
              />
            ))}
          </Flex>

          <Typography.Text variant="description" color="tertiary">
            Выполнено сегодня: {doneToday}
          </Typography.Text>
        </Flex>
      </Panel>

      <Panel mode="primary" className="card">
        <Flex direction="column" align="stretch" gap={10}>
          <Typography.Text variant="title">Данные</Typography.Text>
          <Typography.Text variant="body" color="secondary">
            Задачи и выбранная тема хранятся локально в браузере (LocalStorage) и никуда не отправляются.
          </Typography.Text>
          <Button
            variant="destructive"
            size="large"
            stretched
            iconBefore={<TrashIcon size={20} />}
            disabled={total === 0}
            onClick={() => setConfirmClear(true)}
          >
            Очистить список задач
          </Button>
        </Flex>
      </Panel>

      <Panel mode="primary" className="card">
        <Flex direction="column" align="stretch" gap={6}>
          <Typography.Text variant="body-strong">Мои задачи</Typography.Text>
          <Typography.Text variant="description" color="tertiary">
            Mini App на MAX UI · версия 1.0.0
          </Typography.Text>
          <Typography.Text variant="description" color="tertiary">
            Сделано с библиотекой @maxhub/max-ui
          </Typography.Text>
        </Flex>
      </Panel>

      {confirmClear ? (
        <ConfirmSheet
          title="Очистить все задачи?"
          description={`Будет удалено задач: ${total}. Это действие нельзя отменить.`}
          confirmLabel="Очистить"
          onConfirm={() => {
            setConfirmClear(false);
            onClear();
          }}
          onClose={() => setConfirmClear(false)}
        />
      ) : null}
    </Container>
  );
}
