import React from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, Region } from "react-native-maps";

import { theme } from "../../theme/theme";

export interface MapPin {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  pinColor?: string;
  onPress?: () => void;
}

interface MapProps {
  pins: MapPin[];
  initialRegion?: Region;
}

const DEFAULT_REGION: Region = { latitude: -11.2027, longitude: 17.8739, latitudeDelta: 8, longitudeDelta: 8 };

export function Map({ pins, initialRegion }: MapProps) {
  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={initialRegion ?? DEFAULT_REGION}>
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
            title={pin.title}
            pinColor={pin.pinColor ?? theme.colors.primary}
            onPress={pin.onPress}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});
