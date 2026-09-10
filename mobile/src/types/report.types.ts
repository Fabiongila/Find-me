import { ReportReason } from "../api/reports.api";

export type ReportStatus = "pending" | "reviewed" | "actioned" | "dismissed";

export interface Report {
  id: number;
  reporter_email: string;
  target_type: string;
  object_id: number;
  target_repr: string;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  reviewed_by: number | null;
  reviewed_at: string | null;
  resolution_notes: string;
  created_at: string;
}
