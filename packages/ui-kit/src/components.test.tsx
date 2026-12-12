import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge, Button, Card, Stack, TextInput, UiProvider } from './index';

describe('ui-kit', () => {
  it('renders children inside UiProvider', () => {
    render(<UiProvider>hello</UiProvider>);
    expect(screen.getByText('hello')).toBeInTheDocument();
  });

  it('renders a button that is a plain button by default', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('renders a labelled text input', () => {
    render(<TextInput aria-label="Title" />);
    expect(screen.getByLabelText('Title')).toHaveAttribute('type', 'text');
  });

  it('renders card, badge and stack content', () => {
    render(
      <Stack>
        <Card>card body</Card>
        <Badge tone="success">ok</Badge>
      </Stack>,
    );
    expect(screen.getByText('card body')).toBeInTheDocument();
    expect(screen.getByText('ok')).toHaveClass('uk-badge--success');
  });
});
