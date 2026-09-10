import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ReportReason, reportsApi } from "../../api/reports.api";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { PersonImage } from "../../components/PersonImage";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = NativeStackScreenProps<MainStackParamList, "Report">;

const REASONS: { value: ReportReason; title: string; description: string; severe?: boolean }[] = [
  {
    value: "fake_or_hoax",
    title: "Informação Falsa / Trote de Mau Gosto",
    description: "Caso inventado, brincadeira irresponsável ou sem qualquer veracidade confirmada.",
  },
  {
    value: "fraud_or_extortion",
    title: "Tentativa de Fraude ou Extorsão",
    description: "Cobrança ilícita de recompensa, burla financeira ou exigência de resgates ilegais.",
    severe: true,
  },
  {
    value: "minor_privacy_violation",
    title: "Violação de Privacidade de Menor",
    description: "Exposição de contactos pessoais da criança, farda escolar, morada residencial ou dados sensíveis.",
  },
  {
    value: "already_resolved",
    title: "Caso já Resolvido ou Antigo",
    description: "A pessoa procurada já se encontra em segurança com a família ou responsável legal.",
  },
  {
    value: "offensive_photo",
    title: "Fotografia Inapropriada ou Ofensiva",
    description: "Imagem desrespeitosa, manipulada, sem identificação facial digna ou de teor impróprio.",
  },
  {
    value: "other",
    title: "Outro Motivo Ético",
    description: "Qualquer conduta prejudicial não listada acima que careça de auditoria urgente.",
  },
];

export function ReportScreen({ route, navigation }: Props) {
  const { targetType, targetId, caseLabel, caseMeta, casePhoto } = route.params;
  const [reason, setReason] = useState<ReportReason>("fake_or_hoax");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await reportsApi.create(targetType, targetId, reason, details.trim());
      setShowSuccess(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Denunciar Ocorrência</Text>
        <Text style={styles.subtitle}>Proteja a integridade das buscas e a segurança das famílias em Angola.</Text>

        <View style={styles.targetCard}>
          <PersonImage uri={casePhoto} style={styles.targetImage} />
          <View style={{ flex: 1 }}>
            <Text style={styles.targetName}>{caseLabel}</Text>
            <Text style={styles.targetMeta}>{caseMeta}</Text>
          </View>
        </View>

        <View style={styles.confidentialityBanner}>
          <MaterialIcons name="lock" size={18} color={theme.colors.secondary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.confidentialityTitle}>Garantia de Confidencialidade</Text>
            <Text style={styles.confidentialityBody}>
              A sua denúncia é confidencial e será analisada de imediato pela equipa de administração do Find-Me.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Motivo da Denúncia</Text>
          <Text style={styles.requiredTag}>Obrigatório</Text>
        </View>
        <View style={{ gap: theme.spacing.xs }}>
          {REASONS.map((item) => {
            const selected = reason === item.value;
            return (
              <Pressable key={item.value} style={styles.reasonCard} onPress={() => setReason(item.value)}>
                <View style={[styles.radioIndicator, selected && styles.radioIndicatorSelected]}>
                  {selected ? <MaterialIcons name="check" size={14} color={theme.colors.onPrimary} /> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.reasonTitleRow}>
                    <Text style={styles.reasonTitle}>{item.title}</Text>
                    {item.severe ? <Text style={styles.severeTag}>Grave</Text> : null}
                  </View>
                  <Text style={styles.reasonDescription}>{item.description}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.detailsHeaderRow}>
          <Text style={styles.fieldLabel}>Detalhes da Denúncia</Text>
          <Text style={styles.charCount}>{details.length}/400</Text>
        </View>
        <TextInput
          style={styles.textarea}
          value={details}
          onChangeText={(text) => setDetails(text.slice(0, 400))}
          multiline
          placeholder="Explique brevemente o motivo pelo qual este conteúdo deve ser revisto ou bloqueado..."
          placeholderTextColor={theme.colors.outlineVariant}
        />

        <View style={styles.warningBanner}>
          <MaterialIcons name="report" size={22} color={theme.colors.error} />
          <View style={{ flex: 1 }}>
            <Text style={styles.warningTitle}>Aviso Comunitário de Responsabilidade</Text>
            <Text style={styles.warningBody}>
              Avisos falsos repetidos comprometem o socorro de famílias reais. Denuncie com responsabilidade.
            </Text>
          </View>
        </View>

        <Button
          label="Enviar Denúncia para Administração"
          onPress={handleSubmit}
          loading={submitting}
          variant="urgent"
          icon={<MaterialIcons name="send-and-archive" size={18} color={theme.colors.onTertiary} />}
        />
        <Button label="Cancelar e Voltar" variant="ghost" onPress={() => navigation.goBack()} />
      </ScrollView>

      <Modal visible={showSuccess} onClose={() => navigation.goBack()}>
        <View style={styles.successContent}>
          <View style={styles.successIcon}>
            <MaterialIcons name="verified" size={32} color={theme.colors.onSecondaryContainer} />
          </View>
          <Text style={styles.successTitle}>Denúncia Registada</Text>
          <Text style={styles.successBody}>
            O caso foi sinalizado. A nossa moderação humana está a auditar a informação com a máxima urgência.
          </Text>
          <Button label="Concluir" onPress={() => navigation.goBack()} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.sm },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, marginBottom: theme.spacing.xs },
  targetCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
  },
  targetImage: { width: 56, height: 56, borderRadius: theme.radius.md, aspectRatio: undefined },
  targetName: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  targetMeta: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  confidentialityBanner: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.secondaryFixed,
    opacity: 0.95,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
  },
  confidentialityTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.secondary },
  confidentialityBody: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: theme.spacing.xs },
  sectionTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface },
  requiredTag: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.primary },
  reasonCard: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
  },
  radioIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  radioIndicatorSelected: { backgroundColor: theme.colors.primary },
  reasonTitleRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing["2xs"] },
  reasonTitle: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface, flexShrink: 1 },
  severeTag: {
    fontFamily: theme.fontFamily.semiBold,
    fontSize: theme.typography.labelSm.fontSize,
    color: theme.colors.onErrorContainer,
    backgroundColor: theme.colors.errorContainer,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  reasonDescription: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  detailsHeaderRow: { flexDirection: "row", justifyContent: "space-between", marginTop: theme.spacing.xs },
  fieldLabel: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  charCount: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.outline },
  textarea: {
    minHeight: 100,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
    fontFamily: theme.fontFamily.regular,
    color: theme.colors.onSurface,
    textAlignVertical: "top",
  },
  warningBanner: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.errorContainer,
    opacity: 0.9,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
  },
  warningTitle: { fontFamily: theme.fontFamily.bold, color: theme.colors.onErrorContainer },
  warningBody: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onErrorContainer },
  successContent: { alignItems: "center", gap: theme.spacing.sm, paddingVertical: theme.spacing.md },
  successIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.secondaryContainer, alignItems: "center", justifyContent: "center" },
  successTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface },
  successBody: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, textAlign: "center" },
});
