import * as Location from "expo-location";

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
      throw new Error("Permissão de localização negada.");
    }
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  },

  async reverseGeocode(coords: DeviceCoordinates) {
    const [result] = await Location.reverseGeocodeAsync(coords);
    return result ?? null;
  },
};
