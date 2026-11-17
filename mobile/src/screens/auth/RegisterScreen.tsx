import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../../components/Button";
import { PasswordStrength } from "../../components/PasswordStrength";
import { useAuth } from "../../hooks/useAuth";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { theme } from "../../theme/theme";
import { showAlert } from "../../utils/alert";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [province, setProvince] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const isValid = fullName.trim().length > 0 && phone.trim().length > 0 && email.trim().length > 0 && password.length >= 8 && acceptedTerms;

  async function handleSubmit() {
    if (!isValid) return;
    setLoading(true);
    try {
      await register({
        email: email.trim(),
        password,
        first_name: fullName.trim(),
        phone_number: phone.trim(),
        province: province.trim() || undefined,
        municipality: municipality.trim() || undefined,
      });
    } catch {
      showAlert("Não foi possível criar a conta", "Verifique os dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color={theme.colors.primary} />
          </Pressable>
          <View style={styles.communityBadge}>
            <MaterialIcons name="volunteer-activism" size={14} color={theme.colors.tertiary} />
            <Text style={styles.communityBadgeText}>Comunidade Angola</Text>
          </View>
        </View>

        <Text style={styles.title}>Junte-se à Rede Solidária Find-Me</Text>
        <Text style={styles.subtitle}>
          Crie a sua conta para registar desaparecimentos, acolhimentos ou partilhar pistas confidenciais.
        </Text>

        <View style={styles.noticeCard}>
          <MaterialIcons name="verified-user" size={20} color={theme.colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.noticeTitle}>Privacidade Primeiro no MVP</Text>
            <Text style={styles.noticeBody}>
              Apenas recolhemos nome, contacto e palavra-passe. Nunca solicitamos BI, NIF ou documentos financeiros.
            </Text>
          </View>
        </View>

        <Field label="Nome Completo ou Nome Social" required helper="Como a comunidade e as famílias poderão identificá-lo com respeito.">
          <InputRow icon="person" value={fullName} onChangeText={setFullName} placeholder="ex: Manuel António Kipapa" />
        </Field>

        <Field label="Número de Telefone Angolano (+244)" required helper="Usado para contacto direto sobre os seus casos.">
          <InputRow icon="call" value={phone} onChangeText={setPhone} placeholder="923 000 000" keyboardType="phone-pad" />
        </Field>

        <Field label="Email" required helper="Necessário para aceder à sua conta.">
          <InputRow icon="mail" value={email} onChangeText={setEmail} placeholder="exemplo@gmail.com" autoCapitalize="none" keyboardType="email-address" />
        </Field>

        <Field label="Província de residência habitual" helper="Ajuda a priorizar alertas e buscas na sua vizinhança.">
          <InputRow icon="location-on" value={province} onChangeText={setProvince} placeholder="ex: Luanda" />
        </Field>
        <Field label="Município">
          <InputRow icon="location-on" value={municipality} onChangeText={setMunicipality} placeholder="ex: Viana" />
        </Field>

        <Field label="Criar Palavra-passe" required>
          <InputRow icon="lock" value={password} onChangeText={setPassword} placeholder="••••••••••••" secureTextEntry />
          <PasswordStrength value={password} />
          <Text style={styles.helper}>Combine letras, números e símbolos para manter os dados das famílias em total segurança.</Text>
        </Field>

        <Pressable style={styles.termsCard} onPress={() => setAcceptedTerms((v) => !v)}>
          <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
            {acceptedTerms ? <MaterialIcons name="check" size={16} color={theme.colors.onPrimary} /> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.termsTitle}>Compromisso Ético Comunitário</Text>
            <Text style={styles.termsBody}>
              Concordo em utilizar a plataforma exclusivamente para ajuda humanitária e proteção de pessoas perdidas.
            </Text>
          </View>
        </Pressable>

        <Button
          label="Criar Minha Conta Gratuita"
          onPress={handleSubmit}
          loading={loading}
          disabled={!isValid}
          icon={<MaterialIcons name="how-to-reg" size={18} color={theme.colors.onPrimary} />}
        />
        <View style={styles.signinRow}>
          <Text style={styles.signinText}>Já tem uma conta registada?</Text>
          <Pressable onPress={() => navigation.navigate("Login")}>
            <Text style={styles.signinLink}>Entrar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, required, helper, children }: { label: string; required?: boolean; helper?: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <View style={styles.fieldLabelRow}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {required ? <Text style={styles.requiredTag}>Obrigatório</Text> : <Text style={styles.optionalTag}>Opcional</Text>}
      </View>
      {children}
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

function InputRow(props: {
  icon: keyof typeof MaterialIcons.glyphMap;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences";
  keyboardType?: "default" | "email-address" | "phone-pad";
}) {
  return (
    <View style={styles.inputWrapper}>
      <MaterialIcons name={props.icon} size={20} color={theme.colors.onSurfaceVariant} style={styles.inputIcon} />
      <TextInput
        style={styles.input}
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor={theme.colors.outline}
        secureTextEntry={props.secureTextEntry}
        autoCapitalize={props.autoCapitalize ?? "sentences"}
        keyboardType={props.keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.sm },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.surfaceContainer, alignItems: "center", justifyContent: "center" },
  communityBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: theme.colors.tertiaryFixed, paddingHorizontal: theme.spacing.sm, paddingVertical: 4, borderRadius: theme.radius.full },
  communityBadgeText: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.tertiary },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface, marginTop: theme.spacing.xs },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
  noticeCard: { flexDirection: "row", gap: theme.spacing.sm, backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.lg, padding: theme.spacing.md, marginVertical: theme.spacing.xs },
  noticeTitle: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.primary },
  noticeBody: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  field: { gap: theme.spacing["2xs"] },
  fieldLabelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  fieldLabel: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelLg.fontSize, color: theme.colors.onSurface },
  requiredTag: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.primary },
  optionalTag: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.outline },
  helper: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  inputWrapper: { position: "relative", justifyContent: "center" },
  inputIcon: { position: "absolute", left: 14, zIndex: 1 },
  input: {
    height: 52,
    paddingLeft: 44,
    paddingRight: theme.spacing.md,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.md,
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.typography.bodyMd.fontSize,
    color: theme.colors.onSurface,
  },
  termsCard: { flexDirection: "row", gap: theme.spacing.sm, backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.lg, padding: theme.spacing.md },
  checkbox: { width: 24, height: 24, borderRadius: 6, backgroundColor: theme.colors.surfaceContainerLowest, alignItems: "center", justifyContent: "center" },
  checkboxChecked: { backgroundColor: theme.colors.primaryContainer },
  termsTitle: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  termsBody: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  signinRow: { flexDirection: "row", justifyContent: "center", gap: theme.spacing["2xs"], paddingVertical: theme.spacing.sm },
  signinText: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
  signinLink: { fontFamily: theme.fontFamily.bold, color: theme.colors.primary },
});
