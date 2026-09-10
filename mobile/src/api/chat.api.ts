import { apiClient } from "./client";
import { Envelope, Paginated } from "../types/common.types";
import { CaseType, Conversation, Message } from "../types/chat.types";

export const chatApi = {
  async listConversations(): Promise<Paginated<Conversation>> {
    const response = await apiClient.get<Paginated<Conversation>>("/chat/conversations/");
    return response.data;
  },

  async startConversation(caseType: CaseType, caseId: number): Promise<Envelope<Conversation>> {
    const response = await apiClient.post<Envelope<Conversation>>("/chat/conversations/", {
      case_type: caseType,
      case_id: caseId,
    });
    return response.data;
  },

  async listMessages(conversationId: number): Promise<Envelope<Message[]>> {
    const response = await apiClient.get<Envelope<Message[]>>(`/chat/conversations/${conversationId}/messages/`);
    return response.data;
  },

  async sendMessage(conversationId: number, text: string): Promise<Envelope<Message>> {
    const response = await apiClient.post<Envelope<Message>>(`/chat/conversations/${conversationId}/messages/`, {
      text,
    });
    return response.data;
  },
};
