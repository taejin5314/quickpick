import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';

type BadgeVariant = 'default' | 'green' | 'open' | 'closed' | 'gold';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  default: { bg: colors.surface3, text: colors.inkMuted },
  green: { bg: colors.forestLight, text: colors.forest },
  open: { bg: colors.openBg, text: colors.open },
  closed: { bg: colors.closedBg, text: colors.closed },
  gold: { bg: '#FEF9EE', text: colors.gold },
};

export const Badge = memo(function Badge({ label, variant = 'default' }: BadgeProps) {
  const { bg, text } = variantStyles[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
});
