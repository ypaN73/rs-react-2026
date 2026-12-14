import { useState, type FormEvent } from 'react';
import type { Units } from '../types/weather';

interface SearchBarProps {
  onSubmit: (city: string, units: Units) => void;
}

export function SearchBar({ onSubmit }: SearchBarProps) {
  const [cityInput, setCityInput] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const city = cityInput.trim();
    if (city.length === 0) {
      return;
    }

    onSubmit(city, units);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city-search">City</label>
      <input
        id="city-search"
        type="search"
        value={cityInput}
        onChange={(event) => setCityInput(event.target.value)}
        placeholder="Search for a city"
      />

      <label htmlFor="units">Units</label>
      <select id="units" value={units} onChange={(event) => setUnits(event.target.value as Units)}>
        <option value="metric">Metric</option>
        <option value="imperial">Imperial</option>
      </select>

      <button type="submit">Search</button>
    </form>
  );
}
