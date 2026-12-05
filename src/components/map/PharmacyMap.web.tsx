import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { GeoPoint } from '../../data/pharmacies';
import { useI18n } from '../../i18n/I18nProvider';
import { colors, radius, spacing, typography } from '../../theme';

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

export function PharmacyMap({ style }: PharmacyMapProps) {
  const { t } = useI18n();

  return (
    <View style={[styles.map, style]}>
      <Text style={styles.title}>{t('mapTitle')}</Text>
      <Text style={styles.text}>{t('mapWebFallback')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderRadius: radius.md,
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: spacing.xs,
    height: 260,
    justifyContent: 'center',
    padding: spacing.lg,
    width: '100%',
  },
  title: {
    ...typography.headline,
    color: colors.primaryDark,
  },
  text: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
