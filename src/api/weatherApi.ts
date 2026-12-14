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

async function fetchLocation(city: string, signal: AbortSignal): Promise<GeocodingResult> {
  const url = new URL('https://open-meteo.com');
  url.searchParams.set('name', city.trim());
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Не удалось найти город. Попробуйте другой запрос.');
  }

  const data = (await response.json()) as GeocodingResponse;
  const location = data.results?.[0];
  if (!location) {
    throw new Error('Город не найден. Проверьте название и попробуйте ещё раз.');
  }
  return location;
}

async function fetchForecast(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const url = new URL('https://open-meteo.com');
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('temperature_unit', units === 'metric' ? 'celsius' : 'fahrenheit');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Не удалось загрузить погоду. Попробуйте ещё раз.');
  }

  const data = (await response.json()) as ForecastResponse;
  if (!data.current) {
    throw new Error('Сервис не вернул данные о погоде. Попробуйте ещё раз.');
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
