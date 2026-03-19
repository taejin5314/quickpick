import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FilterState, PriceLevel } from '../../types';
import { PRICE_LABELS } from '../../utils/filters';
import { colors } from '../../constants/colors';

interface FilterBarProps {
  filters: FilterState;
  activeCount: number;
  onToggleOpenNow: () => void;
  onToggleHideChains: () => void;
  onTogglePriceLevel: (level: PriceLevel) => void;
  onOpenSheet: () => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  activeCount,
  onToggleOpenNow,
  onToggleHideChains,
  onTogglePriceLevel,
  onOpenSheet,
  onReset,
}: FilterBarProps) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Expand filters button */}
        <TouchableOpacity
          style={[styles.chip, styles.filterBtn, activeCount > 0 && styles.filterBtnActive]}
          onPress={onOpenSheet}
          activeOpacity={0.8}
        >
          <Feather
            name="sliders"
            size={13}
            color={activeCount > 0 ? colors.white : colors.inkMuted}
          />
          <Text style={[styles.chipText, activeCount > 0 && styles.chipTextActive]}>
            {' '}Filters
          </Text>
          {activeCount > 0 && (
            <View style={styles.countBubble}>
              <Text style={styles.countText}>{activeCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.divider} />

        {/* Open now */}
        <TouchableOpacity
          style={[styles.chip, filters.openNow && styles.chipActive]}
          onPress={onToggleOpenNow}
          activeOpacity={0.8}
        >
          <Text style={[styles.chipText, filters.openNow && styles.chipTextActive]}>Open now</Text>
        </TouchableOpacity>

        {/* No chains */}
        <TouchableOpacity
          style={[styles.chip, filters.hideChains && styles.chipActive]}
          onPress={onToggleHideChains}
          activeOpacity={0.8}
        >
          <Text style={[styles.chipText, filters.hideChains && styles.chipTextActive]}>No chains</Text>
        </TouchableOpacity>

        {/* Price levels */}
        {([1, 2, 3, 4] as PriceLevel[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.chip, filters.priceLevels.includes(p) && styles.chipActive]}
            onPress={() => onTogglePriceLevel(p)}
            activeOpacity={0.8}
          >
            <Text style={[styles.chipText, filters.priceLevels.includes(p) && styles.chipTextActive]}>
              {PRICE_LABELS[p]}
            </Text>
          </TouchableOpacity>
        ))}

        {/* Reset */}
        {activeCount > 0 && (
          <TouchableOpacity style={styles.resetBtn} onPress={onReset} activeOpacity={0.7}>
            <Text style={styles.resetText}>Reset</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginRight: 7,
  },
  chipActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.inkMuted,
  },
  chipTextActive: {
    color: colors.white,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  countBubble: {
    marginLeft: 5,
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.forest,
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: colors.border,
    marginRight: 7,
  },
  resetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  resetText: {
    fontSize: 12,
    color: colors.inkFaint,
    textDecorationLine: 'underline',
  },
});
