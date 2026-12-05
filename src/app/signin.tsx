import { AntDesign, FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { type SsoProvider } from '../auth/clientAuth';
import { signInWithProvider } from '../auth/sso';
import { Card, Screen } from '../components/ui';
import { useI18n } from '../i18n/I18nProvider';
import { colors, radius, spacing, typography } from '../theme';

type ProviderConfig = {
  key: SsoProvider;
  label: string;
  icon: React.ReactNode;
  backgroundColor: string;
  textColor: string;
  bordered?: boolean;
};

export default function ClientSignInScreen() {
  const [loadingProvider, setLoadingProvider] = useState<SsoProvider | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { isRTL, t } = useI18n();

  const providers: ProviderConfig[] = [
    {
      key: 'google',
      label: t('continueWithGoogle'),
      icon: <AntDesign color="#ea4335" name="google" size={20} />,
      backgroundColor: colors.surface,
      textColor: colors.text,
      bordered: true,
    },
    {
      key: 'apple',
      label: t('continueWithApple'),
      icon: <AntDesign color={colors.white} name="apple" size={20} />,
      backgroundColor: '#111111',
      textColor: colors.white,
    },
    {
      key: 'facebook',
      label: t('continueWithFacebook'),
      icon: <FontAwesome color={colors.white} name="facebook-f" size={20} />,
      backgroundColor: '#1877f2',
      textColor: colors.white,
    },
  ];

  const signIn = async (provider: SsoProvider) => {
    setLoadingProvider(provider);
    setError(null);

    const result = await signInWithProvider(provider);
    setLoadingProvider(null);

    if ('profile' in result) {
      router.back();
      return;
    }

    if (result.error !== 'cancelled') {
      setError(result.error === 'notConfigured' ? t('ssoNotConfigured') : t('ssoError'));
    }
  };

  return (
    <Screen contentStyle={styles.screen}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Image source={require('../../assets/wini-logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={[styles.title, isRTL && styles.rtlText]}>{t('clientSignInTitle')}</Text>
          <Text style={[styles.subtitle, isRTL && styles.centeredRtlText]}>{t('clientSignInSubtitle')}</Text>
        </View>

        <View style={styles.providers}>
          {providers.map((provider) => (
            <Pressable
              accessibilityRole="button"
              disabled={loadingProvider != null}
              key={provider.key}
              onPress={() => void signIn(provider.key)}
              style={({ pressed }) => [
                styles.providerButton,
                { backgroundColor: provider.backgroundColor },
                provider.bordered && styles.providerBordered,
                pressed && styles.providerPressed,
                loadingProvider != null && loadingProvider !== provider.key && styles.providerDisabled,
              ]}
            >
              {loadingProvider === provider.key ? (
                <ActivityIndicator color={provider.textColor} size="small" />
              ) : (
                <>
                  {provider.icon}
                  <Text style={[styles.providerLabel, { color: provider.textColor }]}>{provider.label}</Text>
                </>
              )}
            </Pressable>
          ))}
        </View>

        {error ? <Text style={[styles.error, isRTL && styles.centeredRtlText]}>{error}</Text> : null}

        <Text style={[styles.note, isRTL && styles.centeredRtlText]}>{t('clientSignInNote')}</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    gap: spacing.xl,
    padding: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  logo: {
    height: 92,
    width: 108,
  },
  title: {
    ...typography.title,
    color: colors.text,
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
  providers: {
    gap: spacing.md,
  },
  providerButton: {
    alignItems: 'center',
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.xl,
  },
  providerBordered: {
    borderColor: colors.border,
    borderWidth: 1,
  },
  providerPressed: {
    opacity: 0.85,
  },
  providerDisabled: {
    opacity: 0.5,
  },
  providerLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  error: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  note: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
