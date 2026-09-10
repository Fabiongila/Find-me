import { apiClient } from "./client";
import { Envelope } from "../types/common.types";
import { FoundPersonListItem } from "../types/found.types";
import { MissingPersonListItem } from "../types/missing.types";

export type FollowedCase =
  | { case_type: "missing"; case: MissingPersonListItem }
  | { case_type: "found"; case: FoundPersonListItem };

export const engagementApi = {
  async toggleFollow(caseType: "missing" | "found", caseId: number): Promise<Envelope<{ following: boolean }>> {
    const response = await apiClient.post<Envelope<{ following: boolean }>>(
      `/engagement/cases/${caseType}/${caseId}/follow/`
    );
    return response.data;
  },

  async share(caseType: "missing" | "found", caseId: number): Promise<Envelope<{ share_count: number }>> {
    const response = await apiClient.post<Envelope<{ share_count: number }>>(
      `/engagement/cases/${caseType}/${caseId}/share/`
    );
    return response.data;
  },

  async myFollows(): Promise<Envelope<FollowedCase[]>> {
    const response = await apiClient.get<Envelope<FollowedCase[]>>("/engagement/my-follows/");
    return response.data;
  },
};
