export type NotificationType = "sighting_submitted" | "chat_message" | "case_status_changed" | "report_resolved";

export interface AppNotification {
  id: number;
  notification_type: NotificationType;
  title: string;
  body: string;
  case_type: string | null;
  object_id: number | null;
  read_at: string | null;
  created_at: string;
}
