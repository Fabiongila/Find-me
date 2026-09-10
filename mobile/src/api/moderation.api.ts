import { apiClient } from "./client";
import { Envelope } from "../types/common.types";
import { Report } from "../types/report.types";
import { User } from "../types/user.types";

export interface AdminStats {
  reports_pending: number;
  missing_by_status: Record<string, number>;
  found_by_status: Record<string, number>;
  resolved_this_month: number;
  blocked_users_count: number;
}

export type ModerationAction = "dismiss" | "reject_case" | "block_user";

export const moderationApi = {
  async stats(): Promise<Envelope<AdminStats>> {
    const response = await apiClient.get<Envelope<AdminStats>>("/moderation/stats/");
    return response.data;
  },

  async pendingReports(): Promise<Report[]> {
    const response = await apiClient.get<{ results: Report[] }>("/reports/");
    return response.data.results.filter((report) => report.status === "pending");
  },

  async resolveReport(reportId: number, action: ModerationAction, notes = ""): Promise<void> {
    await apiClient.post(`/moderation/reports/${reportId}/resolve/`, { action, notes });
  },

  async blockedUsers(): Promise<Envelope<User[]>> {
    const response = await apiClient.get<Envelope<User[]>>("/moderation/blocked-users/");
    return response.data;
  },

  async unblockUser(userId: number): Promise<void> {
    await apiClient.post(`/moderation/users/${userId}/unblock/`);
  },
};
