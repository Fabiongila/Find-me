import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { MapView, Marker, Region } from "../NativeMap";

import { useLocation } from "../../hooks/useLocation";
import { locationService } from "../../services/location.service";
import { theme } from "../../theme/theme";
import { LocationValue } from "../../types/location.types";
import { Input } from "../Input";

interface LocationPickerProps {
  value: LocationValue;
  onChange: (value: LocationValue) => void;
}

const LUANDA_REGION: Region = { latitude: -8.839, longitude: 13.2894, latitudeDelta: 0.5, longitudeDelta: 0.5 };

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const { loading, error, useCurrentPosition } = useLocation();
  const [latitudeText, setLatitudeText] = useState(value.latitude?.toString() ?? "");
  const [longitudeText, setLongitudeText] = useState(value.longitude?.toString() ?? "");
  const [region, setRegion] = useState<Region>(
    value.latitude && value.longitude
      ? { latitude: value.latitude, longitude: value.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }
      : LUANDA_REGION
  );

  async function handleUseCurrentLocation() {
    const coords = await useCurrentPosition();
    if (!coords) return;
    setRegion({ ...coords, latitudeDelta: 0.02, longitudeDelta: 0.02 });
    setLatitudeText(coords.latitude.toString());
    setLongitudeText(coords.longitude.toString());
    const place = await locationService.reverseGeocode(coords);
    onChange({
      ...value,
      latitude: coords.latitude,
      longitude: coords.longitude,
      address: place?.street ?? value.address,
      province: place?.region ?? value.province,
      municipality: place?.city ?? place?.subregion ?? value.municipality,
      neighborhood: place?.district ?? value.neighborhood,
    });
  }

  function handleMarkerDragEnd(latitude: number, longitude: number) {
    onChange({ ...value, latitude, longitude });
  }

  // The web build has no interactive map, so coordinates can be typed in manually.
  function handleCoordinateText(field: "latitude" | "longitude", text: string) {
    (field === "latitude" ? setLatitudeText : setLongitudeText)(text);
    const parsed = Number(text.replace(",", "."));
    onChange({ ...value, [field]: text.trim() && Number.isFinite(parsed) ? parsed : null });
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.deviceButton} onPress={handleUseCurrentLocation} disabled={loading}>
        <MaterialIcons name="my-location" size={20} color={theme.colors.primary} />
        <Text style={styles.deviceButtonText}>
          {loading ? "A obter localização..." : "Usar localização atual do dispositivo"}
        </Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          onPress={(event) => handleMarkerDragEnd(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude)}
        >
          {value.latitude && value.longitude ? (
            <Marker
              coordinate={{ latitude: value.latitude, longitude: value.longitude }}
              draggable
              onDragEnd={(event) =>
                handleMarkerDragEnd(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude)
              }
            />
          ) : null}
        </MapView>
      </View>
      {Platform.OS === "web" ? (
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Input
              label="Latitude"
              value={latitudeText}
              onChangeText={(text) => handleCoordinateText("latitude", text)}
              placeholder="-8.8390"
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Longitude"
              value={longitudeText}
              onChangeText={(text) => handleCoordinateText("longitude", text)}
              placeholder="13.2894"
              keyboardType="numeric"
            />
          </View>
        </View>
      ) : (
        <Text style={styles.hint}>Toque no mapa ou arraste o marcador para ajustar o ponto exato.</Text>
      )}

      <Input
        label="Endereço de referência"
        value={value.address}
        onChangeText={(address) => onChange({ ...value, address })}
        placeholder="Ex: Estrada de Catete, km 14"
      />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Input
            label="Província"
            value={value.province}
            onChangeText={(province) => onChange({ ...value, province })}
            placeholder="Luanda"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Input
            label="Município"
            value={value.municipality}
            onChangeText={(municipality) => onChange({ ...value, municipality })}
            placeholder="Viana"
          />
        </View>
      </View>
      <Input
        label="Bairro / Comuna"
        value={value.neighborhood}
        onChangeText={(neighborhood) => onChange({ ...value, neighborhood })}
        placeholder="Capalanga"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: theme.spacing.sm },
  deviceButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.sm,
  },
  deviceButtonText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.primary },
  mapContainer: { height: 220, borderRadius: theme.radius.md, overflow: "hidden" },
  map: { flex: 1 },
  error: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.error },
  hint: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  row: { flexDirection: "row", gap: theme.spacing.sm },
});
