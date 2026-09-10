import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../../components/Button";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { theme } from "../../theme/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export function ForgotPasswordScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <MaterialIcons name="support-agent" size={40} color={theme.colors.primary} />
        <Text style={styles.title}>Precisa de recuperar o acesso?</Text>
        <Text style={styles.subtitle}>
          Por agora, a recuperação de palavra-passe é feita através da linha de apoio Find-Me. A nossa equipa confirma
          a sua identidade e ajuda-o(a) a repor o acesso em segurança.
        </Text>
        <Button label="Ligar para a Linha de Apoio" onPress={() => Linking.openURL("tel:111")} />
        <Button label="Voltar ao início de sessão" variant="ghost" onPress={() => navigation.navigate("Login")} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { flex: 1, padding: theme.spacing.lg, gap: theme.spacing.md, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineMd.fontSize, color: theme.colors.onSurface, textAlign: "center" },
  subtitle: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodyMd.fontSize, color: theme.colors.onSurfaceVariant, textAlign: "center" },
});
