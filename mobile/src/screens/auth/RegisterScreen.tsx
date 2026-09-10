import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { useAuth } from "../../hooks/useAuth";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { theme } from "../../theme/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await register({ email, password, first_name: firstName });
    } catch {
      Alert.alert("Não foi possível criar a conta", "Verifique os dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Criar conta</Text>
        <Text style={styles.subtitle}>
          Junte-se à comunidade Find-Me para registar, procurar e acompanhar casos com dignidade e segurança.
        </Text>

        <View style={styles.form}>
          <Input label="Nome" value={firstName} onChangeText={setFirstName} placeholder="Como quer ser chamado" />
          <Input label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <Input label="Palavra-passe" secureTextEntry value={password} onChangeText={setPassword} helperText="Mínimo 8 caracteres." />
        </View>

        <Button label="Criar conta" onPress={handleSubmit} loading={loading} disabled={!email || !password} />
        <Button label="Já tenho conta" variant="ghost" onPress={() => navigation.navigate("Login")} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.lg, gap: theme.spacing.md },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodyMd.fontSize, color: theme.colors.onSurfaceVariant },
  form: { gap: theme.spacing.sm, marginTop: theme.spacing.sm },
});
