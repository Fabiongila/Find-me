import { apiClient } from "./client";
import { Envelope, Paginated } from "../types/common.types";
import { CandidateMatch, CreateFoundPersonInput, FoundPersonDetail, FoundPersonListItem } from "../types/found.types";
import { photoFormData } from "../utils/formatting";

export interface FoundPersonFilters {
  name?: string;
  sex?: string;
  age_bracket?: string;
  status?: string;
  province?: string;
  municipality?: string;
  neighborhood?: string;
  page?: number;
}

export const foundApi = {
  async list(filters: FoundPersonFilters = {}): Promise<Paginated<FoundPersonListItem>> {
    const response = await apiClient.get<Paginated<FoundPersonListItem>>("/found-persons/", { params: filters });
    return response.data;
  },

  async retrieve(id: number): Promise<FoundPersonDetail> {
    const response = await apiClient.get<FoundPersonDetail>(`/found-persons/${id}/`);
    return response.data;
  },

  async create(input: CreateFoundPersonInput): Promise<FoundPersonDetail> {
    const response = await apiClient.post<FoundPersonDetail>("/found-persons/", input);
    return response.data;
  },

  async uploadPhoto(id: number, uri: string, isPrimary = true): Promise<void> {
    await apiClient.post(`/found-persons/${id}/upload_photo/`, await photoFormData(uri, isPrimary), {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async candidates(id: number): Promise<Envelope<CandidateMatch[]>> {
    const response = await apiClient.get<Envelope<CandidateMatch[]>>(`/found-persons/${id}/candidates/`);
    return response.data;
  },

  async markIdentified(id: number): Promise<Envelope<FoundPersonDetail>> {
    const response = await apiClient.post<Envelope<FoundPersonDetail>>(`/found-persons/${id}/mark_identified/`);
    return response.data;
  },

  async markReunited(id: number, closingMessage: string): Promise<Envelope<FoundPersonDetail>> {
    const response = await apiClient.post<Envelope<FoundPersonDetail>>(`/found-persons/${id}/mark_reunited/`, {
      closing_message: closingMessage,
    });
    return response.data;
  },
};
