import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { foundApi } from "../../api/found.api";
import { missingApi } from "../../api/missing.api";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = NativeStackScreenProps<MainStackParamList, "Celebration">;

export function CelebrationScreen({ route, navigation }: Props) {
  const { caseType, caseId } = route.params;
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleConfirm() {
    setSubmitting(true);
    try {
      if (caseType === "missing") {
        await missingApi.markLocated(caseId);
        await missingApi.markClosed(caseId, message.trim());
      } else {
        await foundApi.markReunited(caseId, message.trim());
      }
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleShareAndFinish() {
    if (message.trim()) {
      await Share.share({ message });
    }
    navigation.navigate(caseType === "missing" ? "MissingDetails" : "FoundDetails", { id: caseId } as never);
  }

  if (done) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <MaterialIcons name="celebration" size={56} color={theme.colors.secondary} />
          <Text style={styles.title}>Que alegria! 🎉</Text>
          <Text style={styles.subtitle}>
            Obrigado por avisar a comunidade. Cada reencontro é uma vitória de todos nós.
          </Text>
          <Button label="Partilhar e concluir" onPress={handleShareAndFinish} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <MaterialIcons name="volunteer-activism" size={48} color={theme.colors.secondary} />
        <Text style={styles.title}>Confirmar Reencontro</Text>
        <Text style={styles.subtitle}>
          Deixe uma mensagem de agradecimento à comunidade que ajudou a tornar isto possível.
        </Text>
        <Input
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="Ex: Não temos palavras para agradecer o carinho de cada morador que partilhou..."
        />
        <Button label="Confirmar" onPress={handleConfirm} loading={submitting} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { flex: 1, padding: theme.spacing.lg, gap: theme.spacing.md, justifyContent: "center", alignItems: "center" },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface, textAlign: "center" },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, textAlign: "center" },
});
