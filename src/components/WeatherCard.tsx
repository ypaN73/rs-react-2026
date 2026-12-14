import type { CityWeather } from '../api/weatherApi';
import type { Units } from '../types/weather';
import { formatTemperature, getWeatherDescription } from '../utils/weatherFormat';

interface WeatherCardProps {
  cityWeather: CityWeather;
  units: Units;
  isSaved: boolean;
  onSave: () => void;
}

export function WeatherCard({ cityWeather, units, isSaved, onSave }: WeatherCardProps) {
  return (
    <article>
      <h2>{cityWeather.name}</h2>
      <p>{formatTemperature(cityWeather.weather.tempC, units)}</p>
      <p>{getWeatherDescription(cityWeather.weather.code)}</p>
      <button type="button" onClick={onSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save location'}
      </button>
    </article>
  );
}
