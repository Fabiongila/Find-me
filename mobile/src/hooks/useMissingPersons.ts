import { useCallback, useEffect, useState } from "react";

import { MissingPersonFilters, missingApi } from "../api/missing.api";
import { MissingPersonListItem } from "../types/missing.types";

export function useMissingPersons(filters: MissingPersonFilters = {}) {
  const [items, setItems] = useState<MissingPersonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterKey = JSON.stringify(filters);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await missingApi.list(JSON.parse(filterKey));
      setItems(response.results);
    } catch {
      setError("Não foi possível carregar os casos.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { items, loading, error, refetch };
}
