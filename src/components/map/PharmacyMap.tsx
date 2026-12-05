import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import MapView, { Marker, type MapPressEvent } from 'react-native-maps';

import type { GeoPoint } from '../../data/pharmacies';
import { colors } from '../../theme';

export type MapMarker = {
  id: string;
  coordinate: GeoPoint;
  title: string;
  description?: string;
  pinColor?: string;
};

export type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export const tunisRegion: Region = {
  latitude: 36.8065,
  longitude: 10.1815,
  latitudeDelta: 0.09,
  longitudeDelta: 0.09,
};

export function regionAround(point: GeoPoint, delta = 0.02): Region {
  return {
    latitude: point.latitude,
    longitude: point.longitude,
    latitudeDelta: delta,
    longitudeDelta: delta,
  };
}

type PharmacyMapProps = {
  markers?: MapMarker[];
  initialRegion?: Region;
  onPress?: (coordinate: GeoPoint) => void;
  selectedCoordinate?: GeoPoint | null;
  showsUserLocation?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PharmacyMap({
  markers = [],
  initialRegion = tunisRegion,
  onPress,
  selectedCoordinate,
  showsUserLocation = false,
  style,
}: PharmacyMapProps) {
  return (
    <MapView
      initialRegion={initialRegion}
      onPress={
        onPress
          ? (event: MapPressEvent) => onPress(event.nativeEvent.coordinate)
          : undefined
      }
      showsUserLocation={showsUserLocation}
      showsMyLocationButton={showsUserLocation}
      style={[styles.map, style]}
    >
      {markers.map((marker) => (
        <Marker
          coordinate={marker.coordinate}
          description={marker.description}
          key={marker.id}
          pinColor={marker.pinColor ?? colors.primary}
          title={marker.title}
        />
      ))}

      {selectedCoordinate ? (
        <Marker
          coordinate={selectedCoordinate}
          draggable
          onDragEnd={(event) => onPress?.(event.nativeEvent.coordinate)}
          pinColor={colors.primary}
        />
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    height: 260,
    width: '100%',
  },
});
