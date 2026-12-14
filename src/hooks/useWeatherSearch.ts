import { useEffect, useRef, useState } from "react";
import { fetchWeatherForCity, type CityWeather } from "../api/weatherApi";
import type { Units } from "../types/weather";

interface SearchRequest {
  city: string;
  units: Units;
  requestId: number;
}

interface WeatherSearchResult {
  result: CityWeather | null;
  units: Units | null;
  isSearching: boolean;
  error: string | null;
  search: (city: string, units: Units) => void;
}

export function useWeatherSearch(): WeatherSearchResult {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(
    null,
  );
  const [result, setResult] = useState<CityWeather | null>(null);
  const [units, setUnits] = useState<Units | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (searchRequest === null) return;

    const request = searchRequest;
    const controller = new AbortController();

    void (async () => {
      try {
        const nextResult = await fetchWeatherForCity(
          request.city,
          request.units,
          controller.signal,
        );
        if (!controller.signal.aborted) setResult(nextResult);
      } catch (caughtError) {
        if (!controller.signal.aborted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Could not load weather.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    })();

    return () => controller.abort();
  }, [searchRequest]);

  function search(city: string, nextUnits: Units) {
    requestId.current += 1;
    setResult(null);
    setUnits(nextUnits);
    setError(null);
    setIsSearching(true);
    setSearchRequest({ city, units: nextUnits, requestId: requestId.current });
  }

  return { result, units, isSearching, error, search };
}
