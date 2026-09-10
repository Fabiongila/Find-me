import { apiClient } from "./client";
import { Envelope } from "../types/common.types";

export interface ProvinceOption {
  province: string;
  municipalities: string[];
}

export const locationsApi = {
  async provinces(): Promise<Envelope<ProvinceOption[]>> {
    const response = await apiClient.get<Envelope<ProvinceOption[]>>("/locations/provinces/");
    return response.data;
  },
};
