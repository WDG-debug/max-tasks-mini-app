import { BottomSheet, Button, Flex, IconButton, Typography } from '@maxhub/max-ui';
import type { ReactNode } from 'react';
import { CloseIcon } from '../icons';

interface ConfirmSheetProps {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmSheet({ title, description, confirmLabel, onConfirm, onClose }: ConfirmSheetProps) {
  return (
    <BottomSheet open onClose={onClose} enableDrag innerClassNames={{ sheet: 'app-sheet' }}>
      <div className="sheet-header">
        <Typography.Text variant="subheader">{title}</Typography.Text>
        <IconButton variant="ghost" size="small" aria-label="Закрыть" onClick={onClose}>
          <CloseIcon size={20} />
        </IconButton>
      </div>

      <Typography.Text variant="body" color="secondary">
        {description}
      </Typography.Text>

      <Flex direction="column" gap={8} className="form-actions">
        <Button variant="destructive" size="large" stretched onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" size="large" stretched onClick={onClose}>
          Отмена
        </Button>
      </Flex>
    </BottomSheet>
  );
}
