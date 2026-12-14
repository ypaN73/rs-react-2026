import type { SavedLocation } from '../types/weather';
import { formatTemperature, getWeatherDescription } from '../utils/weatherFormat';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p className="status-text">No saved locations yet.</p>;
  }

  return (
    <ul className="saved-list">
      {locations.map((location) => (
        <li key={location.id} className="saved-item">
          <h3>{location.name}</h3>

          {location.status === 'loading' && <p className="status-text">Loading weather…</p>}

          {location.status === 'error' && (
            <p className="alert" role="alert">
              {location.error ?? 'Could not load weather.'}
            </p>
          )}

          {(location.status === 'success' || location.status === 'idle') && location.weather && (
            <>
              <p className="temp">{formatTemperature(location.weather.tempC, location.units)}</p>
              <p>{getWeatherDescription(location.weather.code)}</p>
            </>
          )}

          <div className="card-actions">
            <button
              type="button"
              className="secondary"
              onClick={() => onRefetch(location.id)}
              disabled={location.status === 'loading'}
            >
              Refetch
            </button>
            <button type="button" className="danger" onClick={() => onRemove(location.id)}>
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
