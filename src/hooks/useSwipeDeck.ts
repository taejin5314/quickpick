import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScoredRestaurant } from '../types';

const BATCH_SIZE = 10;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeBatch(cards: ScoredRestaurant[], excludeIds: Set<string>): ScoredRestaurant[] {
  return shuffle(cards.filter(c => !excludeIds.has(c.id))).slice(0, BATCH_SIZE);
}

export function useSwipeDeck(allCards: ScoredRestaurant[]) {
  const [currentIndex, setCurrentIndex] = useState(0);
  // likedIds accumulates across batches — never reset on nextBatch
  const [likedIds, setLikedIds] = useState<string[]>([]);
  // passedIds: hidden for the session, cleared on resetDeck
  const [passedIds, setPassedIds] = useState<Set<string>>(new Set());
  // seenIds: tracks cycled batches for Swipe Again
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [batch, setBatch] = useState<ScoredRestaurant[]>([]);
  // prevents isDone from firing before cards are loaded
  const [batchInitialized, setBatchInitialized] = useState(false);

  const allCardsRef = useRef(allCards);
  allCardsRef.current = allCards;
  const batchRef = useRef(batch);
  batchRef.current = batch;
  const seenIdsRef = useRef(seenIds);
  seenIdsRef.current = seenIds;
  const passedIdsRef = useRef(passedIds);
  passedIdsRef.current = passedIds;
  const likedIdsRef = useRef(likedIds);
  likedIdsRef.current = likedIds;

  // Initialize batch once when cards first become available
  useEffect(() => {
    if (allCards.length > 0 && !batchInitialized) {
      setBatch(makeBatch(allCards, new Set()));
      setBatchInitialized(true);
    }
  }, [allCards.length, batchInitialized]);

  const currentCard = batch[currentIndex] ?? null;

  const likedRestaurants = useMemo(
    () => allCards.filter(r => likedIds.includes(r.id)),
    [allCards, likedIds],
  );

  // isDone: only fires after initialization; empty batch = all cards consumed
  const isDone = batchInitialized && currentIndex >= batch.length;

  // canSwipeAgain: are there any cards left after marking current batch as seen?
  const canSwipeAgain = useMemo(() => {
    const batchIds = new Set(batch.map(c => c.id));
    const excludeIds = new Set([...seenIds, ...batchIds, ...passedIds, ...likedIds]);
    return allCards.some(c => !excludeIds.has(c.id));
  }, [allCards, seenIds, batch, passedIds, likedIds]);

  const like = useCallback(() => {
    setLikedIds(prev => {
      const card = batchRef.current[currentIndex];
      if (!card || prev.includes(card.id)) return prev;
      return [...prev, card.id];
    });
    setCurrentIndex(i => i + 1);
  }, [currentIndex]);

  const pass = useCallback(() => {
    const card = batchRef.current[currentIndex];
    if (card) {
      setPassedIds(prev => new Set(prev).add(card.id));
    }
    setCurrentIndex(i => i + 1);
  }, [currentIndex]);

  // Swipe Again — mark batch seen, compute next batch excluding seen+passed+liked
  const nextBatch = useCallback(() => {
    const cards = allCardsRef.current;
    const currentBatch = batchRef.current;
    const passed = passedIdsRef.current;
    const liked = likedIdsRef.current;

    setSeenIds(prev => {
      const nextSeen = new Set(prev);
      currentBatch.forEach(c => nextSeen.add(c.id));

      const excludeAll = new Set([...nextSeen, ...passed, ...liked]);
      const remaining = cards.filter(c => !excludeAll.has(c.id));

      if (remaining.length === 0) {
        // All unseen cards exhausted — reset seenIds, keep passed/liked excluded
        setBatch(makeBatch(cards, new Set([...passed, ...liked])));
        return new Set<string>();
      }
      setBatch(shuffle(remaining).slice(0, BATCH_SIZE));
      return nextSeen;
    });
    setCurrentIndex(0);
    // likedIds intentionally NOT reset — liked cards stay excluded from future batches
  }, []);

  // Filter reset — clears everything including passed cards
  const resetDeck = useCallback(() => {
    setBatch(makeBatch(allCardsRef.current, new Set()));
    setSeenIds(new Set());
    setPassedIds(new Set());
    setCurrentIndex(0);
    setLikedIds([]);
  }, []);

  return {
    currentIndex,
    batch,
    totalCards: batch.length,
    currentCard,
    likedRestaurants,
    isDone,
    canSwipeAgain,
    like,
    pass,
    nextBatch,
    resetDeck,
  };
}
