import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { chatApi } from "../../api/chat.api";
import { EmptyState } from "../../components/EmptyState";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { Conversation } from "../../types/chat.types";
import { timeAgo } from "../../utils/formatting";

type Props = NativeStackScreenProps<MainStackParamList, "ChatList">;

export function ChatListScreen({ navigation }: Props) {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    chatApi.listConversations().then((response) => setConversations(response.results));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Conversas</Text>
      <FlatList
        data={conversations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState icon="chat-bubble-outline" title="Sem conversas" description="As conversas sobre casos aparecem aqui." />}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => navigation.navigate("Chat", { conversationId: item.id, title: `Caso #${item.case_id}` })}
          >
            <Text style={styles.rowTitle}>Caso #{item.case_id} ({item.case_type === "missingperson" ? "desaparecido" : "encontrado"})</Text>
            {item.last_message ? (
              <>
                <Text style={styles.rowPreview} numberOfLines={1}>{item.last_message.text}</Text>
                <Text style={styles.rowTime}>{timeAgo(item.last_message.created_at)}</Text>
              </>
            ) : (
              <Text style={styles.rowPreview}>Ainda sem mensagens</Text>
            )}
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface, padding: theme.spacing.md },
  listContent: { paddingHorizontal: theme.spacing.md, gap: theme.spacing.xs },
  row: { backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.md, padding: theme.spacing.sm, gap: 2 },
  rowTitle: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  rowPreview: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
  rowTime: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.outline },
});
