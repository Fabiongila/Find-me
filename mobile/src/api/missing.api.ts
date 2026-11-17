import { apiClient } from "./client";
import { Envelope, Paginated } from "../types/common.types";
import { CreateMissingPersonInput, MissingPersonDetail, MissingPersonListItem } from "../types/missing.types";
import { photoFormData } from "../utils/formatting";

export interface MissingPersonFilters {
  name?: string;
  sex?: string;
  status?: string;
  province?: string;
  municipality?: string;
  neighborhood?: string;
  age_min?: number;
  age_max?: number;
  date_from?: string;
  date_to?: string;
  page?: number;
}

export const missingApi = {
  async list(filters: MissingPersonFilters = {}): Promise<Paginated<MissingPersonListItem>> {
    const response = await apiClient.get<Paginated<MissingPersonListItem>>("/missing-persons/", { params: filters });
    return response.data;
  },

  async retrieve(id: number): Promise<MissingPersonDetail> {
    const response = await apiClient.get<MissingPersonDetail>(`/missing-persons/${id}/`);
    return response.data;
  },

  async create(input: CreateMissingPersonInput): Promise<MissingPersonDetail> {
    const response = await apiClient.post<MissingPersonDetail>("/missing-persons/", input);
    return response.data;
  },

  async update(id: number, input: Partial<CreateMissingPersonInput>): Promise<MissingPersonDetail> {
    const response = await apiClient.patch<MissingPersonDetail>(`/missing-persons/${id}/`, input);
    return response.data;
  },

  async uploadPhoto(id: number, uri: string, isPrimary = true): Promise<void> {
    await apiClient.post(`/missing-persons/${id}/upload_photo/`, await photoFormData(uri, isPrimary), {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async markLocated(id: number): Promise<Envelope<MissingPersonDetail>> {
    const response = await apiClient.post<Envelope<MissingPersonDetail>>(`/missing-persons/${id}/mark_located/`);
    return response.data;
  },

  async markClosed(id: number, closingMessage: string): Promise<Envelope<MissingPersonDetail>> {
    const response = await apiClient.post<Envelope<MissingPersonDetail>>(`/missing-persons/${id}/mark_closed/`, {
      closing_message: closingMessage,
    });
    return response.data;
  },
};
