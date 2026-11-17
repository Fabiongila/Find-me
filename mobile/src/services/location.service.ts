import * as Location from "expo-location";
import { Platform } from "react-native";

export interface DeviceCoordinates {
  latitude: number;
  longitude: number;
}

export const locationService = {
  async requestPermission(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === "granted";
  },

  async getCurrentPosition(): Promise<DeviceCoordinates> {
    const granted = await this.requestPermission();
    if (!granted) {
      throw new Error(
        Platform.OS === "web"
          ? "Permissão de localização negada. Permita a localização no browser ou escreva a latitude e longitude abaixo."
          : "Permissão de localização negada. Ative-a nas definições do telemóvel para usar esta opção."
      );
    }
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  },

  async reverseGeocode(coords: DeviceCoordinates) {
    const [result] = await Location.reverseGeocodeAsync(coords);
    return result ?? null;
  },
};
