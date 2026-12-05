import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../../theme';

type BadgeTone = 'primary' | 'dark' | 'neutral' | 'soft';

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
};

export function Badge({ label, tone = 'primary', style }: BadgeProps) {
  return (
    <View style={[styles.badge, containerTones[tone], style]}>
      <Text style={[styles.label, textTones[tone]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    borderRadius: radius.full,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: -0.1,
  },
});

const containerTones = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
  },
  dark: {
    backgroundColor: colors.primaryDark,
  },
  neutral: {
    backgroundColor: '#6b7280',
  },
  soft: {
    backgroundColor: colors.primarySoft,
  },
});

const textTones = StyleSheet.create({
  primary: {
    color: colors.white,
  },
  dark: {
    color: colors.white,
  },
  neutral: {
    color: colors.white,
  },
  soft: {
    color: colors.primary,
  },
});
