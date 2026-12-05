import { Link } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Screen, TextField } from '../../components/ui';
import { useI18n } from '../../i18n/I18nProvider';
import { colors, spacing, typography } from '../../theme';

export default function ForgotPasswordScreen() {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { isRTL, t } = useI18n();

  const sendResetLink = () => {
    if (!identifier.trim()) {
      setError(t('requiredFields'));
      setSent(false);
      return;
    }

    setError(null);
    setSent(true);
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
            <Text style={[styles.title, isRTL && styles.rtlText]}>{t('forgotPasswordTitle')}</Text>
            <Text style={[styles.subtitle, isRTL && styles.centeredRtlText]}>{t('forgotPasswordSubtitle')}</Text>
          </View>

          <TextField
            autoCapitalize="none"
            keyboardType="email-address"
            label={t('identifierLabel')}
            onChangeText={setIdentifier}
            placeholder={t('identifierPlaceholder')}
            value={identifier}
          />

          {error ? <Text style={[styles.error, isRTL && styles.rtlText]}>{error}</Text> : null}
          {sent ? <Text style={[styles.success, isRTL && styles.centeredRtlText]}>{t('resetLinkSent')}</Text> : null}

          <Button fullWidth onPress={sendResetLink} size="large">
            {t('sendResetLink')}
          </Button>

          <Link href="/pharmacy/login" style={styles.backLink}>
            {t('backToLogin')}
          </Link>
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
  backLink: {
    alignSelf: 'center',
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
});
