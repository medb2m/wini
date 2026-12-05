import { AntDesign } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';

import { getPharmacyAccounts } from '../auth/pharmacyAccounts';
import { PharmacyMap, regionAround, tunisRegion, type MapMarker } from '../components/map/PharmacyMap';
import { PharmacyCard } from '../components/PharmacyCard';
import { Card, Screen, SegmentedControl } from '../components/ui';
import { getFavoriteIds } from '../data/favorites';
import {
  demoPharmacies,
  distanceKmBetween,
  effectiveStatus,
  type GeoPoint,
  type Pharmacy,
  type PharmacyStatus,
} from '../data/pharmacies';
import { useI18n } from '../i18n/I18nProvider';
import { colors, radius, spacing, statusColors, typography } from '../theme';

const validFilters = ['open', 'onDuty', 'favorites', 'all'] as const;

export default function HomeScreen() {
  const params = useLocalSearchParams<{ filter?: string }>();
  const filter = validFilters.includes(params.filter as (typeof validFilters)[number])
    ? (params.filter as string)
    : 'open';
  const [query, setQuery] = useState('');
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(demoPharmacies);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [userLocation, setUserLocation] = useState<GeoPoint | null>(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const { isRTL, t } = useI18n();

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        const accounts = await getPharmacyAccounts();
        const accountPharmacies: Pharmacy[] = accounts
          .filter((account) => account.location != null)
          .map((account) => ({
            id: account.id,
            name: account.pharmacyName,
            address: account.address ?? '',
            city: account.city ?? '',
            phone: account.phone ?? '',
            location: account.location as GeoPoint,
            status: account.status,
            schedule: account.schedule,
          }));

        const favorites = await getFavoriteIds();

        if (active) {
          setPharmacies([...demoPharmacies, ...accountPharmacies]);
          setFavoriteIds(favorites);
        }
      };

      const locate = async () => {
        const permission = await Location.requestForegroundPermissionsAsync();

        if (permission.status !== 'granted') {
          if (active) {
            setLocationDenied(true);
          }
          return;
        }

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (active) {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        }
      };

      void load();
      void locate();

      return () => {
        active = false;
      };
    }, []),
  );

  const filterOptions = [
    { label: t('filterOpen'), value: 'open' },
    { label: t('filterOnDuty'), value: 'onDuty' },
    { label: t('menuFavorites'), value: 'favorites' },
    { label: t('filterAll'), value: 'all' },
  ];

  const withDistance = useMemo(
    () =>
      pharmacies.map((pharmacy) => ({
        ...pharmacy,
        distanceKm: userLocation
          ? distanceKmBetween(userLocation, pharmacy.location)
          : pharmacy.distanceKm,
        effective: effectiveStatus(pharmacy),
      })),
    [pharmacies, userLocation],
  );

  const visiblePharmacies = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = withDistance.filter((pharmacy) => {
      const matchesQuery =
        !normalizedQuery ||
        pharmacy.name.toLowerCase().includes(normalizedQuery) ||
        pharmacy.city.toLowerCase().includes(normalizedQuery);

      if (!matchesQuery) {
        return false;
      }

      if (filter === 'all') {
        return true;
      }

      if (filter === 'favorites') {
        return favoriteIds.includes(pharmacy.id);
      }

      return pharmacy.effective === filter;
    });

    return [...filtered].sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
  }, [favoriteIds, filter, query, withDistance]);

  const markers = useMemo<MapMarker[]>(
    () =>
      withDistance.map((pharmacy) => ({
        id: pharmacy.id,
        coordinate: pharmacy.location,
        title: pharmacy.name,
        description: pharmacy.address,
        pinColor: statusColors[pharmacy.effective as PharmacyStatus],
      })),
    [withDistance],
  );

  return (
    <Screen>
      <Card style={styles.hero}>
        <Image source={require('../../assets/wini-logo.png')} style={styles.logo} resizeMode="contain" />
        <View style={styles.heroTextBlock}>
          <Text style={[styles.heroTitle, isRTL && styles.rtlText]}>{t('heroTitle')}</Text>
          <Text style={[styles.heroText, isRTL && styles.centeredRtlText]}>{t('heroText')}</Text>
        </View>
      </Card>

      <Card padded={false} style={styles.mapCard}>
        <PharmacyMap
          initialRegion={userLocation ? regionAround(userLocation, 0.08) : tunisRegion}
          markers={markers}
          showsUserLocation={userLocation != null}
          style={styles.map}
        />
      </Card>
      {locationDenied ? (
        <Text style={[styles.locationNote, isRTL && styles.centeredRtlText]}>
          {t('locationPermissionDenied')}
        </Text>
      ) : null}

      <View style={[styles.searchBox, isRTL && styles.rtlRow]}>
        <AntDesign color={colors.textMuted} name="search" size={18} />
        <TextInput
          onChangeText={setQuery}
          placeholder={t('searchPharmacies')}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, isRTL && styles.rtlText]}
          value={query}
        />
      </View>

      <SegmentedControl
        onChange={(value) => router.setParams({ filter: value })}
        options={filterOptions}
        value={filter}
      />

      <View style={[styles.sectionHeader, isRTL && styles.rtlRow]}>
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('nearby')}</Text>
        <Text style={styles.sectionCount}>
          {t(visiblePharmacies.length === 1 ? 'resultOne' : 'resultMany', { count: visiblePharmacies.length })}
        </Text>
      </View>

      {visiblePharmacies.map((pharmacy) => (
        <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
      ))}

    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  logo: {
    height: 116,
    width: 136,
  },
  heroTextBlock: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  heroTitle: {
    ...typography.headline,
    color: colors.primary,
    textAlign: 'center',
  },
  heroText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  rtlText: {
    writingDirection: 'rtl',
  },
  centeredRtlText: {
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  mapCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  map: {
    height: 240,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    paddingVertical: spacing.md,
  },
  locationNote: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  sectionTitle: {
    ...typography.title,
    color: colors.text,
    fontSize: 22,
  },
  sectionCount: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
  },
});
