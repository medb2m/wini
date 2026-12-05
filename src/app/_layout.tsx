import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HeaderMenu } from '../components/HeaderMenu';
import { I18nProvider, useI18n } from '../i18n/I18nProvider';
import { colors } from '../theme';

function RootStack() {
  const { t } = useI18n();

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.primary, fontWeight: '800' },
          contentStyle: { backgroundColor: colors.background },
          headerRight: () => <HeaderMenu />,
        }}
      >
        <Stack.Screen name="index" options={{ title: 'wini' }} />
        <Stack.Screen name="signin" options={{ title: t('clientSignInTitle') }} />
        <Stack.Screen name="pharmacy/login" options={{ title: t('loginTitle') }} />
        <Stack.Screen name="pharmacy/register" options={{ title: t('registerTitle') }} />
        <Stack.Screen name="pharmacy/forgot-password" options={{ title: t('forgotPasswordTitle') }} />
        <Stack.Screen name="pharmacy/dashboard" options={{ title: t('dashboardTitle') }} />
        <Stack.Screen name="admin/dashboard" options={{ title: t('adminDashboardTitle') }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <RootStack />
      </I18nProvider>
    </SafeAreaProvider>
  );
}
