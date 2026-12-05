import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import {
  weekDays,
  type DayHours,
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

function timeToDate(time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return date;
}

function dateToTime(date: Date): string {
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  return `${hours}:${minutes}`;
}

type EditingTarget = {
  day: WeekDay;
  field: 'open' | 'close';
};

type WeeklyHoursEditorProps = {
  schedule: WeeklySchedule;
  onChange: (schedule: WeeklySchedule) => void;
};

export function WeeklyHoursEditor({ schedule, onChange }: WeeklyHoursEditorProps) {
  const [editing, setEditing] = useState<EditingTarget | null>(null);
  const { isRTL, t } = useI18n();

  const updateDay = (day: WeekDay, patch: Partial<DayHours>) => {
    onChange({
      ...schedule,
      [day]: { ...schedule[day], ...patch },
    });
  };

  const onTimePicked = (event: DateTimePickerEvent, date?: Date) => {
    const target = editing;
    setEditing(null);

    if (event.type === 'set' && date && target) {
      updateDay(target.day, { [target.field]: dateToTime(date) });
    }
  };

  const renderTimeControl = (day: WeekDay, field: 'open' | 'close', label: string) => (
    <View style={styles.timeGroup}>
      <Text style={styles.timeLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setEditing({ day, field })}
        style={styles.timeButton}
      >
        <Text style={styles.timeButtonText}>{schedule[day][field]}</Text>
      </Pressable>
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

      {editing ? (
        <DateTimePicker
          is24Hour
          mode="time"
          onChange={onTimePicked}
          value={timeToDate(schedule[editing.day][editing.field])}
        />
      ) : null}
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
  timeButton: {
    backgroundColor: colors.surface,
    borderColor: colors.primaryBorder,
    borderRadius: radius.sm,
    borderWidth: 1,
    minWidth: 64,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  timeButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  timeSeparator: {
    color: colors.textMuted,
    fontSize: 15,
  },
});
