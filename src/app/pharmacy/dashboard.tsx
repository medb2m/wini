import { AntDesign } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  clearPharmacySession,
  getPharmacySession,
  updatePharmacyAccount,
  type PharmacyAccount,
} from '../../auth/pharmacyAccounts';
import { Badge, Button, Card, Screen, SegmentedControl } from '../../components/ui';
import { WeeklyHoursEditor } from '../../components/WeeklyHoursEditor';
import { todayHours, type PharmacyStatus, type WeeklySchedule } from '../../data/pharmacies';
import { useI18n } from '../../i18n/I18nProvider';
import { colors, radius, spacing, typography } from '../../theme';

const statusTones = {
  open: 'primary',
  closed: 'neutral',
  onDuty: 'dark',
} as const;

export default function PharmacyDashboardScreen() {
  const [account, setAccount] = useState<PharmacyAccount | null>(null);
  const [status, setStatus] = useState<PharmacyStatus>('open');
  const [schedule, setSchedule] = useState<WeeklySchedule | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { isRTL, t } = useI18n();

  useEffect(() => {
    void getPharmacySession().then((session) => {
      if (!session) {
        router.replace('/pharmacy/login');
        return;
      }

      setAccount(session);
      setStatus(session.status);
      setSchedule(session.schedule);
    });
  }, []);

  const updateStatus = async (value: PharmacyStatus) => {
    setStatus(value);
    setNotice(null);

    if (account) {
      await updatePharmacyAccount(account.id, { status: value });
    }
  };

  const saveSchedule = async () => {
    if (!account || !schedule) {
      return;
    }

    await updatePharmacyAccount(account.id, { schedule });
    setNotice(t('hoursSaved'));
  };

  const logout = async () => {
    await clearPharmacySession();
    router.replace('/pharmacy/login');
  };

  const statusOptions = [
    { label: t('open'), value: 'open' },
    { label: t('onDuty'), value: 'onDuty' },
    { label: t('closed'), value: 'closed' },
  ];

  const today = schedule ? todayHours(schedule) : null;

  return (
    <Screen>
      <Card style={styles.profileCard}>
        <View style={styles.pharmacyIcon}>
          <AntDesign color={colors.primary} name="plus" size={28} />
        </View>
        <View style={styles.profileText}>
          <Text style={[styles.pharmacyName, isRTL && styles.rtlText]}>
            {account?.pharmacyName ?? t('welcomePharmacy')}
          </Text>
          <Text style={[styles.profileSubtitle, isRTL && styles.rtlText]}>
            {account
              ? [account.address, account.city].filter(Boolean).join(', ') || account.identifier
              : t('dashboardTitle')}
          </Text>
        </View>
        <Badge
          label={t(status === 'open' ? 'open' : status === 'closed' ? 'closed' : 'onDuty')}
          tone={statusTones[status]}
        />
      </Card>

      <Card style={styles.statusCard}>
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('currentStatus')}</Text>
        <SegmentedControl
          options={statusOptions}
          value={status}
          onChange={(value) => void updateStatus(value as PharmacyStatus)}
        />
        <Text style={[styles.statusNote, isRTL && styles.rtlText]}>{t('statusUpdateNote')}</Text>
      </Card>

      <Card style={styles.statusCard}>
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('weeklyHours')}</Text>
        <Text style={[styles.statusNote, isRTL && styles.rtlText]}>{t('weeklyHoursNote')}</Text>
        {today ? (
          <Text style={[styles.todayNote, isRTL && styles.rtlText]}>
            {today.closed
              ? `${t('todayLabel')} : ${t('closedDay')}`
              : t('hoursToday', { open: today.open, close: today.close })}
          </Text>
        ) : null}
        {schedule ? <WeeklyHoursEditor onChange={setSchedule} schedule={schedule} /> : null}
        <Button fullWidth onPress={() => void saveSchedule()} variant="secondary">
          {t('saveHours')}
        </Button>
      </Card>

      <Card style={styles.actionsCard}>
        <Button fullWidth onPress={() => setNotice(t('comingSoon'))} variant="secondary">
          {t('editProfile')}
        </Button>
        <Button fullWidth onPress={() => void logout()} variant="tertiary">
          {t('logout')}
        </Button>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  pharmacyIcon: {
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
  pharmacyName: {
    ...typography.headline,
    color: colors.text,
  },
  profileSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  statusCard: {
    gap: spacing.lg,
  },
  sectionTitle: {
    ...typography.headline,
    color: colors.text,
  },
  statusNote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  todayNote: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
  },
  actionsCard: {
    gap: spacing.md,
  },
  notice: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
});
