import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FilterState, PriceLevel, Restaurant } from '../../types';
import {
  DEFAULT_FILTERS,
  PRICE_LABELS,
  RADIUS_OPTIONS,
  RATING_OPTIONS,
  REVIEW_OPTIONS,
  applyFilters,
} from '../../utils/filters';
import { colors } from '../../constants/colors';
import { shadows } from '../../constants/spacing';
import { Chip } from '../ui/Chip';

interface FilterSheetProps {
  visible: boolean;
  filters: FilterState;
  cuisines: string[];
  allRestaurants: Restaurant[];
  onClose: () => void;
  onApply: (filters: FilterState) => void;
}

export function FilterSheet({
  visible,
  filters,
  cuisines,
  allRestaurants,
  onClose,
  onApply,
}: FilterSheetProps) {
  const [draft, setDraft] = useState<FilterState>(filters);

  // Sync draft when sheet opens with current filters
  useEffect(() => {
    if (visible) setDraft(filters);
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  function update<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function togglePriceLevel(level: PriceLevel) {
    setDraft((prev) => ({
      ...prev,
      priceLevels: prev.priceLevels.includes(level)
        ? prev.priceLevels.filter((l) => l !== level)
        : [...prev.priceLevels, level],
    }));
  }

  function toggleCuisine(cuisine: string) {
    setDraft((prev) => ({
      ...prev,
      cuisines: prev.cuisines.includes(cuisine)
        ? prev.cuisines.filter((c) => c !== cuisine)
        : [...prev.cuisines, cuisine],
    }));
  }

  // Live result count preview based on current draft
  const draftResultCount = useMemo(
    () => applyFilters(allRestaurants, draft).length,
    [allRestaurants, draft],
  );

  function handleApply() {
    onApply(draft);
    onClose();
  }

  function handleReset() {
    setDraft(DEFAULT_FILTERS);
    onApply(DEFAULT_FILTERS);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <TouchableOpacity style={styles.backdropTouch} onPress={onClose} activeOpacity={1} />
        <View style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Filters</Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="x" size={20} color={colors.inkMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Radius */}
            <FilterSection label="Radius">
              <View style={styles.optionRow}>
                {RADIUS_OPTIONS.map((r) => (
                  <Chip
                    key={r}
                    label={r < 1 ? `${r * 1000}m` : `${r}km`}
                    active={draft.radiusKm === r}
                    onPress={() => update('radiusKm', r)}
                  />
                ))}
              </View>
            </FilterSection>

            {/* Min rating */}
            <FilterSection label="Minimum rating">
              <View style={styles.optionRow}>
                {RATING_OPTIONS.map((r) => (
                  <Chip
                    key={r}
                    label={`★ ${r}`}
                    active={draft.minRating === r}
                    onPress={() => update('minRating', r)}
                  />
                ))}
              </View>
            </FilterSection>

            {/* Min reviews */}
            <FilterSection label="Minimum reviews">
              <View style={styles.optionRow}>
                {REVIEW_OPTIONS.map((r) => (
                  <Chip
                    key={r}
                    label={r >= 1000 ? `${r / 1000}k+` : `${r}+`}
                    active={draft.minReviews === r}
                    onPress={() => update('minReviews', r)}
                  />
                ))}
              </View>
            </FilterSection>

            {/* Price */}
            <FilterSection label="Price">
              <View style={styles.optionRow}>
                {([1, 2, 3, 4] as PriceLevel[]).map((p) => (
                  <Chip
                    key={p}
                    label={PRICE_LABELS[p]}
                    active={draft.priceLevels.includes(p)}
                    onPress={() => togglePriceLevel(p)}
                  />
                ))}
              </View>
            </FilterSection>

            {/* Cuisine */}
            {cuisines.length > 0 && (
              <FilterSection label="Cuisine">
                <View style={styles.optionRow}>
                  {cuisines.map((c) => (
                    <Chip
                      key={c}
                      label={c}
                      active={draft.cuisines.includes(c)}
                      onPress={() => toggleCuisine(c)}
                    />
                  ))}
                </View>
              </FilterSection>
            )}

            {/* Toggles */}
            <FilterSection label="Options">
              <ToggleRow
                label="Open now"
                description="Only show places currently open"
                value={draft.openNow}
                onToggle={() => update('openNow', !draft.openNow)}
              />
              <ToggleRow
                label="Hide chains"
                description="Independent restaurants only"
                value={draft.hideChains}
                onToggle={() => update('hideChains', !draft.hideChains)}
              />
            </FilterSection>

            <View style={{ height: 8 }} />
          </ScrollView>

          {/* Footer: result preview + actions */}
          <View style={styles.footer}>
            {/* Live result count */}
            <View style={styles.resultPreview}>
              <Text style={styles.resultPreviewText}>
                {draftResultCount === 0
                  ? 'No matches with these filters'
                  : <><Text style={styles.resultPreviewBold}>{draftResultCount}</Text>{draftResultCount === 1 ? ' place matches' : ' places match'}</>
                }
              </Text>
            </View>

            {/* Buttons */}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.resetBtn} onPress={handleReset} activeOpacity={0.8}>
                <Text style={styles.resetText}>Reset all</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.applyBtn, draftResultCount === 0 && styles.applyBtnDisabled]}
                onPress={handleApply}
                activeOpacity={0.9}
              >
                <Text style={styles.applyText}>
                  {draftResultCount === 0 ? 'No results' : 'Show results'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function FilterSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={sectionStyles.wrapper}>
      <Text style={sectionStyles.label}>{label}</Text>
      {children}
    </View>
  );
}

function ToggleRow({
  label,
  description,
  value,
  onToggle,
}: {
  label: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <TouchableOpacity style={toggleStyles.row} onPress={onToggle} activeOpacity={0.85}>
      <View style={toggleStyles.labelWrap}>
        <Text style={toggleStyles.label}>{label}</Text>
        <Text style={toggleStyles.description}>{description}</Text>
      </View>
      {/* Toggle track */}
      <View style={[toggleStyles.track, value && toggleStyles.trackOn]}>
        {/* Thumb positioned via absolute */}
        <View style={[toggleStyles.thumb, value && toggleStyles.thumbOn]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26,25,22,0.45)',
    justifyContent: 'flex-end',
  },
  backdropTouch: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    ...shadows.modal,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.2,
  },
  content: {
    paddingHorizontal: 20,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  // Footer
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    paddingBottom: 4,
    paddingHorizontal: 20,
  },
  resultPreview: {
    alignItems: 'center',
    marginBottom: 10,
  },
  resultPreviewText: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  resultPreviewBold: {
    fontWeight: '700',
    color: colors.ink,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingBottom: 8,
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  resetText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.inkMuted,
  },
  applyBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.forest,
    alignItems: 'center',
  },
  applyBtnDisabled: {
    backgroundColor: colors.borderStrong,
  },
  applyText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});

const sectionStyles = StyleSheet.create({
  wrapper: {
    paddingTop: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.inkFaint,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
});

const toggleStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  labelWrap: {
    flex: 1,
    paddingRight: 12,
  },
  label: {
    fontSize: 15,
    color: colors.ink,
    fontWeight: '500',
    marginBottom: 1,
  },
  description: {
    fontSize: 12,
    color: colors.inkFaint,
  },
  // Toggle track
  track: {
    width: 44,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surface3,
    flexShrink: 0,
  },
  trackOn: {
    backgroundColor: colors.forest,
  },
  // Thumb uses absolute positioning for reliable cross-platform placement
  thumb: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
    elevation: 2,
  },
  thumbOn: {
    left: 22, // track(44) - thumb(18) - offset(4) = 22
  },
});
