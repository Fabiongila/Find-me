import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

import { storage } from "../services/storage.service";
import { AuthTokens } from "../types/user.types";
import { ACCESS_TOKEN_KEY, API_BASE_URL, REFRESH_TOKEN_KEY } from "../utils/constants";

let accessToken: string | null = null;
let refreshToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setOnUnauthorized(handler: () => void) {
  onUnauthorized = handler;
}

export async function loadStoredTokens(): Promise<AuthTokens | null> {
  const [access, refresh] = await Promise.all([storage.getItem(ACCESS_TOKEN_KEY), storage.getItem(REFRESH_TOKEN_KEY)]);
  if (!access || !refresh) return null;
  accessToken = access;
  refreshToken = refresh;
  return { access, refresh };
}

export async function setTokens(tokens: AuthTokens) {
  accessToken = tokens.access;
  refreshToken = tokens.refresh;
  await Promise.all([storage.setItem(ACCESS_TOKEN_KEY, tokens.access), storage.setItem(REFRESH_TOKEN_KEY, tokens.refresh)]);
}

export async function clearTokens() {
  accessToken = null;
  refreshToken = null;
  await Promise.all([storage.removeItem(ACCESS_TOKEN_KEY), storage.removeItem(REFRESH_TOKEN_KEY)]);
}

export const apiClient = axios.create({ baseURL: API_BASE_URL });

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshToken) return null;
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/login/refresh/`, { refresh: refreshToken })
      .then(async (response) => {
        accessToken = response.data.access;
        await storage.setItem(ACCESS_TOKEN_KEY, response.data.access);
        return accessToken;
      })
      .catch(async () => {
        await clearTokens();
        onUnauthorized?.();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && refreshToken) {
      originalRequest._retry = true;
      const newAccessToken = await refreshAccessToken();
      if (newAccessToken) {
        originalRequest.headers.set("Authorization", `Bearer ${newAccessToken}`);
        return apiClient(originalRequest);
      }
    }
    return Promise.reject(error);
  }
);
