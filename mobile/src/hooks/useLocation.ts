import { useCallback, useState } from "react";

import { DeviceCoordinates, locationService } from "../services/location.service";

export function useLocation() {
  const [coords, setCoords] = useState<DeviceCoordinates | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const useCurrentPosition = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const position = await locationService.getCurrentPosition();
      setCoords(position);
      return position;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível obter a localização.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { coords, loading, error, useCurrentPosition };
}
