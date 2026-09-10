import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { chatApi } from "../../api/chat.api";
import { useAuth } from "../../hooks/useAuth";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { Message } from "../../types/chat.types";
import { formatDateTime } from "../../utils/formatting";

type Props = NativeStackScreenProps<MainStackParamList, "Chat">;

const POLL_INTERVAL_MS = 4000;

export function ChatScreen({ route, navigation }: Props) {
  const { conversationId, title } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    navigation.setOptions({ title });
  }, [navigation, title]);

  const refetch = useCallback(async () => {
    const response = await chatApi.listMessages(conversationId);
    setMessages(response.data);
  }, [conversationId]);

  useEffect(() => {
    refetch();
    const interval = setInterval(refetch, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refetch]);

  async function handleSend() {
    if (!draft.trim()) return;
    const text = draft.trim();
    setDraft("");
    await chatApi.sendMessage(conversationId, text);
    refetch();
  }

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <View style={styles.notice}>
        <MaterialIcons name="shield" size={16} color={theme.colors.secondary} />
        <Text style={styles.noticeText}>Conversa privada e protegida — nunca partilhe dados sensíveis com desconhecidos.</Text>
      </View>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const isMine = item.sender === user?.id;
          return (
            <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
              <Text style={[styles.bubbleText, isMine && { color: theme.colors.onPrimary }]}>{item.text}</Text>
              <Text style={[styles.bubbleTime, isMine && { color: theme.colors.onPrimaryContainer }]}>{formatDateTime(item.created_at)}</Text>
            </View>
          );
        }}
      />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder="Escrever mensagem ou detalhe seguro..."
            placeholderTextColor={theme.colors.outline}
            multiline
          />
          <Pressable style={styles.sendButton} onPress={handleSend}>
            <MaterialIcons name="send" size={20} color={theme.colors.onPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  notice: { flexDirection: "row", alignItems: "center", gap: theme.spacing["2xs"], padding: theme.spacing.sm, backgroundColor: theme.colors.surfaceContainerLow },
  noticeText: { flex: 1, fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  listContent: { padding: theme.spacing.md, gap: theme.spacing.xs },
  bubble: { maxWidth: "80%", borderRadius: theme.radius.md, padding: theme.spacing.sm },
  bubbleMine: { alignSelf: "flex-end", backgroundColor: theme.colors.primary },
  bubbleTheirs: { alignSelf: "flex-start", backgroundColor: theme.colors.surfaceContainerLow },
  bubbleText: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurface },
  bubbleTime: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant, marginTop: 2 },
  composer: { flexDirection: "row", gap: theme.spacing.xs, padding: theme.spacing.sm, alignItems: "flex-end" },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceContainerLow, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs, fontFamily: theme.fontFamily.regular, color: theme.colors.onSurface },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.colors.primary, alignItems: "center", justifyContent: "center" },
});
