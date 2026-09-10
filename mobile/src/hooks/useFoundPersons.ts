import { useCallback, useEffect, useState } from "react";

import { FoundPersonFilters, foundApi } from "../api/found.api";
import { FoundPersonListItem } from "../types/found.types";

export function useFoundPersons(filters: FoundPersonFilters = {}) {
  const [items, setItems] = useState<FoundPersonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterKey = JSON.stringify(filters);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await foundApi.list(JSON.parse(filterKey));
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
