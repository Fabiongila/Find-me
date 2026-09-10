import { MaterialIcons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React from "react";

import { HomeScreen } from "../screens/home/HomeScreen";
import { MapScreen } from "../screens/map/MapScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { RegisterChoiceScreen } from "../screens/register/RegisterChoiceScreen";
import { SearchScreen } from "../screens/search/SearchScreen";
import { theme } from "../theme/theme";
import { TabParamList } from "./types";

const Tab = createBottomTabNavigator<TabParamList>();

const ICONS: Record<keyof TabParamList, keyof typeof MaterialIcons.glyphMap> = {
  Home: "home",
  Search: "search",
  RegisterChoice: "add-circle",
  MapTab: "map",
  Profile: "person",
};

const LABELS: Record<keyof TabParamList, string> = {
  Home: "Início",
  Search: "Procurar",
  RegisterChoice: "Registar",
  MapTab: "Mapa",
  Profile: "Perfil",
};

export function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarLabel: LABELS[route.name as keyof TabParamList],
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name={ICONS[route.name as keyof TabParamList]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="RegisterChoice" component={RegisterChoiceScreen} />
      <Tab.Screen name="MapTab" component={MapScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
