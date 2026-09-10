import { apiClient } from "./client";
import { Paginated } from "../types/common.types";
import { AppNotification } from "../types/notification.types";

export const notificationsApi = {
  async list(): Promise<Paginated<AppNotification>> {
    const response = await apiClient.get<Paginated<AppNotification>>("/notifications/");
    return response.data;
  },

  async markRead(id: number): Promise<void> {
    await apiClient.post(`/notifications/${id}/mark_read/`);
  },

  async markAllRead(): Promise<void> {
    await apiClient.post("/notifications/mark_all_read/");
  },
};
