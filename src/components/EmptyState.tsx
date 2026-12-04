import { Button, Flex, Panel, Typography } from '@maxhub/max-ui';
import { DoneIcon, InboxIcon, PlusIcon, SearchIcon } from '../icons';

interface EmptyStateProps {
  icon: 'inbox' | 'search' | 'done';
  title: string;
  description: string;
  onAdd?: () => void;
}

const ICONS = {
  inbox: InboxIcon,
  search: SearchIcon,
  done: DoneIcon,
};

export function EmptyState({ icon, title, description, onAdd }: EmptyStateProps) {
  const Icon = ICONS[icon];

  return (
    <Panel mode="primary" className="card empty-card">
      <Flex direction="column" align="center" gap={12} className="empty-state">
        <div className="empty-icon">
          <Icon size={28} />
        </div>
        <Flex direction="column" align="center" gap={4}>
          <Typography.Text variant="title">{title}</Typography.Text>
          <Typography.Text variant="body" color="secondary" className="empty-text">
            {description}
          </Typography.Text>
        </Flex>
        {onAdd ? (
          <Button variant="secondary" iconBefore={<PlusIcon size={20} />} onClick={onAdd}>
            Добавить задачу
          </Button>
        ) : null}
      </Flex>
    </Panel>
  );
}
