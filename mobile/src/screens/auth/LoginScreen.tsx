import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { ImageBackground, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../../components/Button";
import { useAuth } from "../../hooks/useAuth";
import { theme } from "../../theme/theme";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { showAlert } from "../../utils/alert";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email || !password) return;
    setLoading(true);
    try {
      await login(email, password);
    } catch {
      showAlert("Não foi possível iniciar sessão", "Verifique o email e a palavra-passe.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <ImageBackground
          source={require("../../../assets/angola-cover.png")}
          style={styles.banner}
          imageStyle={styles.bannerImage}
          resizeMode="cover"
        >
          <View style={styles.bannerBadge}>
            <MaterialIcons name="verified-user" size={16} color={theme.colors.secondary} />
            <Text style={styles.bannerBadgeText}>Plataforma Comunitária Segura de Angola</Text>
          </View>
        </ImageBackground>

        <View style={styles.headingRow}>
          <MaterialIcons name="favorite" size={18} color={theme.colors.primary} />
          <Text style={styles.eyebrow}>Solidariedade & Reencontro</Text>
        </View>
        <Text style={styles.title}>Bem-vindo de volta ao Find-Me Angola</Text>
        <Text style={styles.subtitle}>Juntos reencontramos quem amamos com dignidade, respeito e esperança comunitária.</Text>

        <View style={styles.formCard}>
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Email</Text>
            </View>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="mail" size={20} color={theme.colors.onSurfaceVariant} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="exemplo@gmail.com"
                placeholderTextColor={theme.colors.outline}
              />
            </View>
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Palavra-passe</Text>
              <Pressable onPress={() => navigation.navigate("ForgotPassword")}>
                <Text style={styles.linkSmall}>Esqueceu a palavra-passe?</Text>
              </Pressable>
            </View>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="lock" size={20} color={theme.colors.onSurfaceVariant} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { paddingRight: 44 }]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Introduza a sua palavra-passe"
                placeholderTextColor={theme.colors.outline}
              />
              <Pressable style={styles.eyeButton} onPress={() => setShowPassword((v) => !v)}>
                <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={20} color={theme.colors.onSurfaceVariant} />
              </Pressable>
            </View>
          </View>

          <Button
            label="Entrar na Conta Solidária"
            onPress={handleSubmit}
            loading={loading}
            disabled={!email || !password}
            icon={<MaterialIcons name="login" size={18} color={theme.colors.onPrimary} />}
          />

          <View style={styles.privacyBanner}>
            <MaterialIcons name="privacy-tip" size={18} color={theme.colors.tertiary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.privacyTitle}>Privacidade e Proteção Solidária</Text>
              <Text style={styles.privacyBody}>
                Sem recolha desnecessária de dados. Não pedimos número de BI, NIF nem dados bancários para aceder à rede.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.signupRow}>
          <Text style={styles.signupText}>Ainda não tem conta solidária?</Text>
          <Pressable onPress={() => navigation.navigate("Register")}>
            <Text style={styles.signupLink}>Criar conta solidária gratuita →</Text>
          </Pressable>
        </View>

        <Pressable style={styles.helpline} onPress={() => Linking.openURL("tel:111")}>
          <MaterialIcons name="call" size={16} color={theme.colors.secondary} />
          <Text style={styles.helplineText}>
            Linha de Apoio às Famílias: <Text style={{ fontFamily: theme.fontFamily.bold, color: theme.colors.onSurface }}>111 (Gratuito)</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.xs },
  banner: {
    height: 180,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceContainer,
    marginBottom: theme.spacing.md,
    justifyContent: "flex-end",
    padding: theme.spacing.sm,
    overflow: "hidden",
  },
  bannerImage: { borderRadius: theme.radius.lg },
  bannerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing["2xs"],
    backgroundColor: theme.colors.surfaceContainerLowest,
    alignSelf: "flex-start",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  bannerBadgeText: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurface },
  headingRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing["2xs"] },
  eyebrow: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.primary, textTransform: "uppercase" },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface, marginTop: theme.spacing["2xs"] },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, marginBottom: theme.spacing.sm },
  formCard: { backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.xl, padding: theme.spacing.lg, gap: theme.spacing.md },
  field: { gap: theme.spacing["2xs"] },
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelLg.fontSize, color: theme.colors.onSurface },
  linkSmall: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.primary },
  inputWrapper: { position: "relative", justifyContent: "center" },
  inputIcon: { position: "absolute", left: 14, zIndex: 1 },
  input: {
    height: 52,
    paddingLeft: 44,
    paddingRight: theme.spacing.md,
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.radius.md,
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.typography.bodyMd.fontSize,
    color: theme.colors.onSurface,
  },
  eyeButton: { position: "absolute", right: 10, padding: 6 },
  privacyBanner: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.tertiaryFixed,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
  },
  privacyTitle: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.tertiary },
  privacyBody: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  signupRow: { alignItems: "center", gap: theme.spacing["2xs"], marginTop: theme.spacing.lg },
  signupText: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
  signupLink: { fontFamily: theme.fontFamily.bold, color: theme.colors.primary },
  helpline: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: theme.spacing["2xs"], marginTop: theme.spacing.md },
  helplineText: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
});
