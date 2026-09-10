import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { AdminScreen } from "../screens/admin/AdminScreen";
import { CandidateCompareScreen } from "../screens/found/CandidateCompareScreen";
import { CreateFoundScreen } from "../screens/found/CreateFoundScreen";
import { FoundDetailsScreen } from "../screens/found/FoundDetailsScreen";
import { PossibleMatchesScreen } from "../screens/found/PossibleMatchesScreen";
import { ChatListScreen } from "../screens/chat/ChatListScreen";
import { ChatScreen } from "../screens/chat/ChatScreen";
import { CelebrationScreen } from "../screens/missing/CelebrationScreen";
import { CreateMissingScreen } from "../screens/missing/CreateMissingScreen";
import { CreateSightingScreen } from "../screens/missing/CreateSightingScreen";
import { EditMissingScreen } from "../screens/missing/EditMissingScreen";
import { MissingDetailsScreen } from "../screens/missing/MissingDetailsScreen";
import { NotificationsScreen } from "../screens/notifications/NotificationsScreen";
import { SettingsScreen } from "../screens/profile/SettingsScreen";
import { ReportScreen } from "../screens/reports/ReportScreen";
import { theme } from "../theme/theme";
import { TabNavigator } from "./TabNavigator";
import { MainStackParamList } from "./types";

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.onSurface,
        headerTitleStyle: { fontFamily: theme.fontFamily.semiBold },
      }}
    >
      <Stack.Screen name="Tabs" component={TabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="MissingDetails" component={MissingDetailsScreen} options={{ title: "Detalhes do Caso" }} />
      <Stack.Screen name="FoundDetails" component={FoundDetailsScreen} options={{ title: "Detalhes do Caso" }} />
      <Stack.Screen name="CreateMissing" component={CreateMissingScreen} options={{ title: "Registar" }} />
      <Stack.Screen name="CreateFound" component={CreateFoundScreen} options={{ title: "Registar" }} />
      <Stack.Screen name="PossibleMatches" component={PossibleMatchesScreen} options={{ title: "Possível Correspondência" }} />
      <Stack.Screen name="CandidateCompare" component={CandidateCompareScreen} options={{ title: "Comparação" }} />
      <Stack.Screen name="CreateSighting" component={CreateSightingScreen} options={{ title: "Registar Avistamento" }} />
      <Stack.Screen name="ChatList" component={ChatListScreen} options={{ title: "Conversas" }} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Celebration" component={CelebrationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EditMissing" component={EditMissingScreen} options={{ title: "Editar Caso" }} />
      <Stack.Screen name="Report" component={ReportScreen} options={{ title: "Denunciar" }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Definições" }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AdminPanel" component={AdminScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
