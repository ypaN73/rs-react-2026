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
    <article className="weather-card">
      <h2>{cityWeather.name}</h2>
      <p className="temp">{formatTemperature(cityWeather.weather.tempC, units)}</p>
      <p>{getWeatherDescription(cityWeather.weather.code)}</p>
      <div className="card-actions">
        <button type="button" onClick={onSave} disabled={isSaved}>
          {isSaved ? 'Saved' : 'Save location'}
        </button>
      </div>
    </article>
  );
}
