import type { LocationsAction, SavedLocation } from '../types/weather';

export const initialLocationsState: SavedLocation[] = [];

function updateLocationById(
  state: SavedLocation[],
  id: string,
  updater: (location: SavedLocation) => SavedLocation,
): SavedLocation[] {
  if (!state.some((item) => item.id === id)) {
    return state;
  }
  return state.map((item) => (item.id === id ? updater(item) : item));
}

export function locationsReducer(state: SavedLocation[], action: LocationsAction): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      if (state.some((item) => item.id === action.payload.id)) {
        return state;
      }
      return [...state, { ...action.payload, status: 'idle', error: undefined }];
    }

    case 'remove': {
      if (!state.some((item) => item.id === action.payload.id)) {
        return state;
      }
      return state.filter((item) => item.id !== action.payload.id);
    }

    case 'fetchStarted': {
      return updateLocationById(state, action.payload.id, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));
    }

    case 'fetchSucceeded': {
      return updateLocationById(state, action.payload.id, (item) => ({
        ...item,
        weather: action.payload.weather,
        status: 'success',
        error: undefined,
      }));
    }

    case 'fetchFailed': {
      return updateLocationById(state, action.payload.id, (item) => ({
        ...item,
        status: 'error',
        error: action.payload.error,
      }));
    }

    default: {
      return state;
    }
  }
}

export function initLocationsState(persisted: SavedLocation[]): SavedLocation[] {
  return persisted.map((item) => (item.status === 'loading' ? { ...item, status: 'idle' } : item));
}
