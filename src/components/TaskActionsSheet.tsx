import { BottomSheet, Button, Flex, IconButton, Typography } from '@maxhub/max-ui';
import { CloseIcon, PencilIcon, TrashIcon } from '../icons';
import type { Task } from '../types';

interface TaskActionsSheetProps {
  task: Task;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function TaskActionsSheet({ task, onClose, onEdit, onDelete }: TaskActionsSheetProps) {
  return (
    <BottomSheet open onClose={onClose} enableDrag innerClassNames={{ sheet: 'app-sheet' }}>
      <div className="sheet-header">
        <Typography.Text variant="subheader">Действия</Typography.Text>
        <IconButton variant="ghost" size="small" aria-label="Закрыть" onClick={onClose}>
          <CloseIcon size={20} />
        </IconButton>
      </div>

      <Typography.Text variant="body" color="secondary">
        {task.title}
      </Typography.Text>

      <Flex direction="column" align="stretch" gap={8} className="form-actions">
        <Button
          variant="secondary"
          size="large"
          stretched
          iconBefore={<PencilIcon size={20} />}
          onClick={onEdit}
        >
          Редактировать
        </Button>
        <Button
          variant="destructive"
          size="large"
          stretched
          iconBefore={<TrashIcon size={20} />}
          onClick={onDelete}
        >
          Удалить
        </Button>
      </Flex>
    </BottomSheet>
  );
}
