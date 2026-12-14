export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export type LocationsAction =
  | { type: 'add'; payload: SavedLocation }
  | { type: 'remove'; payload: { id: string } }
  | { type: 'fetchStarted'; payload: { id: string } }
  | { type: 'fetchSucceeded'; payload: { id: string; weather: WeatherData } }
  | { type: 'fetchFailed'; payload: { id: string; error: string } };
