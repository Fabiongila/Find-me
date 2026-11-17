import { Alert, Platform } from "react-native";

// react-native-web's Alert.alert is a no-op, so fall back to the browser dialog on web.
export function showAlert(title: string, message?: string, onDismiss?: () => void) {
  if (Platform.OS === "web") {
    window.alert(message ? `${title}\n\n${message}` : title);
    onDismiss?.();
    return;
  }
  Alert.alert(title, message, onDismiss ? [{ text: "OK", onPress: onDismiss }] : undefined);
}
