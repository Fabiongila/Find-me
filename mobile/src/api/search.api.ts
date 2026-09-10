import { apiClient } from "./client";
import { Paginated } from "../types/common.types";
import { FoundPersonListItem } from "../types/found.types";
import { MissingPersonListItem } from "../types/missing.types";

export type SearchResultItem =
  | { case_type: "missing"; case: MissingPersonListItem }
  | { case_type: "found"; case: FoundPersonListItem };

export interface SearchFilters {
  q?: string;
  type?: "all" | "missing" | "found";
  province?: string;
  municipality?: string;
  neighborhood?: string;
  sex?: string;
  status?: string;
  age_min?: number;
  age_max?: number;
  date_from?: string;
  date_to?: string;
  page?: number;
}

export const searchApi = {
  async search(filters: SearchFilters): Promise<Paginated<SearchResultItem>> {
    const response = await apiClient.get<Paginated<SearchResultItem>>("/search/", { params: filters });
    return response.data;
  },
};
