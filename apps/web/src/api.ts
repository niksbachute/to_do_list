export interface Task {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
}

async function errorMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body.error) return body.error;
  } catch {
    // fall through to the generic message
  }
  return `Request failed with status ${res.status}`;
}

export async function fetchTasks(): Promise<Task[]> {
  const res = await fetch('/api/tasks');
  if (!res.ok) throw new Error(await errorMessage(res));
  const body = (await res.json()) as { tasks: Task[] };
  return body.tasks;
}

export async function createTask(title: string): Promise<Task> {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  return (await res.json()) as Task;
}
