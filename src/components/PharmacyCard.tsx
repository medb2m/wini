import { AntDesign } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { isFavorite, toggleFavorite } from '../data/favorites';
import {
  effectiveStatus,
  todayHours,
  type Pharmacy,
  type PharmacyStatus,
} from '../data/pharmacies';
import { useI18n } from '../i18n/I18nProvider';
import type { TranslationKey } from '../i18n/translations';
import { colors, spacing, typography } from '../theme';
import { Badge, Button, Card } from './ui';

const statusLabelKeys: Record<PharmacyStatus, TranslationKey> = {
  open: 'open',
  closed: 'closed',
  onDuty: 'onDuty',
};

const statusTones = {
  open: 'primary',
  closed: 'neutral',
  onDuty: 'dark',
} as const;

type PharmacyCardProps = {
  pharmacy: Pharmacy;
};

function directionsUrl(pharmacy: Pharmacy): string {
  const { latitude, longitude } = pharmacy.location;

  return Platform.select({
    ios: `maps://?daddr=${latitude},${longitude}`,
    android: `google.navigation:q=${latitude},${longitude}`,
    default: `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
  });
}

export function PharmacyCard({ pharmacy }: PharmacyCardProps) {
  const [favorite, setFavorite] = useState(false);
  const { isRTL, t } = useI18n();
  const status = effectiveStatus(pharmacy);
  const hours = todayHours(pharmacy.schedule);

  useEffect(() => {
    void isFavorite(pharmacy.id).then(setFavorite);
  }, [pharmacy.id]);

  const onToggleFavorite = () => {
    void toggleFavorite(pharmacy.id).then(setFavorite);
  };

  const call = () => {
    if (pharmacy.phone) {
      void Linking.openURL(`tel:${pharmacy.phone.replace(/\s/g, '')}`);
    }
  };

  const openDirections = () => {
    void Linking.openURL(directionsUrl(pharmacy));
  };

  return (
    <Card style={styles.card}>
      <View style={[styles.headerRow, isRTL && styles.rtlRow]}>
        <View style={styles.titleContainer}>
          <Text style={[styles.name, isRTL && styles.rtlText]}>{pharmacy.name}</Text>
          <Text style={[styles.distance, isRTL && styles.rtlText]}>
            {pharmacy.distanceKm != null ? `${pharmacy.distanceKm.toFixed(1)} km` : pharmacy.city}
          </Text>
        </View>
        <View style={styles.badgeRow}>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={onToggleFavorite}>
            <AntDesign
              color={favorite ? colors.primary : colors.border}
              name="heart"
              size={18}
            />
          </Pressable>
          <Badge label={t(statusLabelKeys[status])} tone={statusTones[status]} />
        </View>
      </View>

      <View style={styles.addressBlock}>
        <Text style={[styles.address, isRTL && styles.rtlText]}>{pharmacy.address}</Text>
        <Text style={[styles.city, isRTL && styles.rtlText]}>
          {pharmacy.city}
          {'  ·  '}
          {hours.closed
            ? `${t('todayLabel')} : ${t('closedDay')}`
            : t('hoursToday', { open: hours.open, close: hours.close })}
        </Text>
      </View>

      <View style={[styles.actionsRow, isRTL && styles.rtlRow]}>
        <Button fullWidth onPress={openDirections} size="small" style={styles.actionButton}>
          {t('directions')}
        </Button>
        <Button
          fullWidth
          onPress={call}
          size="small"
          style={styles.actionButton}
          variant="secondary"
        >
          {t('call')}
        </Button>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  badgeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  titleContainer: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...typography.headline,
    color: colors.text,
  },
  distance: {
    ...typography.caption,
    color: colors.textMuted,
  },
  addressBlock: {
    gap: 2,
  },
  address: {
    ...typography.body,
    color: colors.textSecondary,
  },
  city: {
    ...typography.caption,
    color: colors.textMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 2,
  },
  actionButton: {
    flex: 1,
  },
});
