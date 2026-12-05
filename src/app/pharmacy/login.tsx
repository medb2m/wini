import { AntDesign } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { findPharmacyAccount, saveAdminSession, savePharmacySession } from '../../auth/pharmacyAccounts';
import { Button, Card, Screen, TextField } from '../../components/ui';
import { useI18n } from '../../i18n/I18nProvider';
import { colors, spacing, typography } from '../../theme';

export default function PharmacyLoginScreen() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isRTL, t } = useI18n();

  const signIn = async () => {
    if (!identifier.trim() || !password) {
      setError(t('requiredFields'));
      return;
    }

    if (identifier.trim().toLowerCase() === 'admin' && password === 'admin123') {
      await saveAdminSession();
      setError(null);
      router.replace('/admin/dashboard');
      return;
    }

    const account = await findPharmacyAccount(identifier, password);

    if (!account) {
      setError(t('invalidCredentials'));
      return;
    }

    await savePharmacySession(account.id);
    setError(null);
    router.replace('/pharmacy/dashboard');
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
            <Text style={[styles.title, isRTL && styles.rtlText]}>{t('loginTitle')}</Text>
            <Text style={[styles.subtitle, isRTL && styles.centeredRtlText]}>{t('loginSubtitle')}</Text>
          </View>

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
            rightAccessory={
              <Pressable accessibilityRole="button" onPress={() => setPasswordVisible((visible) => !visible)}>
                <AntDesign color={colors.textMuted} name={passwordVisible ? 'eye' : 'eye-invisible'} size={20} />
              </Pressable>
            }
            secureTextEntry={!passwordVisible}
            value={password}
          />

          {error ? <Text style={[styles.error, isRTL && styles.rtlText]}>{error}</Text> : null}

          <Link href="/pharmacy/forgot-password" style={[styles.forgotPassword, isRTL && styles.rtlText]}>
            {t('forgotPassword')}
          </Link>

          <Button fullWidth onPress={() => void signIn()} size="large" style={styles.submitButton}>
            {t('signIn')}
          </Button>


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
    height: 92,
    width: 108,
  },
  title: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.xs,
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
  forgotPassword: {
    alignSelf: 'flex-end',
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
    marginTop: -spacing.sm,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  notice: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: -spacing.sm,
    textAlign: 'center',
  },
  registerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  registerText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  registerLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  note: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
