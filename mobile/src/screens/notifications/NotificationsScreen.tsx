import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState } from "../../components/EmptyState";
import { useNotifications } from "../../hooks/useNotifications";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { AppNotification } from "../../types/notification.types";
import { timeAgo } from "../../utils/formatting";

type Props = NativeStackScreenProps<MainStackParamList, "Notifications">;

const ICONS: Record<AppNotification["notification_type"], keyof typeof MaterialIcons.glyphMap> = {
  sighting_submitted: "visibility",
  chat_message: "chat-bubble",
  case_status_changed: "celebration",
  report_resolved: "gavel",
};

export function NotificationsScreen({ navigation }: Props) {
  const { items, markRead } = useNotifications();

  async function handlePress(notification: AppNotification) {
    if (!notification.read_at) await markRead(notification.id);
    if (notification.case_type === "missingperson" && notification.object_id) {
      navigation.navigate("MissingDetails", { id: notification.object_id });
    } else if (notification.case_type === "foundperson" && notification.object_id) {
      navigation.navigate("FoundDetails", { id: notification.object_id });
    } else if (notification.case_type === "conversation" && notification.object_id) {
      navigation.navigate("Chat", { conversationId: notification.object_id, title: "Conversa" });
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Notificações & Alertas</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState icon="notifications-none" title="Sem notificações por agora" />}
        renderItem={({ item }) => (
          <Pressable style={[styles.row, !item.read_at && styles.rowUnread]} onPress={() => handlePress(item)}>
            <View style={styles.iconCircle}>
              <MaterialIcons name={ICONS[item.notification_type]} size={20} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              {item.body ? <Text style={styles.rowBody}>{item.body}</Text> : null}
              <Text style={styles.rowTime}>{timeAgo(item.created_at)}</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  title: {
    fontFamily: theme.fontFamily.bold,
    fontSize: theme.typography.headlineLg.fontSize,
    color: theme.colors.onSurface,
    padding: theme.spacing.md,
  },
  listContent: { paddingHorizontal: theme.spacing.md, gap: theme.spacing.xs },
  row: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
  },
  rowUnread: { backgroundColor: theme.colors.surfaceContainerLow },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primaryFixed,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  rowBody: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  rowTime: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.outline, marginTop: 2 },
});
