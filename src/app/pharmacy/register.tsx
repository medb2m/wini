import { Link } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Screen, TextField } from '../../components/ui';
import { useI18n } from '../../i18n/I18nProvider';
import { colors, spacing, typography } from '../../theme';

export default function PharmacyRegisterScreen() {
  const [pharmacyName, setPharmacyName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { isRTL, t } = useI18n();

  const createAccount = () => {
    if (!pharmacyName.trim() || !identifier.trim() || !password || !confirmPassword) {
      setError(t('requiredFields'));
      setSuccess(false);
      return;
    }

    if (password !== confirmPassword) {
      setError(t('passwordsDoNotMatch'));
      setSuccess(false);
      return;
    }

    setError(null);
    setSuccess(true);
  };

  return (
    <Screen contentStyle={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <Card style={styles.card}>
          <View style={styles.header}>
            <Image source={require('../../../assets/wini-logo.png')} style={styles.logo} resizeMode="contain" />
            <Text style={[styles.title, isRTL && styles.rtlText]}>{t('registerTitle')}</Text>
            <Text style={[styles.subtitle, isRTL && styles.centeredRtlText]}>{t('registerSubtitle')}</Text>
          </View>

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
            label={t('confirmPasswordLabel')}
            onChangeText={setConfirmPassword}
            placeholder="••••••••"
            secureTextEntry
            value={confirmPassword}
          />

          {error ? <Text style={[styles.error, isRTL && styles.rtlText]}>{error}</Text> : null}
          {success ? <Text style={[styles.success, isRTL && styles.centeredRtlText]}>{t('registrationSuccess')}</Text> : null}

          <Button fullWidth onPress={createAccount} size="large">
            {t('createAccountAction')}
          </Button>



          <View style={styles.loginRow}>
            <Text style={styles.loginText}>{t('alreadyHaveAccount')}</Text>
            <Link href="/pharmacy/login" style={styles.loginLink}>
              {t('signInInstead')}
            </Link>
          </View>
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    gap: spacing.lg,
    padding: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  logo: {
    height: 82,
    width: 96,
  },
  title: {
    ...typography.title,
    color: colors.text,
    fontSize: 22,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  centeredRtlText: {
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  error: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
    marginTop: -spacing.sm,
  },
  success: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  notice: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: -spacing.sm,
    textAlign: 'center',
  },
  loginRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  loginText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  loginLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
});
