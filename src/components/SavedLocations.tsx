import type { SavedLocation } from '../types/weather';
import { formatTemperature, getWeatherDescription } from '../utils/weatherFormat';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations yet.</p>;
  }

  return (
    <ul>
      {locations.map((location) => (
        <li key={location.id}>
          <h3>{location.name}</h3>

          {location.status === 'loading' && <p>Loading weather…</p>}

          {location.status === 'error' && (
            <p role="alert">{location.error ?? 'Could not load weather.'}</p>
          )}

          {(location.status === 'success' || location.status === 'idle') && location.weather && (
            <>
              <p>{formatTemperature(location.weather.tempC, location.units)}</p>
              <p>{getWeatherDescription(location.weather.code)}</p>
            </>
          )}

          <button
            type="button"
            onClick={() => onRefetch(location.id)}
            disabled={location.status === 'loading'}
          >
            Refetch
          </button>
          <button type="button" onClick={() => onRemove(location.id)}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
