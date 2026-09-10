import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";

interface PhotoUploaderProps {
  uri: string | null;
  onChange: (uri: string) => void;
  title?: string;
  subtitle?: string;
}

export function PhotoUploader({ uri, onChange, title, subtitle }: PhotoUploaderProps) {
  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true });
    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  }

  if (uri) {
    return (
      <Pressable style={styles.preview} onPress={pickImage}>
        <Image source={{ uri }} style={styles.previewImage} />
        <View style={styles.changeBadge}>
          <MaterialIcons name="edit" size={16} color={theme.colors.onPrimary} />
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.dropzone}>
      <View style={styles.iconCircle}>
        <MaterialIcons name="photo-camera" size={28} color={theme.colors.onPrimaryContainer} />
      </View>
      <Text style={styles.title}>{title ?? "Tirar ou carregar fotografia"}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.actionsRow}>
        <Pressable style={styles.actionButton} onPress={takePhoto}>
          <MaterialIcons name="photo-camera" size={18} color={theme.colors.primary} />
          <Text style={styles.actionText}>Câmara</Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={pickImage}>
          <MaterialIcons name="photo-library" size={18} color={theme.colors.primary} />
          <Text style={styles.actionText}>Galeria</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dropzone: {
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.labelLg.fontSize, color: theme.colors.onSurface },
  subtitle: {
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.typography.bodySm.fontSize,
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
  },
  actionsRow: { flexDirection: "row", gap: theme.spacing.sm, marginTop: theme.spacing.xs },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing["2xs"],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceContainerHighest,
  },
  actionText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.primary },
  preview: { borderRadius: theme.radius.lg, overflow: "hidden" },
  previewImage: { width: "100%", aspectRatio: 4 / 3 },
  changeBadge: {
    position: "absolute",
    right: theme.spacing.sm,
    bottom: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.full,
    padding: theme.spacing["2xs"],
  },
});
