import { AntDesign } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  clearAdminSession,
  createPharmacyAccount,
  getPharmacyAccounts,
  type PharmacyAccount,
} from '../../auth/pharmacyAccounts';
import { CityField } from '../../components/CityField';
import { PharmacyMap } from '../../components/map/PharmacyMap';
import { Button, Card, Screen, TextField } from '../../components/ui';
import type { GeoPoint } from '../../data/pharmacies';
import { useI18n } from '../../i18n/I18nProvider';
import { colors, radius, spacing, typography } from '../../theme';

export default function AdminDashboardScreen() {
  const [pharmacyName, setPharmacyName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [locating, setLocating] = useState(false);
  const [accounts, setAccounts] = useState<PharmacyAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { isRTL, t } = useI18n();

  useEffect(() => {
    void getPharmacyAccounts().then(setAccounts);
  }, []);

  const locateMe = async () => {
    setLocating(true);
    setError(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setError(t('locationPermissionDenied'));
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coordinate = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setLocation(coordinate);

      const [place] = await Location.reverseGeocodeAsync(coordinate);
      if (place) {
        const resolvedCity = place.city ?? place.subregion ?? place.region;
        if (resolvedCity) {
          setCity(resolvedCity);
        }
        const resolvedAddress = [place.streetNumber, place.street ?? place.name]
          .filter(Boolean)
          .join(' ');
        if (resolvedAddress) {
          setAddress(resolvedAddress);
        }
      }
    } catch {
      setError(t('locationPermissionDenied'));
    } finally {
      setLocating(false);
    }
  };

  const createAccount = async () => {
    if (!pharmacyName.trim() || !identifier.trim() || !password) {
      setError(t('requiredFields'));
      setSuccess(null);
      return;
    }

    if (!location) {
      setError(t('locationRequired'));
      setSuccess(null);
      return;
    }

    const result = await createPharmacyAccount({
      pharmacyName: pharmacyName.trim(),
      identifier: identifier.trim(),
      password,
      address: address.trim() || undefined,
      city: city.trim() || undefined,
      phone: phone.trim() || undefined,
      location,
    });

    if ('error' in result) {
      setError(t('duplicateAccount'));
      setSuccess(null);
      return;
    }

    setAccounts((current) => [result.account, ...current]);
    setPharmacyName('');
    setIdentifier('');
    setPassword('');
    setAddress('');
    setCity('');
    setPhone('');
    setLocation(null);
    setError(null);
    setSuccess(t('pharmacyAccountCreated'));
  };

  const logout = async () => {
    await clearAdminSession();
    router.replace('/pharmacy/login');
  };

  return (
    <Screen>
      <Card style={styles.profileCard}>
        <View style={styles.adminIcon}>
          <AntDesign color={colors.primary} name="setting" size={26} />
        </View>
        <View style={styles.profileText}>
          <Text style={[styles.title, isRTL && styles.rtlText]}>{t('adminDashboardTitle')}</Text>
          <Text style={[styles.subtitle, isRTL && styles.rtlText]}>admin</Text>
        </View>
      </Card>

      <Card style={styles.formCard}>
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('createPharmacyAccount')}</Text>
        <TextField
          label={t('pharmacyNameLabel')}
          onChangeText={setPharmacyName}
          placeholder={t('pharmacyNamePlaceholder')}
          value={pharmacyName}
        />
        <TextField
          autoCapitalize="none"
          keyboardType="email-address"
          label={t('identifierLabel')}
          onChangeText={setIdentifier}
          placeholder={t('identifierPlaceholder')}
          value={identifier}
        />
        <TextField
          label={t('passwordLabel')}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          value={password}
        />
        <TextField
          label={t('addressLabel')}
          onChangeText={setAddress}
          placeholder={t('addressPlaceholder')}
          value={address}
        />
        <View style={styles.rowFields}>
          <View style={styles.rowField}>
            <CityField onChange={setCity} value={city} />
          </View>
          <View style={styles.rowField}>
            <TextField
              keyboardType="phone-pad"
              label={t('phoneLabel')}
              onChangeText={setPhone}
              placeholder={t('phonePlaceholder')}
              value={phone}
            />
          </View>
        </View>

        <View style={styles.locationBlock}>
          <View style={[styles.locationHeader, isRTL && styles.rtlRow]}>
            <Text style={[styles.locationTitle, isRTL && styles.rtlText]}>{t('pharmacyLocation')}</Text>
            <Button
              leftIcon={<AntDesign color={colors.primary} name="environment" size={15} />}
              loading={locating}
              onPress={() => void locateMe()}
              size="small"
              variant="secondary"
            >
              {t('useMyLocation')}
            </Button>
          </View>
          <Text style={[styles.locationHint, isRTL && styles.rtlText]}>{t('tapMapToSetLocation')}</Text>
          <View style={styles.mapContainer}>
            <PharmacyMap
              onPress={setLocation}
              selectedCoordinate={location}
              style={styles.map}
            />
          </View>
          {location ? (
            <Text style={[styles.locationSet, isRTL && styles.rtlText]}>
              {t('locationSet', {
                latitude: location.latitude.toFixed(5),
                longitude: location.longitude.toFixed(5),
              })}
            </Text>
          ) : null}
        </View>

        {error ? <Text style={[styles.error, isRTL && styles.rtlText]}>{error}</Text> : null}
        {success ? <Text style={[styles.success, isRTL && styles.rtlText]}>{success}</Text> : null}
        <Button fullWidth onPress={() => void createAccount()}>
          {t('createAccountAction')}
        </Button>
      </Card>

      <Card style={styles.listCard}>
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('pharmacyAccounts')}</Text>
        {accounts.length === 0 ? (
          <Text style={[styles.emptyText, isRTL && styles.rtlText]}>{t('noPharmacyAccounts')}</Text>
        ) : (
          accounts.map((account) => (
            <View key={account.id} style={styles.accountRow}>
              <View style={styles.accountText}>
                <Text style={[styles.accountName, isRTL && styles.rtlText]}>{account.pharmacyName}</Text>
                <Text style={[styles.accountIdentifier, isRTL && styles.rtlText]}>{account.identifier}</Text>
                {account.address ? (
                  <Text style={[styles.accountMeta, isRTL && styles.rtlText]}>
                    {account.address}
                    {account.city ? `, ${account.city}` : ''}
                  </Text>
                ) : null}
              </View>
              <AntDesign
                color={account.location ? colors.primary : colors.textMuted}
                name="environment"
                size={20}
              />
            </View>
          ))
        )}
      </Card>

      <Button fullWidth onPress={() => void logout()} variant="tertiary">
        {t('logout')}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  adminIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderRadius: radius.full,
    borderWidth: 1,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.headline,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  formCard: {
    gap: spacing.md,
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.md,
    zIndex: 10,
  },
  rowField: {
    flex: 1,
  },
  locationBlock: {
    gap: spacing.sm,
  },
  locationHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  locationTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '800',
  },
  locationHint: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  mapContainer: {
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  map: {
    height: 220,
  },
  locationSet: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  listCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.headline,
    color: colors.text,
  },
  error: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  success: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  emptyText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  accountRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  accountText: {
    flex: 1,
    gap: 2,
  },
  accountName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  accountIdentifier: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  accountMeta: {
    color: colors.textMuted,
    fontSize: 12,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
});
