import { useAuthStore } from "../store/auth.store";

export function useAuth() {
  const { user, status, login, register, logout, refreshMe } = useAuthStore();
  return {
    user,
    isAuthenticated: status === "authenticated",
    isLoading: status === "idle" || status === "loading",
    login,
    register,
    logout,
    refreshMe,
  };
}
