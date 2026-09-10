export type CaseType = "missing" | "found";

export interface Message {
  id: number;
  conversation: number;
  sender: number;
  text: string;
  image: string | null;
  read_at: string | null;
  created_at: string;
}

export interface Conversation {
  id: number;
  case_type: string;
  case_id: number;
  initiator: number;
  case_owner: number;
  last_message: Message | null;
  created_at: string;
}
