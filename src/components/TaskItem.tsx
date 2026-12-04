import { CellSimple, Checkbox, Flex, IconButton, StatusBadge, Typography } from '@maxhub/max-ui';
import type { StatusBadgeProps } from '@maxhub/max-ui';
import { DotsIcon } from '../icons';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '../types';
import type { Priority, Task } from '../types';

const PRIORITY_STATUS: Record<Priority, StatusBadgeProps['status']> = {
  low: 'neutral',
  medium: 'warning',
  high: 'negative',
};

interface TaskItemProps {
  task: Task;
  separator: boolean;
  onToggle: (task: Task) => void;
  onMenu: (task: Task) => void;
}

export function TaskItem({ task, separator, onToggle, onMenu }: TaskItemProps) {
  return (
    <CellSimple
      separator={separator}
      className="task-cell"
      innerClassNames={{ before: 'task-before', after: 'task-after' }}
      before={
        <Checkbox
          checked={task.done}
          onChange={() => onToggle(task)}
          aria-label={task.done ? `Вернуть в работу: ${task.title}` : `Выполнить: ${task.title}`}
        />
      }
      title={
        <span className={task.done ? 'task-title task-title--done' : 'task-title'} title={task.title}>
          {task.title}
        </span>
      }
      subtitle={
        <Flex align="center" gap={8} wrap="wrap" className="task-subtitle">
          <StatusBadge status={PRIORITY_STATUS[task.priority]} text={PRIORITY_LABELS[task.priority]} />
          <Typography.Text variant="description" color="tertiary">
            {CATEGORY_LABELS[task.category]}
          </Typography.Text>
        </Flex>
      }
      after={
        <IconButton
          size="small"
          variant="ghost"
          aria-label={`Действия: ${task.title}`}
          onClick={() => onMenu(task)}
        >
          <DotsIcon size={20} />
        </IconButton>
      }
    />
  );
}
