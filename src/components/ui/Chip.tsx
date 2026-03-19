import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../../constants/colors';

interface ChipProps {
  label: string;
  active?: boolean;
  onPress: () => void;
}

export const Chip = memo(function Chip({ label, active = false, onPress }: ChipProps) {
  return (
    <TouchableOpacity
      style={[styles.chip, active ? styles.active : styles.inactive]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Text style={[styles.text, active ? styles.activeText : styles.inactiveText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  active: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  inactive: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  text: {
    fontSize: 13,
    fontWeight: '500',
  },
  activeText: {
    color: colors.white,
  },
  inactiveText: {
    color: colors.inkMuted,
  },
});
