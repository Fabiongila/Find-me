import { useCallback, useEffect, useState } from "react";

import { notificationsApi } from "../api/notifications.api";
import { useAppStore } from "../store/app.store";
import { AppNotification } from "../types/notification.types";

const POLL_INTERVAL_MS = 30000;

export function useNotifications() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const setUnreadNotifications = useAppStore((state) => state.setUnreadNotifications);

  const refetch = useCallback(async () => {
    try {
      const response = await notificationsApi.list();
      setItems(response.results);
      setUnreadNotifications(response.results.filter((item) => !item.read_at).length);
    } finally {
      setLoading(false);
    }
  }, [setUnreadNotifications]);

  useEffect(() => {
    refetch();
    const interval = setInterval(refetch, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refetch]);

  const markRead = useCallback(
    async (id: number) => {
      await notificationsApi.markRead(id);
      await refetch();
    },
    [refetch]
  );

  return { items, loading, refetch, markRead };
}
