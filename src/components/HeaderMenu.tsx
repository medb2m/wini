import { AntDesign } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getClientSession } from '../auth/clientAuth';
import {
  clearAllSessions,
  getPharmacySession,
  getSessionRole,
  type SessionRole,
} from '../auth/pharmacyAccounts';
import { useI18n } from '../i18n/I18nProvider';
import type { Language, TranslationKey } from '../i18n/translations';
import { colors, radius, shadows, spacing, typography } from '../theme';

const languageOptions: { key: TranslationKey; value: Language }[] = [
  { key: 'french', value: 'fr' },
  { key: 'english', value: 'en' },
  { key: 'arabic', value: 'ar' },
];

function LanguageFlag({ language }: { language: Language }) {
  if (language === 'fr') {
    return (
      <View style={styles.flagBase}>
        <View style={[styles.frenchStripe, styles.frenchBlue, styles.frenchBluePosition]} />
        <View style={[styles.frenchStripe, styles.frenchWhite, styles.frenchWhitePosition]} />
        <View style={[styles.frenchStripe, styles.frenchRed, styles.frenchRedPosition]} />
      </View>
    );
  }

  if (language === 'en') {
    return (
      <View style={[styles.flagBase, styles.ukBlue]}>
        <View style={styles.ukWhiteHorizontal} />
        <View style={styles.ukWhiteVertical} />
        <View style={styles.ukRedHorizontal} />
        <View style={styles.ukRedVertical} />
      </View>
    );
  }

  return (
    <View style={[styles.flagBase, styles.tunisiaRed]}>
      <View style={styles.tunisiaCircle}>
        <View style={styles.tunisiaCrescent} />
        <View style={styles.tunisiaCrescentCutout} />
      </View>
    </View>
  );
}

export function HeaderMenu() {
  const [visible, setVisible] = useState(false);
  const [role, setRole] = useState<SessionRole>(null);
  const [accountName, setAccountName] = useState<string | null>(null);
  const insets = useSafeAreaInsets();
  const { isRTL, language, setLanguage, t } = useI18n();

  useEffect(() => {
    if (!visible) {
      return;
    }

    void getSessionRole().then(setRole);
    void getPharmacySession().then((account) => setAccountName(account?.pharmacyName ?? null));
    void getClientSession().then((client) => {
      if (client) {
        setAccountName(client.name);
      }
    });
  }, [visible]);

  const closeMenu = () => setVisible(false);

  const signOut = async () => {
    await clearAllSessions();
    closeMenu();
    router.replace('/');
  };

  const navigate = (href: '/' | '/signin' | '/pharmacy/login' | '/pharmacy/dashboard' | '/admin/dashboard' | { pathname: '/'; params: { filter: string } }) => {
    closeMenu();
    router.push(href);
  };

  type MenuItem = {
    key: TranslationKey;
    icon: keyof typeof AntDesign.glyphMap;
    onPress: () => void;
    comingSoon?: boolean;
    destructive?: boolean;
  };

  const menuItems: MenuItem[] = [
    { key: 'menuHome', icon: 'home', onPress: () => navigate('/') },
    { key: 'menuPharmacies', icon: 'shop', onPress: () => navigate('/') },
    {
      key: 'menuFavorites',
      icon: 'heart',
      onPress: () => navigate({ pathname: '/', params: { filter: 'favorites' } }),
    },
    ...(role === 'admin'
      ? [{ key: 'menuDashboard' as const, icon: 'dashboard' as const, onPress: () => navigate('/admin/dashboard') }]
      : role === 'pharmacy'
        ? [{ key: 'menuDashboard' as const, icon: 'dashboard' as const, onPress: () => navigate('/pharmacy/dashboard') }]
        : []),
    ...(!role
      ? [
          { key: 'menuLogin' as const, icon: 'login' as const, onPress: () => navigate('/signin') },
          { key: 'menuPharmacist' as const, icon: 'idcard' as const, onPress: () => navigate('/pharmacy/login') },
        ]
      : []),
    { key: 'menuSettings', icon: 'setting', onPress: () => undefined, comingSoon: true },
    { key: 'menuHelp', icon: 'question-circle', onPress: () => undefined, comingSoon: true },
    ...(role ? [{ key: 'logout' as const, icon: 'logout' as const, onPress: () => void signOut(), destructive: true }] : []),
  ];

  return (
    <>
      <Pressable
        accessibilityLabel={t('menu')}
        accessibilityRole="button"
        hitSlop={10}
        onPress={() => setVisible(true)}
        style={({ pressed }) => [styles.menuButton, pressed && styles.menuButtonPressed]}
      >
        <AntDesign color={colors.primary} name="menu" size={20} />
      </Pressable>

      <Modal animationType="fade" onRequestClose={closeMenu} transparent visible={visible}>
        <Pressable style={styles.backdrop} onPress={closeMenu}>
          <View
            style={[
              styles.menuPanel,
              {
                marginTop: insets.top + 48,
                marginInlineEnd: spacing.lg,
                marginInlineStart: spacing.lg,
              },
              isRTL ? styles.menuPanelStart : styles.menuPanelEnd,
            ]}
          >
            <Pressable onPress={(event) => event.stopPropagation()}>
              <View style={styles.menuHeader}>
                <Text style={[styles.menuTitle, isRTL && styles.rtlText]}>{t('menu')}</Text>
                {accountName ? (
                  <Text style={[styles.menuSubtitle, isRTL && styles.rtlText]}>
                    {t('loggedInAs', { name: accountName })}
                  </Text>
                ) : null}
              </View>

              {menuItems.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={item.onPress}
                  style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                >
                  <View style={styles.menuItemIcon}>
                    <AntDesign color={colors.primary} name={item.icon} size={15} />
                  </View>
                  <Text
                    style={[
                      styles.menuItemText,
                      isRTL && styles.rtlText,
                      item.destructive && styles.destructiveText,
                    ]}
                  >
                    {t(item.key)}
                  </Text>
                  {item.comingSoon ? <Text style={styles.comingSoon}>{t('comingSoon')}</Text> : null}
                </Pressable>
              ))}

              <View style={styles.separator} />

              <View style={[styles.languageHeader, isRTL && styles.rtlRow]}>
                <AntDesign color={colors.textSecondary} name="global" size={13} />
                <Text style={[styles.languageLabel, isRTL && styles.rtlText]}>{t('languageLabel')}</Text>
              </View>
              <View style={styles.languageList}>
                {languageOptions.map((option) => {
                  const selected = language === option.value;

                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => {
                        setLanguage(option.value);
                        closeMenu();
                      }}
                      style={({ pressed }) => [
                        styles.languageOption,
                        selected && styles.selectedLanguageOption,
                        pressed && styles.menuItemPressed,
                      ]}
                    >
                      <LanguageFlag language={option.value} />
                      <Text style={[styles.languageText, isRTL ? styles.rtlText : styles.ltrText]}>{t(option.key)}</Text>
                      {selected ? <Text style={styles.checkmark}>✓</Text> : null}
                    </Pressable>
                  );
                })}
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    alignItems: 'center',
    borderRadius: radius.full,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  menuButtonPressed: {
    backgroundColor: colors.primarySoft,
  },
  backdrop: {
    backgroundColor: 'rgba(31,31,46,0.22)',
    flex: 1,
  },
  menuPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    maxWidth: 330,
    padding: spacing.md,
    width: 300,
    ...shadows.card,
  },
  menuPanelEnd: {
    alignSelf: 'flex-end',
  },
  menuPanelStart: {
    alignSelf: 'flex-start',
  },
  menuHeader: {
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  menuTitle: {
    ...typography.headline,
    color: colors.text,
  },
  menuSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  destructiveText: {
    color: colors.primary,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  menuItem: {
    alignItems: 'center',
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  menuItemPressed: {
    backgroundColor: colors.primarySoft,
  },
  menuItemIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.full,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  menuItemText: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  comingSoon: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  separator: {
    backgroundColor: colors.border,
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.sm,
  },
  languageHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  languageLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  languageList: {
    gap: spacing.xs,
  },
  languageOption: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  selectedLanguageOption: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  flagBase: {
    borderColor: 'rgba(31,31,46,0.14)',
    borderRadius: 3,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    height: 20,
    overflow: 'hidden',
    width: 28,
  },
  frenchStripe: {
    height: 20,
    position: 'absolute',
    width: 10,
  },
  frenchBluePosition: {
    left: 0,
  },
  frenchWhitePosition: {
    left: 9,
  },
  frenchRedPosition: {
    right: 0,
  },
  frenchBlue: {
    backgroundColor: '#0055a4',
  },
  frenchWhite: {
    backgroundColor: colors.white,
  },
  frenchRed: {
    backgroundColor: '#ef4135',
  },
  ukBlue: {
    backgroundColor: '#012169',
  },
  ukWhiteHorizontal: {
    backgroundColor: colors.white,
    height: 8,
    position: 'absolute',
    top: 6,
    width: 28,
  },
  ukWhiteVertical: {
    backgroundColor: colors.white,
    height: 20,
    left: 10,
    position: 'absolute',
    width: 8,
  },
  ukRedHorizontal: {
    backgroundColor: '#c8102e',
    height: 4,
    position: 'absolute',
    top: 8,
    width: 28,
  },
  ukRedVertical: {
    backgroundColor: '#c8102e',
    height: 20,
    left: 12,
    position: 'absolute',
    width: 4,
  },
  tunisiaRed: {
    alignItems: 'center',
    backgroundColor: '#e70013',
    justifyContent: 'center',
  },
  tunisiaCircle: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.full,
    height: 12,
    justifyContent: 'center',
    width: 12,
  },
  tunisiaCrescent: {
    backgroundColor: '#e70013',
    borderRadius: radius.full,
    height: 8,
    position: 'absolute',
    width: 8,
  },
  tunisiaCrescentCutout: {
    backgroundColor: colors.white,
    borderRadius: radius.full,
    height: 7,
    position: 'absolute',
    right: 1,
    width: 7,
  },
  ltrText: {
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  languageText: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  checkmark: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
});
