import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function jsonResponse(body: unknown, ok = true): Response {
  return {
    ok,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

function mockSearchFetch(options: { temperature?: number; code?: number; missing?: boolean } = {}) {
  const temperature = options.temperature ?? 20;
  const code = options.code ?? 0;

  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    if (String(input).includes('/v1/search')) {
      return Promise.resolve(
        jsonResponse(
          options.missing
            ? { results: [] }
            : {
                results: [{ id: 1, name: 'London', latitude: 51.5, longitude: -0.12 }],
              },
        ),
      );
    }
    return Promise.resolve(
      jsonResponse({
        current: { temperature_2m: temperature, weather_code: code },
      }),
    );
  });
}

async function submitSearch(city: string, units?: 'metric' | 'imperial') {
  const user = userEvent.setup();
  await user.type(screen.getByRole('searchbox', { name: 'City' }), city);
  if (units) {
    await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), units);
  }
  await user.click(screen.getByRole('button', { name: 'Search' }));
  return user;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App search — success', () => {
  it('shows metric weather after search', async () => {
    mockSearchFetch({ temperature: 20, code: 2 });
    render(<App />);
    await submitSearch('London');

    expect(await screen.findByText('20.0 °C')).toBeInTheDocument();
    expect(screen.getByText('Partly cloudy')).toBeInTheDocument();
  });

  it('shows loading indicator and imperial weather', async () => {
    let resolveSearch: ((response: Response) => void) | undefined;
    const searchPromise = new Promise<Response>((resolve) => {
      resolveSearch = resolve;
    });

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) =>
      String(input).includes('/v1/search')
        ? searchPromise
        : Promise.resolve(jsonResponse({ current: { temperature_2m: 77, weather_code: 2 } })),
    );

    render(<App />);
    await submitSearch('London', 'imperial');

    expect(screen.getByText('Loading weather…')).toBeInTheDocument();
    await act(() => {
      resolveSearch?.(
        jsonResponse({
          results: [{ id: 1, name: 'London', latitude: 51.5, longitude: -0.12 }],
        }),
      );
    });
    expect(await screen.findByText('77.0 °F')).toBeInTheDocument();
  });
});

describe('App search — errors', () => {
  it('shows a human-readable not-found alert', async () => {
    mockSearchFetch({ missing: true });
    render(<App />);
    await submitSearch('Unknown');

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
  });

  it('shows an API error alert', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({}, false));
    render(<App />);
    await submitSearch('London');

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not search for the city');
  });
});

describe('App saved locations', () => {
  it('saves, refetches successfully, and removes a location', async () => {
    const fetchMock = mockSearchFetch({ temperature: 20, code: 0 });
    render(<App />);
    const user = await submitSearch('London');

    await user.click(await screen.findByRole('button', { name: 'Save location' }));
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();

    fetchMock.mockResolvedValue(jsonResponse({ current: { temperature_2m: 22, weather_code: 1 } }));
    await user.click(screen.getByRole('button', { name: 'Refetch' }));
    expect(await screen.findByText('22.0 °C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('shows a refetch error and restores saved locations from localStorage', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'saved-locations',
      JSON.stringify([
        {
          id: '51.5:-0.12',
          name: 'London',
          latitude: 51.5,
          longitude: -0.12,
          units: 'metric',
          weather: { tempC: 18, code: 3, fetchedAt: 123 },
          status: 'idle',
        },
      ]),
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({}, false));
    const { unmount } = render(<App />);

    expect(screen.getByText('18.0 °C')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Refetch' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load weather');

    unmount();
    render(<App />);
    expect(screen.getByText('London')).toBeInTheDocument();
  });
});
