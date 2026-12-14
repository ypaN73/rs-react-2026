import { useEffect, useReducer } from 'react';

import './App.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WeatherDashboard } from './components/WeatherDashboard';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useLocationsRefetch } from './hooks/useLocationsRefetch';
import { useWeatherDashboardActions } from './hooks/useWeatherDashboardActions';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { initLocationsState, locationsReducer } from './state/locationsReducer';
import type { SavedLocation } from './types/weather';

export function App() {
  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [locations, dispatch] = useReducer(
    locationsReducer,
    persistedLocations,
    initLocationsState,
  );
  const weatherSearch = useWeatherSearch();
  const cancelRefetch = useLocationsRefetch(locations, dispatch);
  const actions = useWeatherDashboardActions(dispatch, weatherSearch, cancelRefetch);

  useEffect(() => {
    setPersistedLocations(locations);
  }, [locations, setPersistedLocations]);

  return (
    <ErrorBoundary>
      <WeatherDashboard
        locations={locations}
        searchResult={weatherSearch.result}
        searchUnits={weatherSearch.units}
        isSearching={weatherSearch.isSearching}
        searchError={weatherSearch.error}
        onSearch={weatherSearch.search}
        onSave={actions.handleSave}
        onRefetch={actions.handleRefetch}
        onRemove={actions.handleRemove}
      />
    </ErrorBoundary>
  );
}
