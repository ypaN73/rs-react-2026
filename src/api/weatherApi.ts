import type { Units, WeatherData } from '../types/weather';

interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface CurrentWeather {
  temperature_2m: number;
  weather_code: number;
  time: string;
}

interface ForecastResponse {
  current?: CurrentWeather;
}

export interface CityWeather {
  name: string;
  latitude: number;
  longitude: number;
  weather: WeatherData;
}

async function parseJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new Error('Invalid response from weather service. Please try again.');
  }
}

async function fetchLocation(city: string, signal: AbortSignal): Promise<GeocodingResult> {
  const host = 'geocoding-api.open-meteo.com';
  const url = new URL(`https://${host}/v1/search`);
  url.searchParams.set('name', city.trim());
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Could not search for the city. Please try again.');
  }

  const data = await parseJson<GeocodingResponse>(response);
  const location = data.results?.[0];
  if (!location) {
    throw new Error('City not found. Check the spelling and try again.');
  }
  return location;
}

async function fetchForecast(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const host = 'api.open-meteo.com';
  const url = new URL(`https://${host}/v1/forecast`);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('temperature_unit', units === 'metric' ? 'celsius' : 'fahrenheit');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Could not load weather. Please try again.');
  }

  const data = await parseJson<ForecastResponse>(response);
  if (!data.current) {
    throw new Error('Weather service returned no current data.');
  }
  return data.current;
}

export async function fetchWeatherByCoords(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherData> {
  const current = await fetchForecast(latitude, longitude, units, signal);
  const tempC =
    units === 'metric' ? current.temperature_2m : ((current.temperature_2m - 32) * 5) / 9;

  return {
    tempC,
    code: current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherForCity(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<CityWeather> {
  const location = await fetchLocation(city, signal);
  const weather = await fetchWeatherByCoords(location.latitude, location.longitude, units, signal);

  return {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    weather,
  };
}
