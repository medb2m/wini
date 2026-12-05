import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import {
  weekDays,
  type WeekDay,
  type WeeklySchedule,
} from '../data/pharmacies';
import { useI18n } from '../i18n/I18nProvider';
import type { TranslationKey } from '../i18n/translations';
import { colors, radius, spacing, typography } from '../theme';

const dayLabelKeys: Record<WeekDay, TranslationKey> = {
  mon: 'dayMon',
  tue: 'dayTue',
  wed: 'dayWed',
  thu: 'dayThu',
  fri: 'dayFri',
  sat: 'daySat',
  sun: 'daySun',
};

function isValidTime(value: string): boolean {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());

  if (!match) {
    return false;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60;
}

type WeeklyHoursEditorProps = {
  schedule: WeeklySchedule;
  onChange: (schedule: WeeklySchedule) => void;
};

export function WeeklyHoursEditor({ schedule, onChange }: WeeklyHoursEditorProps) {
  const { isRTL, t } = useI18n();

  const updateDay = (day: WeekDay, patch: Partial<{ closed: boolean; open: string; close: string }>) => {
    onChange({
      ...schedule,
      [day]: { ...schedule[day], ...patch },
    });
  };

  const renderTimeControl = (day: WeekDay, field: 'open' | 'close', label: string) => (
    <View style={styles.timeGroup}>
      <Text style={styles.timeLabel}>{label}</Text>
      <TextInput
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        onChangeText={(text) => {
          if (isValidTime(text)) {
            updateDay(day, { [field]: text.trim() });
          }
        }}
        placeholder="08:30"
        style={styles.timeInput}
        value={schedule[day][field]}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {weekDays.map((day) => {
        const hours = schedule[day];

        return (
          <View key={day} style={styles.dayRow}>
            <View style={[styles.dayHeader, isRTL && styles.rtlRow]}>
              <Text style={[styles.dayName, isRTL && styles.rtlText]}>{t(dayLabelKeys[day])}</Text>
              <View style={[styles.closedToggle, isRTL && styles.rtlRow]}>
                <Text style={styles.closedLabel}>{t('closedDay')}</Text>
                <Switch
                  onValueChange={(closed) => updateDay(day, { closed })}
                  thumbColor={colors.white}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  value={hours.closed}
                />
              </View>
            </View>

            {!hours.closed ? (
              <View style={[styles.timesRow, isRTL && styles.rtlRow]}>
                {renderTimeControl(day, 'open', t('opensAt'))}
                <Text style={styles.timeSeparator}>–</Text>
                {renderTimeControl(day, 'close', t('closesAt'))}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  dayRow: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.md,
  },
  dayHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  dayName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '800',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  closedToggle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  closedLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  timesRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  timeGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  timeLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  timeInput: {
    backgroundColor: colors.surface,
    borderColor: colors.primaryBorder,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    minWidth: 72,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    textAlign: 'center',
  },
  timeSeparator: {
    color: colors.textMuted,
    fontSize: 15,
  },
});
