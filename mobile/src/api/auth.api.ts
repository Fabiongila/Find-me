import { apiClient, setTokens } from "./client";
import { AuthTokens, User } from "../types/user.types";

export interface RegisterInput {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  province?: string;
  municipality?: string;
}

export const authApi = {
  async register(input: RegisterInput): Promise<User> {
    const response = await apiClient.post("/auth/register/", input);
    return response.data.data;
  },

  async login(email: string, password: string): Promise<AuthTokens> {
    const response = await apiClient.post<AuthTokens>("/auth/login/", { email, password });
    await setTokens(response.data);
    return response.data;
  },

  async me(): Promise<User> {
    const response = await apiClient.get<User>("/auth/me/");
    return response.data;
  },

  async updateMe(input: Partial<Pick<User, "first_name" | "last_name" | "phone_number">>): Promise<User> {
    const response = await apiClient.patch<User>("/auth/me/", input);
    return response.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.post("/auth/me/change-password/", {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },
};
