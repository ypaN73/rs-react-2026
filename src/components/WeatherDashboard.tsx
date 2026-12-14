import { SearchBar } from './SearchBar';
import { SavedLocations } from './SavedLocations';
import { WeatherCard } from './WeatherCard';
import type { CityWeather } from '../api/weatherApi';
import type { SavedLocation, Units } from '../types/weather';
import { RenderErrorTrigger } from './ErrorBoundary';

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
    <main>
      <h1>Weather Dashboard</h1>
      <RenderErrorTrigger />
      <SearchBar onSubmit={props.onSearch} />
      {props.isSearching && <output>Loading weather…</output>}
      {props.searchError && <p role="alert">{props.searchError}</p>}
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
