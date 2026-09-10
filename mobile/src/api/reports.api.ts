import { apiClient } from "./client";

export type ReportTargetType = "missing" | "found" | "sighting" | "user";
export type ReportReason =
  | "fake_or_hoax"
  | "fraud_or_extortion"
  | "minor_privacy_violation"
  | "already_resolved"
  | "offensive_photo"
  | "other";

export const REASON_LABELS: Record<ReportReason, string> = {
  fake_or_hoax: "Informação falsa / trote de mau gosto",
  fraud_or_extortion: "Tentativa de fraude ou extorsão",
  minor_privacy_violation: "Violação de privacidade de menor",
  already_resolved: "Caso já resolvido ou antigo",
  offensive_photo: "Fotografia inapropriada ou ofensiva",
  other: "Outro motivo",
};

export const reportsApi = {
  async create(targetType: ReportTargetType, targetId: number, reason: ReportReason, description = ""): Promise<void> {
    await apiClient.post("/reports/", { target_type: targetType, target_id: targetId, reason, description });
  },
};
