import { apiClient } from "./client";

export type ReportTargetType = "missing" | "found" | "sighting" | "user";
export type ReportReason = "fake_or_fraud" | "duplicate" | "inappropriate" | "spam" | "other";

export const reportsApi = {
  async create(targetType: ReportTargetType, targetId: number, reason: ReportReason, description = ""): Promise<void> {
    await apiClient.post("/reports/", { target_type: targetType, target_id: targetId, reason, description });
  },
};
