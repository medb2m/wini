import { useState, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useI18n } from '../../i18n/I18nProvider';
import { colors, radius, spacing } from '../../theme';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  rightAccessory?: ReactNode;
};

export function TextField({
  label,
  error,
  containerStyle,
  rightAccessory,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const { isRTL } = useI18n();

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={[styles.label, isRTL && styles.rtlText]}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            isRTL && styles.rtlInput,
            focused && styles.inputFocused,
            error && styles.inputError,
            Boolean(rightAccessory) && styles.inputWithAccessory,
            style,
          ]}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          {...inputProps}
        />
        {rightAccessory ? (
          <View style={[styles.rightAccessory, isRTL && styles.rightAccessoryRtl]}>{rightAccessory}</View>
        ) : null}
      </View>
      {error ? <Text style={[styles.error, isRTL && styles.rtlText]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 7,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  inputContainer: {
    justifyContent: 'center',
    position: 'relative',
  },
  inputWithAccessory: {
    paddingEnd: 48,
  },
  rightAccessory: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    position: 'absolute',
    right: 4,
    width: 44,
  },
  rightAccessoryRtl: {
    left: 4,
    right: undefined,
  },
  inputFocused: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  inputError: {
    borderColor: colors.primaryDark,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  rtlInput: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  error: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '600',
  },
});
