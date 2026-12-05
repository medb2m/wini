import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, spacing } from '../../theme';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive';
type ButtonSize = 'small' | 'medium' | 'large';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Button({
  children,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  loading = false,
  leftIcon,
  disabled,
  style,
  textStyle,
  ...pressableProps
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variantOuterStyles[variant],
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...pressableProps}
    >
      {({ pressed }) => (
        <LinearGradient
          colors={pressed && !isDisabled ? pressedGradientColors[variant] : gradientColors[variant]}
          end={{ x: 0.5, y: 1 }}
          start={{ x: 0.5, y: 0 }}
          style={[
            styles.gradient,
            styles[size],
            variantInnerStyles[variant],
            pressed && !isDisabled && pressedInnerStyles[variant],
          ]}
        >
          <View style={styles.content}>
            {loading ? (
              <ActivityIndicator color={loaderColors[variant]} size="small" />
            ) : (
              <>
                {leftIcon}
                <Text style={[styles.text, variantTextStyles[variant], textStyle]}>{children}</Text>
              </>
            )}
          </View>
        </LinearGradient>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
  },
  gradient: {
    alignItems: 'center',
    borderRadius: 8,
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
  },
  small: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  medium: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  large: {
    minHeight: 56,
    paddingHorizontal: spacing.xl,
    paddingVertical: 15,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  pressed: {
    shadowOpacity: 0,
    transform: [{ translateY: 2 }],
  },
  disabled: {
    opacity: 0.48,
    shadowOpacity: 0,
  },
});

const variantOuterStyles = StyleSheet.create({
  primary: {
    elevation: 0,
    shadowOpacity: 0,
  },
  secondary: {
    elevation: 0,
    shadowOpacity: 0,
  },
  tertiary: {
    elevation: 0,
    shadowOpacity: 0,
  },
  destructive: {
    elevation: 0,
    shadowOpacity: 0,
  },
});

const variantInnerStyles = StyleSheet.create({
  primary: {
    borderBottomColor: '#8f001a',
    borderBottomWidth: 3,
    borderTopColor: 'rgba(255,255,255,0.16)',
    borderTopWidth: 1,
  },
  secondary: {
    borderBottomColor: '#e7a5ae',
    borderBottomWidth: 3,
    borderColor: colors.primaryBorder,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopColor: colors.primaryBorder,
    borderTopWidth: 1,
  },
  tertiary: {
    borderBottomWidth: 0,
  },
  destructive: {
    borderBottomColor: '#610013',
    borderBottomWidth: 3,
    borderTopColor: 'rgba(255,255,255,0.12)',
    borderTopWidth: 1,
  },
});

const pressedInnerStyles = StyleSheet.create({
  primary: {
    borderBottomWidth: 1,
  },
  secondary: {
    borderBottomWidth: 1,
  },
  tertiary: {
    borderBottomWidth: 0,
  },
  destructive: {
    borderBottomWidth: 1,
  },
});

const gradientColors: Record<ButtonVariant, readonly [string, string, ...string[]]> = {
  primary: ['#e20d32', '#d90429', '#d90429'],
  secondary: ['#ffffff', '#ffffff', '#fff5f6'],
  tertiary: ['rgba(217,4,41,0.07)', 'rgba(217,4,41,0.04)'],
  destructive: ['#ad0021', '#9f001d', '#9f001d'],
};

const pressedGradientColors: Record<ButtonVariant, readonly [string, string, ...string[]]> = {
  primary: ['#c40024', '#a6001e'],
  secondary: ['#fff1f2', '#ffe0e3'],
  tertiary: ['rgba(217,4,41,0.13)', 'rgba(217,4,41,0.07)'],
  destructive: ['#8f001b', '#6f0014'],
};

const variantTextStyles = StyleSheet.create({
  primary: {
    color: colors.white,
  },
  secondary: {
    color: colors.primary,
  },
  tertiary: {
    color: colors.primary,
  },
  destructive: {
    color: colors.white,
  },
});

const loaderColors: Record<ButtonVariant, string> = {
  primary: colors.white,
  secondary: colors.primary,
  tertiary: colors.primary,
  destructive: colors.white,
};
