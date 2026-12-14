import type { CityWeather } from '../api/weatherApi';
import type { SavedLocation, Units } from '../types/weather';
import { RenderErrorTrigger } from './ErrorBoundary';
import { SavedLocations } from './SavedLocations';
import { SearchBar } from './SearchBar';
import { WeatherCard } from './WeatherCard';

interface WeatherDashboardProps {
  locations: SavedLocation[];
  searchResult: CityWeather | null;
  searchUnits: Units | null;
  isSearching: boolean;
  searchError: string | null;
  onSearch: (city: string, units: Units) => void;
  onSave: () => void;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function WeatherDashboard(props: WeatherDashboardProps) {
  const isSaved =
    props.searchResult !== null &&
    props.locations.some(
      (location) =>
        location.latitude === props.searchResult?.latitude &&
        location.longitude === props.searchResult?.longitude,
    );

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>Weather Dashboard</h1>
        <RenderErrorTrigger />
      </header>
      <SearchBar onSubmit={props.onSearch} />
      {props.isSearching && <output className="status-text">Loading weather…</output>}
      {props.searchError && (
        <p className="alert" role="alert">
          {props.searchError}
        </p>
      )}
      {props.searchResult !== null && props.searchUnits !== null && (
        <WeatherCard
          cityWeather={props.searchResult}
          units={props.searchUnits}
          isSaved={isSaved}
          onSave={props.onSave}
        />
      )}
      <SavedLocations
        locations={props.locations}
        onRemove={props.onRemove}
        onRefetch={props.onRefetch}
      />
    </main>
  );
}
