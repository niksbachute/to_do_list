import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { UiProvider } from 'ui-kit';
import App from './App';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <UiProvider>
      <QueryClientProvider client={client}>
        <App />
      </QueryClientProvider>
    </UiProvider>,
  );
}

const task = (id: number, title: string) => ({
  id,
  title,
  done: false,
  createdAt: '2026-12-12T00:00:00.000Z',
});

describe('App', () => {
  it('renders the tasks from the API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(json({ tasks: [task(1, 'Buy milk'), task(2, 'Write tests')] })),
    );
    renderApp();
    expect(await screen.findByText('Buy milk')).toBeInTheDocument();
    expect(screen.getByText('Write tests')).toBeInTheDocument();
  });

  it('shows an empty state when there are no tasks', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ tasks: [] })));
    renderApp();
    expect(await screen.findByText('No tasks yet')).toBeInTheDocument();
  });

  it('posts a new task and refetches the list', async () => {
    let tasks: ReturnType<typeof task>[] = [];
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        const { title } = JSON.parse(init.body as string) as { title: string };
        const created = task(1, title);
        tasks = [created];
        return json(created, 201);
      }
      return json({ tasks });
    });
    vi.stubGlobal('fetch', fetchMock);
    renderApp();
    await screen.findByText('No tasks yet');

    await userEvent.type(screen.getByLabelText('Task title'), 'Water plants');
    await userEvent.click(screen.getByRole('button', { name: 'Add task' }));

    expect(await screen.findByText('Water plants')).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(post?.[0]).toBe('/api/tasks');
    expect(JSON.parse(post?.[1]?.body as string)).toEqual({ title: 'Water plants' });
  });

  it('shows an error message when loading fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ error: 'boom' }, 500)));
    renderApp();
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not load tasks');
    expect(alert).toHaveTextContent('boom');
  });

  it('shows the server error when adding fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) =>
        init?.method === 'POST' ? json({ error: 'title too long' }, 400) : json({ tasks: [] }),
      ),
    );
    renderApp();
    await screen.findByText('No tasks yet');
    await userEvent.type(screen.getByLabelText('Task title'), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Add task' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('title too long'));
  });
});
