import type { SavedLocation } from '../types/weather';
import { initialLocationsState, initLocationsState, locationsReducer } from './locationsReducer';

const mockLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Test Location',
  latitude: 12.34,
  longitude: 56.78,
  units: 'metric',
  status: 'idle',
};

describe('locationsReducer — add and remove', () => {
  it('adds a new location with idle status without mutating initial state', () => {
    const prevState = [...initialLocationsState];
    const nextState = locationsReducer(prevState, {
      type: 'add',
      payload: { ...mockLocation, status: 'success', error: 'old error' },
    });

    expect(nextState).toHaveLength(1);
    expect(nextState[0]).toEqual({
      ...mockLocation,
      status: 'idle',
      error: undefined,
    });
    expect(prevState).toEqual([]);
  });

  it('returns the same state reference when adding a duplicate id', () => {
    const state = [mockLocation];
    expect(locationsReducer(state, { type: 'add', payload: mockLocation })).toBe(state);
  });

  it('removes an existing location by id', () => {
    const state = [mockLocation];
    expect(locationsReducer(state, { type: 'remove', payload: { id: 'loc-1' } })).toEqual([]);
    expect(state).toHaveLength(1);
  });

  it('returns the same state reference when removing a non-existent id', () => {
    const state = [mockLocation];
    expect(locationsReducer(state, { type: 'remove', payload: { id: 'unknown' } })).toBe(state);
  });
});

describe('locationsReducer — fetch lifecycle', () => {
  it('handles fetchStarted, fetchSucceeded, and fetchFailed transitions', () => {
    const loading = locationsReducer([mockLocation], {
      type: 'fetchStarted',
      payload: { id: 'loc-1' },
    });
    expect(loading[0]).toMatchObject({ status: 'loading', error: undefined });

    const weather = { tempC: 22, code: 0, fetchedAt: 1700003600 };
    const success = locationsReducer(loading, {
      type: 'fetchSucceeded',
      payload: { id: 'loc-1', weather },
    });
    expect(success[0]).toMatchObject({
      status: 'success',
      weather,
      error: undefined,
    });

    const failed = locationsReducer(success, {
      type: 'fetchFailed',
      payload: { id: 'loc-1', error: 'Network error' },
    });
    expect(failed[0]).toMatchObject({
      status: 'error',
      error: 'Network error',
    });
  });
});

describe('locationsReducer — unknown id and default action', () => {
  it('returns the same state reference for fetch actions with unknown id', () => {
    const state = [mockLocation];
    const weather = { tempC: 10, code: 2, fetchedAt: 123 };

    expect(
      locationsReducer(state, {
        type: 'fetchStarted',
        payload: { id: 'missing' },
      }),
    ).toBe(state);
    expect(
      locationsReducer(state, {
        type: 'fetchSucceeded',
        payload: { id: 'missing', weather },
      }),
    ).toBe(state);
    expect(
      locationsReducer(state, {
        type: 'fetchFailed',
        payload: { id: 'missing', error: 'Err' },
      }),
    ).toBe(state);
  });
  it('resets loading status to idle on initLocationsState', () => {
    const loadingItem: SavedLocation = { ...mockLocation, status: 'loading' };
    const initialized = initLocationsState([loadingItem, mockLocation]);

    expect(initialized[0].status).toBe('idle');
    expect(initialized[1].status).toBe('idle');
  });
});
