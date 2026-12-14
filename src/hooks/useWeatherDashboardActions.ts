import type { Dispatch } from 'react';
import type { CityWeather } from '../api/weatherApi';
import type { LocationsAction, Units } from '../types/weather';

interface SearchState {
  result: CityWeather | null;
  units: Units | null;
}

export function useWeatherDashboardActions(
  dispatch: Dispatch<LocationsAction>,
  search: SearchState,
  cancelRefetch: (id: string) => void,
) {
  function handleSave() {
    if (search.result === null || search.units === null) return;

    const result = search.result;
    dispatch({
      type: 'add',
      payload: {
        id: `${result.latitude}:${result.longitude}`,
        name: result.name,
        latitude: result.latitude,
        longitude: result.longitude,
        units: search.units,
        weather: result.weather,
        status: 'success',
      },
    });
  }

  function handleRefetch(locationId: string) {
    dispatch({ type: 'fetchStarted', payload: { id: locationId } });
  }

  function handleRemove(locationId: string) {
    cancelRefetch(locationId);
    dispatch({ type: 'remove', payload: { id: locationId } });
  }

  return { handleSave, handleRefetch, handleRemove };
}
