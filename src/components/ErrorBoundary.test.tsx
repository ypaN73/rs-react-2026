import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary, RenderErrorTrigger } from './ErrorBoundary';

function ThrowingChild(): never {
  throw new Error('Test render error');
}

function mockConsoleError() {
  return vi.spyOn(console, 'error').mockImplementation(() => {});
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('renders child content when no render error occurs', () => {
    render(
      <ErrorBoundary>
        <p>Normal dashboard content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Normal dashboard content')).toBeInTheDocument();
  });

  it('shows fallback and logs the error when a child throws', () => {
    const consoleError = mockConsoleError();

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );

    expect(
      screen.getByRole('heading', { name: 'Weather Dashboard unavailable' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Something went wrong while rendering the dashboard.'),
    ).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();
  });
});

describe('ErrorBoundary retry', () => {
  it('demonstrates an error with the trigger, then restores normal UI after retry', async () => {
    const user = userEvent.setup();
    mockConsoleError();

    render(
      <ErrorBoundary>
        <p>Normal dashboard content</p>
        <RenderErrorTrigger />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Simulate render error' }));

    expect(
      screen.getByText('Something went wrong while rendering the dashboard.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Normal dashboard content')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Simulate render error' })).toBeInTheDocument();
  });
});
