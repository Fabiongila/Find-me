import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AdminStats, moderationApi } from "../../api/moderation.api";
import { REASON_LABELS } from "../../api/reports.api";
import { EmptyState } from "../../components/EmptyState";
import { Loading } from "../../components/Loading";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { Report } from "../../types/report.types";
import { User } from "../../types/user.types";
import { showAlert } from "../../utils/alert";
import { timeAgo } from "../../utils/formatting";

type Props = NativeStackScreenProps<MainStackParamList, "AdminPanel">;

type TabKey = "denuncias" | "ocorrencias" | "sinalizados";

const MISSING_STATUS_LABELS: Record<string, string> = {
  active: "ACTIVE",
  located: "LOCATED",
  closed: "CLOSED",
  rejected: "REJECTED",
};
const FOUND_STATUS_LABELS: Record<string, string> = {
  found_active: "FOUND_ACTIVE",
  identified: "IDENTIFIED",
  reunited: "REUNITED",
  closed: "CLOSED",
  rejected: "REJECTED",
};

export function AdminScreen({}: Props) {
  const [tab, setTab] = useState<TabKey>("denuncias");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    const [statsResponse, reportsList, blockedResponse] = await Promise.all([
      moderationApi.stats(),
      moderationApi.pendingReports(),
      moderationApi.blockedUsers(),
    ]);
    setStats(statsResponse.data);
    setReports(reportsList);
    setBlockedUsers(blockedResponse.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleResolve(report: Report, action: "dismiss" | "reject_case" | "block_user") {
    try {
      await moderationApi.resolveReport(report.id, action);
      loadAll();
    } catch {
      showAlert("Não foi possível concluir a ação");
    }
  }

  async function handleUnblock(user: User) {
    await moderationApi.unblockUser(user.id);
    loadAll();
  }

  if (loading || !stats) return <Loading />;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Segurança & Moderação</Text>
        <Text style={styles.subtitle}>Painel MVP • Gestor Comunitário</Text>

        <View style={styles.metricsRow}>
          <MetricCard label="DENÚNCIAS" value={stats.reports_pending} sublabel="Requer ação" tone="error" />
          <MetricCard
            label="ATIVAS"
            value={(stats.missing_by_status.active ?? 0) + (stats.found_by_status.found_active ?? 0)}
            sublabel="ACTIVE / FOUND"
            tone="neutral"
          />
          <MetricCard label="RESOLVIDOS" value={stats.resolved_this_month} sublabel="Este mês" tone="success" />
        </View>

        <View style={styles.tabsRow}>
          <TabButton label={`Denúncias (${reports.length})`} active={tab === "denuncias"} onPress={() => setTab("denuncias")} />
          <TabButton label="Ocorrências" active={tab === "ocorrencias"} onPress={() => setTab("ocorrencias")} />
          <TabButton label="Sinalizados" active={tab === "sinalizados"} onPress={() => setTab("sinalizados")} />
        </View>

        {tab === "denuncias" ? (
          <View style={{ gap: theme.spacing.sm }}>
            {reports.length === 0 ? (
              <EmptyState icon="task-alt" title="Sem denúncias pendentes" description="A fila de triagem está limpa." />
            ) : (
              reports.map((report) => (
                <View key={report.id} style={styles.reportCard}>
                  <View style={styles.reportHeaderRow}>
                    <View style={styles.reasonBadge}>
                      <MaterialIcons name="warning" size={14} color={theme.colors.onErrorContainer} />
                      <Text style={styles.reasonBadgeText}>{REASON_LABELS[report.reason]}</Text>
                    </View>
                    <Text style={styles.reportTime}>{timeAgo(report.created_at)}</Text>
                  </View>
                  <Text style={styles.reportTarget}>{report.target_repr}</Text>
                  <Text style={styles.reportMeta}>
                    Denunciado por {report.reporter_email} • Tipo: {report.target_type}
                  </Text>
                  {report.description ? (
                    <View style={styles.reportDescriptionBox}>
                      <Text style={styles.reportDescription}>"{report.description}"</Text>
                    </View>
                  ) : null}
                  <View style={styles.actionsGrid}>
                    <Pressable style={styles.blockButton} onPress={() => handleResolve(report, "block_user")}>
                      <MaterialIcons name="person-off" size={18} color={theme.colors.onError} />
                      <Text style={styles.blockButtonText}>Bloquear Conta</Text>
                    </Pressable>
                    <Pressable style={styles.rejectButton} onPress={() => handleResolve(report, "reject_case")}>
                      <MaterialIcons name="cancel" size={18} color={theme.colors.tertiary} />
                      <Text style={styles.rejectButtonText}>Status: REJECTED</Text>
                    </Pressable>
                  </View>
                  <Pressable style={styles.archiveButton} onPress={() => handleResolve(report, "dismiss")}>
                    <Text style={styles.archiveButtonText}>Arquivar Denúncia como Improcedente</Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        ) : null}

        {tab === "ocorrencias" ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Controlo de Estados do Ecossistema</Text>
            <Text style={styles.cardSubtitle}>Badges oficiais Find-Me para os fluxos de busca comunitária.</Text>
            <Text style={styles.groupLabel}>Desaparecidos</Text>
            <View style={styles.badgesRow}>
              {Object.entries(stats.missing_by_status).map(([status, count]) => (
                <StatusPill key={status} label={`${MISSING_STATUS_LABELS[status] ?? status} (${count})`} />
              ))}
            </View>
            <Text style={styles.groupLabel}>Encontrados</Text>
            <View style={styles.badgesRow}>
              {Object.entries(stats.found_by_status).map(([status, count]) => (
                <StatusPill key={status} label={`${FOUND_STATUS_LABELS[status] ?? status} (${count})`} />
              ))}
            </View>
          </View>
        ) : null}

        {tab === "sinalizados" ? (
          <View style={{ gap: theme.spacing.sm }}>
            {blockedUsers.length === 0 ? (
              <EmptyState icon="how-to-reg" title="Nenhuma conta bloqueada" />
            ) : (
              blockedUsers.map((blockedUser) => (
                <View key={blockedUser.id} style={styles.blockedRow}>
                  <View style={styles.blockedIcon}>
                    <MaterialIcons name="block" size={20} color={theme.colors.onErrorContainer} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.blockedName}>{blockedUser.email}</Text>
                    <Text style={styles.blockedReason}>{blockedUser.blocked_reason || "Sem motivo registado"}</Text>
                  </View>
                  <Pressable style={styles.unblockButton} onPress={() => handleUnblock(blockedUser)}>
                    <Text style={styles.unblockButtonText}>Desbloquear</Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ label, value, sublabel, tone }: { label: string; value: number; sublabel: string; tone: "error" | "neutral" | "success" }) {
  const backgrounds = { error: theme.colors.errorContainer, neutral: theme.colors.surfaceContainerHigh, success: theme.colors.secondaryContainer };
  const textColors = { error: theme.colors.onErrorContainer, neutral: theme.colors.primary, success: theme.colors.onSecondaryContainer };
  return (
    <View style={[styles.metricCard, { backgroundColor: backgrounds[tone] }]}>
      <Text style={[styles.metricLabel, { color: textColors[tone] }]}>{label}</Text>
      <Text style={[styles.metricValue, { color: textColors[tone] }]}>{value}</Text>
      <Text style={[styles.metricSublabel, { color: textColors[tone] }]}>{sublabel}</Text>
    </View>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.tabButton, active && styles.tabButtonActive]} onPress={onPress}>
      <Text style={[styles.tabButtonText, active && styles.tabButtonTextActive]}>{label}</Text>
    </Pressable>
  );
}

function StatusPill({ label }: { label: string }) {
  return (
    <View style={styles.statusPill}>
      <Text style={styles.statusPillText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.sm },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  metricsRow: { flexDirection: "row", gap: theme.spacing.xs, marginTop: theme.spacing.xs },
  metricCard: { flex: 1, borderRadius: theme.radius.lg, padding: theme.spacing.sm, gap: 2 },
  metricLabel: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.labelSm.fontSize },
  metricValue: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize },
  metricSublabel: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize },
  tabsRow: { flexDirection: "row", backgroundColor: theme.colors.surfaceContainerHigh, borderRadius: theme.radius.full, padding: 4, gap: 4, marginTop: theme.spacing.sm },
  tabButton: { flex: 1, paddingVertical: theme.spacing["2xs"], borderRadius: theme.radius.full, alignItems: "center" },
  tabButtonActive: { backgroundColor: theme.colors.primary },
  tabButtonText: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.onSurfaceVariant },
  tabButtonTextActive: { color: theme.colors.onPrimary },
  reportCard: { backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.xl, padding: theme.spacing.md, gap: theme.spacing.xs },
  reportHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  reasonBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: theme.colors.errorContainer, paddingHorizontal: theme.spacing.sm, paddingVertical: 4, borderRadius: theme.radius.full },
  reasonBadgeText: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onErrorContainer },
  reportTime: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  reportTarget: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface },
  reportMeta: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  reportDescriptionBox: { backgroundColor: theme.colors.surfaceContainer, borderRadius: theme.radius.md, padding: theme.spacing.sm },
  reportDescription: { fontFamily: theme.fontFamily.regular, fontStyle: "italic", color: theme.colors.onSurface },
  actionsGrid: { flexDirection: "row", gap: theme.spacing.xs },
  blockButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: theme.colors.error, borderRadius: theme.radius.full, paddingVertical: theme.spacing.xs },
  blockButtonText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onError },
  rejectButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: theme.colors.surfaceContainerHigh, borderRadius: theme.radius.full, paddingVertical: theme.spacing.xs },
  rejectButtonText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.tertiary },
  archiveButton: { alignItems: "center", paddingVertical: theme.spacing["2xs"] },
  archiveButtonText: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  card: { backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.xl, padding: theme.spacing.md, gap: theme.spacing.xs },
  cardTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface },
  cardSubtitle: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  groupLabel: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.xs },
  badgesRow: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing["2xs"] },
  statusPill: { backgroundColor: theme.colors.surfaceContainer, paddingHorizontal: theme.spacing.sm, paddingVertical: 6, borderRadius: theme.radius.full },
  statusPillText: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurface },
  blockedRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.lg, padding: theme.spacing.sm },
  blockedIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.errorContainer, alignItems: "center", justifyContent: "center" },
  blockedName: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  blockedReason: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  unblockButton: { paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing["2xs"], borderRadius: theme.radius.full, backgroundColor: theme.colors.surfaceContainerHigh },
  unblockButtonText: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurface },
});
