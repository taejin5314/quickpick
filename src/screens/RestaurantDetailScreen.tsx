import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { FoodStackParamList } from '../types/navigation';
import { useSaved } from '../context/SavedContext';
import { useDecision } from '../context/DecisionContext';
import { Badge } from '../components/ui/Badge';
import { formatDistance, formatReviewCount, priceSymbol } from '../utils/format';
import { colors } from '../constants/colors';
import { shadows } from '../constants/spacing';
import { serifFont } from '../constants/typography';

// This screen is reachable from both FoodStack and SavedStack.
// Because the params shape is identical we can use either param list type.
type Props = NativeStackScreenProps<FoodStackParamList, 'RestaurantDetail'>;

const HERO_BG: Record<string, string> = {
  Korean: '#FFF0ED',
  Japanese: '#FFF0F8',
  Italian: '#EDF7EF',
  Chinese: '#FFF5E6',
  American: '#FFFBEA',
  French: '#EDF0FF',
  Vietnamese: '#EDFAF3',
  Thai: '#FFFBEA',
  Taiwanese: '#EDF6FF',
  Healthy: '#EDF7ED',
  'Korean BBQ': '#FFF2ED',
};

// Accent circle color derived from hero bg — just a shade deeper
const HERO_CIRCLE: Record<string, string> = {
  Korean: '#FFCFC7',
  Japanese: '#FFCCEE',
  Italian: '#C3E8CA',
  Chinese: '#FFE1B0',
  American: '#FFEDAA',
  French: '#C8D1FF',
  Vietnamese: '#ABEBD4',
  Thai: '#FFEDAA',
  Taiwanese: '#B3DCFF',
  Healthy: '#B8E8B8',
  'Korean BBQ': '#FFCDB3',
};

export function RestaurantDetailScreen({ route, navigation }: Props) {
  const { restaurant: r } = route.params;
  const { isSaved, toggleSave } = useSaved();
  const { isPicked, setCurrentPick, clearPick } = useDecision();
  const saved = isSaved(r.id);
  const picked = isPicked(r.id);
  const heroBg = HERO_BG[r.cuisine] ?? '#F5F4F0';
  const heroCircle = HERO_CIRCLE[r.cuisine] ?? '#E0DDD6';

  const allPhotos = r.photoUrls ?? (r.imageUrl ? [r.imageUrl] : []);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const photos = allPhotos.filter(u => !failedUrls.has(u));
  const hasPhotos = photos.length > 0;
  const [activePhoto, setActivePhoto] = useState(0);
  const photoListRef = useRef<FlatList>(null);

  const screenW = Dimensions.get('window').width;
  const HERO_HEIGHT = hasPhotos ? 280 : 210;

  const priceSub = ['Budget', 'Moderate', 'Upscale', 'Fine dining'][r.priceLevel - 1];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} bounces>
        {/* ── Hero ── */}
        {hasPhotos ? (
          <View style={{ height: HERO_HEIGHT }}>
            <FlatList
              ref={photoListRef}
              data={photos}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, i) => String(i)}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / screenW);
                setActivePhoto(idx);
              }}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item }}
                  style={{ width: screenW, height: HERO_HEIGHT }}
                  resizeMode="cover"
                  onError={() => setFailedUrls(prev => new Set(prev).add(item))}
                />
              )}
            />
            {/* Gradient overlay at bottom for readability */}
            <View style={styles.photoGradient} pointerEvents="none" />

            {/* Photo dots */}
            {photos.length > 1 && (
              <View style={styles.photoDots}>
                {photos.map((_, i) => (
                  <View
                    key={i}
                    style={[styles.photoDot, i === activePhoto && styles.photoDotActive]}
                  />
                ))}
              </View>
            )}

            {/* Badge overlay */}
            <View style={styles.heroBottom}>
              <Badge label={r.cuisine} variant="default" />
              {r.isChain && <><View style={{ width: 6 }} /><Badge label="Chain" variant="default" /></>}
            </View>

            {/* Back button */}
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="arrow-left" size={18} color={colors.ink} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.hero, { backgroundColor: heroBg, height: HERO_HEIGHT }]}>
            <View style={[styles.deco, styles.deco1, { backgroundColor: heroCircle }]} />
            <View style={[styles.deco, styles.deco2, { backgroundColor: heroCircle }]} />
            <View style={[styles.deco, styles.deco3, { backgroundColor: heroCircle }]} />

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="arrow-left" size={18} color={colors.ink} />
            </TouchableOpacity>

            <View style={styles.heroBottom}>
              <Badge label={r.cuisine} variant="default" />
              {r.isChain && <><View style={{ width: 6 }} /><Badge label="Chain" variant="default" /></>}
            </View>
          </View>
        )}

        <View style={styles.body}>
          {/* ── Title + save ── */}
          <View style={styles.titleRow}>
            <Text style={styles.title}>{r.name}</Text>
            <TouchableOpacity
              style={[styles.saveBtn, saved && styles.saveBtnActive]}
              onPress={() => toggleSave(r.id)}
              activeOpacity={0.85}
            >
              <Feather name="bookmark" size={15} color={saved ? colors.white : colors.inkMuted} />
              <Text style={[styles.saveBtnText, saved && styles.saveBtnTextSaved]}>
                {saved ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* ── Quick info row ── */}
          <View style={styles.quickInfo}>
            <Feather name="star" size={14} color={colors.gold} />
            <Text style={styles.quickInfoBold}>{r.rating.toFixed(1)}</Text>
            <Text style={styles.quickInfoMuted}>({formatReviewCount(r.reviewCount)})</Text>
            <Text style={styles.quickInfoDot}>·</Text>
            <Text style={styles.quickInfoMuted}>{formatDistance(r.distanceKm)}</Text>
            <Text style={styles.quickInfoDot}>·</Text>
            <Text style={styles.quickInfoBold}>{priceSymbol(r.priceLevel)}</Text>
            <Text style={styles.quickInfoMuted}>{priceSub}</Text>
            <Text style={styles.quickInfoDot}>·</Text>
            <Badge
              label={r.isOpenNow ? 'Open' : 'Closed'}
              variant={r.isOpenNow ? 'open' : 'closed'}
            />
          </View>

          {/* ── Tags ── */}
          {r.tags.length > 0 && (
            <View style={styles.tags}>
              {r.tags.map((tag) => (
                <Badge key={tag} label={tag} variant="green" />
              ))}
            </View>
          )}

          {/* ── Why QuickPick — elevated, above description ── */}
          <View style={styles.reasonBlock}>
            <View style={styles.reasonHeader}>
              <View style={styles.reasonAccent} />
              <Text style={styles.reasonTitle}>Why QuickPick chose this</Text>
            </View>
            <Text style={styles.reasonText}>{r.recommendationReason}</Text>
          </View>

          {/* ── About ── */}
          <View style={styles.aboutSection}>
            <Text style={styles.aboutLabel}>About this place</Text>
            <Text style={styles.description}>{r.description}</Text>
          </View>

          {/* ── Details grid ── */}
          <View style={styles.detailsSection}>
            <DetailRow icon="map-pin" label="Distance" value={`${formatDistance(r.distanceKm)} from you`} />
            <DetailRow icon="star" label="Rating" value={`${r.rating.toFixed(1)} from ${formatReviewCount(r.reviewCount)} reviews`} />
            <DetailRow icon="tag" label="Price" value={`${priceSymbol(r.priceLevel)} · ${priceSub}`} />
            {r.address && <DetailRow icon="navigation" label="Address" value={r.address} />}
            <DetailRow icon="clock" label="Status" value={r.isOpenNow ? 'Open now' : 'Currently closed'} />
            {r.isChain && <DetailRow icon="grid" label="Type" value="Chain restaurant" />}
          </View>
        </View>
      </ScrollView>

      {/* ── Bottom actions ── */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.secondaryBtn, saved && styles.secondaryBtnSaved]}
          onPress={() => toggleSave(r.id)}
          activeOpacity={0.85}
        >
          <Feather
            name="bookmark"
            size={15}
            color={saved ? colors.forest : colors.inkMuted}
          />
          <Text style={[styles.secondaryBtnText, saved && styles.secondaryBtnTextSaved]}>
            {saved ? '✓ Saved' : 'Decide later'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, picked ? styles.pickedBtn : styles.primaryBtn]}
          onPress={() => picked ? clearPick() : setCurrentPick(r.id)}
          activeOpacity={0.9}
        >
          <Feather name={picked ? 'check-circle' : 'zap'} size={15} color={colors.white} />
          <Text style={styles.primaryBtnText}>{picked ? "Your pick ✓" : 'Pick this'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function DetailRow({ icon, label, value }: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  value: string;
}) {
  return (
    <View style={detailRowStyles.row}>
      <Feather name={icon} size={14} color={colors.inkFaint} style={detailRowStyles.icon} />
      <Text style={detailRowStyles.label}>{label}</Text>
      <Text style={detailRowStyles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { flex: 1 },

  // Hero (fallback — no photos)
  hero: {
    overflow: 'hidden',
  },
  deco: {
    position: 'absolute',
    borderRadius: 999,
  },
  deco1: { width: 200, height: 200, right: -70, top: -70 },
  deco2: { width: 130, height: 130, right: 10, top: 40 },
  deco3: { width: 80, height: 80, right: 100, top: 90, opacity: 0.6 },
  backBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 54 : 16,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    ...shadows.card,
  },
  heroBottom: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Photo carousel overlay
  photoGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: 'transparent',
    // Use a solid semi-transparent overlay since LinearGradient requires expo-linear-gradient
    borderTopWidth: 0,
  },
  photoDots: {
    position: 'absolute',
    bottom: 42,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  photoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  photoDotActive: {
    backgroundColor: '#fff',
    width: 18,
  },

  // Body
  body: { padding: 20 },

  // Title
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  title: {
    fontFamily: serifFont,
    fontSize: 28,
    color: colors.ink,
    lineHeight: 34,
    flex: 1,
    letterSpacing: -0.5,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.surface3,
    flexShrink: 0,
    marginTop: 5,
  },
  saveBtnActive: { backgroundColor: colors.forest },
  saveBtnText: { fontSize: 13, fontWeight: '500', color: colors.inkMuted },
  saveBtnTextSaved: { color: colors.white },

  // Quick info row
  quickInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 14,
  },
  quickInfoBold: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  quickInfoMuted: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  quickInfoDot: {
    fontSize: 13,
    color: colors.inkFaint,
  },

  // Tags
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },

  // Why QuickPick block
  reasonBlock: {
    backgroundColor: colors.forestLight,
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: `${colors.forest}20`,
    marginBottom: 18,
  },
  reasonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 7,
  },
  reasonAccent: {
    width: 3,
    height: 14,
    borderRadius: 2,
    backgroundColor: colors.forest,
  },
  reasonTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.forest,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  reasonText: {
    fontSize: 14,
    color: colors.forestMid,
    lineHeight: 21,
  },

  // About section
  aboutSection: {
    marginBottom: 18,
  },
  aboutLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.inkFaint,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: colors.inkMuted,
    lineHeight: 24,
  },

  // Details section
  detailsSection: {
    backgroundColor: colors.surface2,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 4,
    paddingHorizontal: 14,
    marginBottom: 8,
  },

  // Actions
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryBtn: {
    flex: 2,
    backgroundColor: colors.forest,
  },
  pickedBtn: {
    flex: 2,
    backgroundColor: colors.forestMid,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryBtnSaved: {
    borderColor: colors.forestLight,
    backgroundColor: colors.forestLight,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.inkMuted,
  },
  secondaryBtnTextSaved: {
    color: colors.forest,
  },
});

const detailRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  icon: {
    width: 28,
  },
  label: {
    width: 70,
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkFaint,
  },
  value: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
  },
});
