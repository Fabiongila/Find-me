import { NavigationContainer } from "@react-navigation/native";
import React, { useEffect } from "react";

import { Loading } from "../components/Loading";
import { useAuth } from "../hooks/useAuth";
import { useAuthStore } from "../store/auth.store";
import { AuthNavigator } from "./AuthNavigator";
import { MainNavigator } from "./MainNavigator";

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const bootstrap = useAuthStore((state) => state.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (isLoading) return <Loading />;

  return <NavigationContainer>{isAuthenticated ? <MainNavigator /> : <AuthNavigator />}</NavigationContainer>;
}
