import { apiClient } from "./client";
import { Paginated } from "../types/common.types";
import { CreateSightingInput, Sighting } from "../types/sighting.types";

export const sightingsApi = {
  async listForCase(caseType: "missing_person" | "found_person", caseId: number): Promise<Paginated<Sighting>> {
    const response = await apiClient.get<Paginated<Sighting>>("/sightings/", { params: { [caseType]: caseId } });
    return response.data;
  },

  async create(input: CreateSightingInput): Promise<Sighting> {
    const response = await apiClient.post<Sighting>("/sightings/", input);
    return response.data;
  },
};
