import React from "react";
import { Image, ImageStyle, StyleSheet, View, ViewStyle } from "react-native";

import { theme } from "../../theme/theme";

interface PersonImageProps {
  uri: string | null;
  style?: ImageStyle;
}

export function PersonImage({ uri, style }: PersonImageProps) {
  if (!uri) {
    return <View style={[styles.placeholder, style as ViewStyle]} />;
  }
  return <Image source={{ uri }} style={[styles.image, style]} resizeMode="cover" />;
}

const styles = StyleSheet.create({
  image: { width: "100%", aspectRatio: 4 / 3, backgroundColor: theme.colors.surfaceContainer },
  placeholder: { width: "100%", aspectRatio: 4 / 3, backgroundColor: theme.colors.surfaceContainer },
});
