import { MaterialIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";
import { formatDateTime } from "../../utils/formatting";

interface DateTimeFieldProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  maximumDate?: Date;
}

export function DateTimeField({ label, value, onChange, maximumDate }: DateTimeFieldProps) {
  const [showPicker, setShowPicker] = useState<"date" | "time" | null>(null);

  function handleChange(_event: unknown, selected?: Date) {
    const mode = showPicker;
    setShowPicker(null);
    if (!selected) return;

    if (mode === "date") {
      const next = new Date(value);
      next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      onChange(next);
      if (Platform.OS === "android") setShowPicker("time");
    } else {
      const next = new Date(value);
      next.setHours(selected.getHours(), selected.getMinutes());
      onChange(next);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.trigger} onPress={() => setShowPicker("date")}>
        <MaterialIcons name="event" size={20} color={theme.colors.primary} />
        <Text style={styles.value}>{formatDateTime(value.toISOString())}</Text>
      </Pressable>
      {showPicker && (
        <DateTimePicker
          value={value}
          mode={showPicker}
          maximumDate={maximumDate}
          onChange={handleChange}
          {...(Platform.OS === "ios" ? { display: "spinner" } : {})}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: theme.spacing["2xs"] },
  label: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.onSurface },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    minHeight: 52,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceContainerLow,
    paddingHorizontal: theme.spacing.md,
  },
  value: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurface },
});
