import { BottomSheet, Button, Flex, IconButton, Input, Segmented, Select, Textarea, Typography } from '@maxhub/max-ui';
import { useState } from 'react';
import { CloseIcon } from '../icons';
import { CATEGORY_OPTIONS, PRIORITY_SEGMENTS } from '../types';
import type { Category, Priority, Task, TaskDraft } from '../types';

interface TaskFormSheetProps {
  mode: 'create' | 'edit';
  initial?: Task;
  onClose: () => void;
  onSubmit: (draft: TaskDraft) => void;
}

export function TaskFormSheet({ mode, initial, onClose, onSubmit }: TaskFormSheetProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState<Category>(initial?.category ?? 'study');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!title.trim()) {
      setError('Введите название задачи — это обязательное поле.');
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
    });
  };

  return (
    <BottomSheet open onClose={onClose} enableDrag innerClassNames={{ sheet: 'app-sheet' }}>
      <div className="sheet-header">
        <Typography.Text variant="subheader">
          {mode === 'edit' ? 'Редактировать задачу' : 'Новая задача'}
        </Typography.Text>
        <IconButton variant="ghost" size="small" aria-label="Закрыть" onClick={onClose}>
          <CloseIcon size={20} />
        </IconButton>
      </div>

      <div className="form-field">
        <Typography.Text variant="label" color="secondary">
          Название
        </Typography.Text>
        <Input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError('');
          }}
          placeholder="Например, изучить MAX UI"
          aria-label="Название задачи"
          aria-invalid={Boolean(error)}
        />
        {error ? (
          <Typography.Text variant="description" className="form-error" role="alert">
            {error}
          </Typography.Text>
        ) : null}
      </div>

      <div className="form-field">
        <Typography.Text variant="label" color="secondary">
          Описание
        </Typography.Text>
        <Textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Добавьте описание…"
          aria-label="Описание задачи"
          rows={3}
        />
      </div>

      <div className="form-field">
        <Typography.Text variant="label" color="secondary">
          Категория
        </Typography.Text>
        <Select
          options={CATEGORY_OPTIONS}
          value={category}
          onValueChange={(value) => setCategory(value as Category)}
          placeholder="Выберите категорию"
          aria-label="Категория задачи"
        />
      </div>

      <div className="form-field">
        <Typography.Text variant="label" color="secondary">
          Приоритет
        </Typography.Text>
        <Segmented
          items={PRIORITY_SEGMENTS}
          activeItem={priority}
          onClick={(id) => setPriority(id as Priority)}
          innerClassNames={{ list: 'app-segmented' }}
        />
      </div>

      <Flex direction="column" gap={8} className="form-actions">
        <Button size="large" stretched onClick={handleSubmit}>
          {mode === 'edit' ? 'Сохранить изменения' : 'Сохранить'}
        </Button>
        <Button variant="secondary" size="large" stretched onClick={onClose}>
          Отмена
        </Button>
      </Flex>
    </BottomSheet>
  );
}
