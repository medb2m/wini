import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { matchTunisiaCities } from '../data/tunisiaCities';
import { useI18n } from '../i18n/I18nProvider';
import { colors, radius, spacing } from '../theme';
import { TextField } from './ui';

type CityFieldProps = {
  value: string;
  onChange: (city: string) => void;
};

export function CityField({ value, onChange }: CityFieldProps) {
  const [focused, setFocused] = useState(false);
  const { isRTL, t } = useI18n();

  const suggestions = useMemo(() => matchTunisiaCities(value), [value]);
  const exact = suggestions.length === 1 && suggestions[0].toLowerCase() === value.trim().toLowerCase();

  return (
    <View style={styles.container}>
      <TextField
        autoCapitalize="words"
        autoCorrect={false}
        label={t('cityLabel')}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        placeholder={t('cityPlaceholder')}
        value={value}
      />
      {focused && !exact && suggestions.length > 0 ? (
        <View style={styles.suggestions}>
          {suggestions.map((city) => (
            <Pressable
              key={city}
              onPress={() => {
                onChange(city);
                setFocused(false);
              }}
              style={({ pressed }) => [styles.suggestion, pressed && styles.suggestionPressed]}
            >
              <Text style={[styles.suggestionText, isRTL && styles.rtlText]}>{city}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 10,
  },
  suggestions: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    elevation: 4,
    marginTop: spacing.xs,
    overflow: 'hidden',
    shadowColor: '#1f1f2e',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  suggestion: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  suggestionPressed: {
    backgroundColor: colors.primarySoft,
  },
  suggestionText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
