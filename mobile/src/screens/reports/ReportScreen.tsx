import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ReportReason, reportsApi } from "../../api/reports.api";
import { Button } from "../../components/Button";
import { ChoiceChips } from "../../components/ChoiceChips";
import { Input } from "../../components/Input";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = NativeStackScreenProps<MainStackParamList, "Report">;

const REASON_OPTIONS: { value: ReportReason; label: string }[] = [
  { value: "fake_or_fraud", label: "Falso ou fraudulento" },
  { value: "duplicate", label: "Duplicado" },
  { value: "inappropriate", label: "Conteúdo inadequado" },
  { value: "spam", label: "Spam ou abuso" },
  { value: "other", label: "Outro" },
];

export function ReportScreen({ route, navigation }: Props) {
  const { targetType, targetId } = route.params;
  const [reason, setReason] = useState<ReportReason>("fake_or_fraud");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await reportsApi.create(targetType, targetId, reason, description.trim());
      Alert.alert("Denúncia enviada", "A nossa equipa vai analisar o conteúdo.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert("Não foi possível enviar a denúncia");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Denunciar conteúdo</Text>
        <Text style={styles.fieldLabel}>Motivo</Text>
        <ChoiceChips options={REASON_OPTIONS} value={reason} onChange={setReason} />
        <Input label="Detalhes (opcional)" value={description} onChangeText={setDescription} multiline />
        <Button label="Enviar denúncia" onPress={handleSubmit} loading={submitting} variant="urgent" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.lg, gap: theme.spacing.sm },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  fieldLabel: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
});
