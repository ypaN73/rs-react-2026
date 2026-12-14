import { useEffect, useRef, type Dispatch } from "react";
import { fetchWeatherByCoords } from "../api/weatherApi";
import type { LocationsAction, SavedLocation } from "../types/weather";

function abortRemovedControllers(
  controllers: Map<string, AbortController>,
  loadingIds: Set<string>,
): void {
  for (const [id, controller] of controllers) {
    if (!loadingIds.has(id)) {
      controller.abort();
      controllers.delete(id);
    }
  }
}

function startLocationFetch(
  location: SavedLocation,
  controllers: Map<string, AbortController>,
  dispatch: Dispatch<LocationsAction>,
): void {
  if (controllers.has(location.id)) return;

  const controller = new AbortController();
  controllers.set(location.id, controller);

  void fetchWeatherByCoords(
    location.latitude,
    location.longitude,
    location.units,
    controller.signal,
  )
    .then((weather) => {
      if (!controller.signal.aborted) {
        dispatch({
          type: "fetchSucceeded",
          payload: { id: location.id, weather },
        });
      }
    })
    .catch((error: unknown) => {
      if (!controller.signal.aborted) {
        dispatch({
          type: "fetchFailed",
          payload: {
            id: location.id,
            error:
              error instanceof Error
                ? error.message
                : "Could not load weather.",
          },
        });
      }
    })
    .finally(() => {
      if (controllers.get(location.id) === controller)
        controllers.delete(location.id);
    });
}

export function useLocationsRefetch(
  locations: SavedLocation[],
  dispatch: Dispatch<LocationsAction>,
): (id: string) => void {
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    const controllers = controllersRef.current;
    const loadingIds = new Set(
      locations
        .filter((location) => location.status === "loading")
        .map((location) => location.id),
    );

    abortRemovedControllers(controllers, loadingIds);
    for (const location of locations) {
      if (location.status === "loading") {
        startLocationFetch(location, controllers, dispatch);
      }
    }
  }, [dispatch, locations]);

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      for (const controller of controllers.values()) controller.abort();
      controllers.clear();
    };
  }, []);

  return (id: string) => {
    const controller = controllersRef.current.get(id);
    controller?.abort();
    controllersRef.current.delete(id);
  };
}
