import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Badge, Button, Card, Stack, TextInput } from 'ui-kit';
import { createTask, fetchTasks } from './api';

export default function App() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');

  const tasks = useQuery({ queryKey: ['tasks'], queryFn: fetchTasks });

  const add = useMutation({
    mutationFn: createTask,
    onSuccess: async () => {
      setTitle('');
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    add.mutate(trimmed);
  }

  return (
    <Stack>
      <h1>To-do list</h1>
      <form onSubmit={onSubmit}>
        <Stack direction="horizontal">
          <TextInput
            aria-label="Task title"
            placeholder="What needs doing?"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Button type="submit" disabled={add.isPending}>
            Add task
          </Button>
        </Stack>
      </form>
      {add.isError && <p role="alert">{add.error.message}</p>}
      {tasks.isPending && <p>Loading...</p>}
      {tasks.isError && <p role="alert">Could not load tasks: {tasks.error.message}</p>}
      {tasks.isSuccess && tasks.data.length === 0 && <p>No tasks yet</p>}
      {tasks.isSuccess && tasks.data.length > 0 && (
        <Stack>
          {tasks.data.map((task) => (
            <Card key={task.id}>
              <Stack direction="horizontal">
                <span>{task.title}</span>
                <Badge tone={task.done ? 'success' : 'neutral'}>
                  {task.done ? 'Done' : 'Open'}
                </Badge>
              </Stack>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
