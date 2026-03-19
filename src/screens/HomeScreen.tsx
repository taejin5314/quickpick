import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { CATEGORIES } from '../constants/categories';
import { Category } from '../types';
import { RootTabParamList } from '../types/navigation';
import { colors } from '../constants/colors';
import { shadows } from '../constants/spacing';
import { serifFont } from '../constants/typography';

type HomeNav = BottomTabNavigationProp<RootTabParamList, 'HomeTab'>;

export function HomeScreen() {
  const navigation = useNavigation<HomeNav>();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand header */}
        <View style={styles.brand}>
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>QP</Text>
          </View>
          <Text style={styles.brandName}>QuickPick</Text>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.headline}>Stop browsing.</Text>
          <Text style={[styles.headline, styles.headlineItalic]}>Start deciding.</Text>

          <Text style={styles.subtitle}>
            QuickPick surfaces the best options near you so you can choose and move on.
          </Text>

          {/* CTA */}
          <TouchableOpacity
            style={styles.cta}
            onPress={() => navigation.navigate('FoodTab')}
            activeOpacity={0.9}
          >
            <Text style={styles.ctaText}>Find food near me</Text>
            <Feather name="arrow-right" size={16} color={colors.white} />
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={styles.categoriesSection}>
          <Text style={styles.categoriesLabel}>Decide on anything</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                onPress={() => {
                  if (cat.available) navigation.navigate('FoodTab');
                }}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function CategoryCard({ category, onPress }: { category: Category; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.catCard, !category.available && styles.catCardDisabled]}
      onPress={category.available ? onPress : undefined}
      activeOpacity={category.available ? 0.85 : 1}
    >
      <Text style={styles.catEmoji}>{category.emoji}</Text>
      <View>
        <Text style={[styles.catLabel, !category.available && styles.catLabelDisabled]}>
          {category.label}
        </Text>
        {!category.available && (
          <Text style={styles.catSoon}>Coming soon</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },

  // Brand
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 4,
    gap: 10,
  },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  brandName: {
    fontFamily: serifFont,
    fontSize: 22,
    fontWeight: '600',
    color: colors.ink,
    letterSpacing: 0.2,
  },

  // Hero
  hero: {
    paddingHorizontal: 20,
    paddingTop: 36,
    paddingBottom: 40,
  },
  headline: {
    fontFamily: serifFont,
    fontSize: 46,
    color: colors.ink,
    lineHeight: 52,
    letterSpacing: -1,
  },
  headlineItalic: {
    fontStyle: 'italic',
    color: colors.forest,
    marginBottom: 18,
  },
  subtitle: {
    fontSize: 15,
    color: colors.inkMuted,
    lineHeight: 23,
    marginBottom: 28,
    maxWidth: 300,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.forest,
    paddingVertical: 15,
    paddingHorizontal: 28,
    borderRadius: 16,
    alignSelf: 'flex-start',
    ...shadows.cardHover,
  },
  ctaText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },

  // Categories
  categoriesSection: {
    paddingHorizontal: 20,
  },
  categoriesLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.inkFaint,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 14,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catCard: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 14,
    ...shadows.card,
  },
  catCardDisabled: {
    opacity: 0.55,
  },
  catEmoji: {
    fontSize: 22,
  },
  catLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  catLabelDisabled: {
    color: colors.inkMuted,
  },
  catSoon: {
    fontSize: 10,
    color: colors.inkFaint,
    marginTop: 1,
  },
});
