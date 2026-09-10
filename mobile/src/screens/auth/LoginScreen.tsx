import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { useAuth } from "../../hooks/useAuth";
import { theme } from "../../theme/theme";
import { AuthStackParamList } from "../../navigation/AuthNavigator";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email || !password) return;
    setLoading(true);
    try {
      await login(email, password);
    } catch {
      Alert.alert("Não foi possível iniciar sessão", "Verifique o email e a palavra-passe.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>Find-Me</Text>
        <Text style={styles.title}>Aceda à sua conta</Text>
        <Text style={styles.subtitle}>
          A sua conta ajuda a comunidade a saber que as pistas e casos são reais e podem ser respondidos com confiança.
        </Text>

        <View style={styles.form}>
          <Input label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <Input label="Palavra-passe" secureTextEntry value={password} onChangeText={setPassword} />
        </View>

        <Button label="Entrar" onPress={handleSubmit} loading={loading} disabled={!email || !password} />

        <Button
          label="Esqueci-me da palavra-passe"
          variant="ghost"
          onPress={() => navigation.navigate("ForgotPassword")}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Ainda não tem conta?</Text>
          <Button label="Criar conta" variant="secondary" onPress={() => navigation.navigate("Register")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.lg, gap: theme.spacing.md },
  brand: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.primary },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodyMd.fontSize, color: theme.colors.onSurfaceVariant },
  form: { gap: theme.spacing.sm, marginTop: theme.spacing.sm },
  footer: { marginTop: theme.spacing.lg, gap: theme.spacing.xs, alignItems: "center" },
  footerText: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
});
