import { create } from "zustand";

import { authApi } from "../api/auth.api";
import { clearTokens, loadStoredTokens, setOnUnauthorized } from "../api/client";
import { User } from "../types/user.types";

interface AuthState {
  user: User | null;
  status: "idle" | "loading" | "authenticated" | "guest";
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: Parameters<typeof authApi.register>[0]) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: "idle",

  bootstrap: async () => {
    set({ status: "loading" });
    const tokens = await loadStoredTokens();
    if (!tokens) {
      set({ status: "guest" });
      return;
    }
    try {
      const user = await authApi.me();
      set({ user, status: "authenticated" });
    } catch {
      await clearTokens();
      set({ status: "guest", user: null });
    }
  },

  login: async (email, password) => {
    await authApi.login(email, password);
    const user = await authApi.me();
    set({ user, status: "authenticated" });
  },

  register: async (input) => {
    await authApi.register(input);
    await get().login(input.email, input.password);
  },

  logout: async () => {
    await clearTokens();
    set({ user: null, status: "guest" });
  },

  refreshMe: async () => {
    const user = await authApi.me();
    set({ user });
  },
}));

setOnUnauthorized(() => {
  useAuthStore.setState({ user: null, status: "guest" });
});
