'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  PRODUCTS,
  calculateCartTotals,
  getNextIndex,
  getPrevIndex,
  type CartItem,
  type ProductId,
  type ProductSpec,
} from '@/lib/products';
import HeroShelf3D from './HeroShelf3D';
import BackLabelSection from './BackLabelSection';
import LineupSection from './LineupSection';
import ResultsComparisonSection from './ResultsComparisonSection';
import BundleAndFooterSection from './BundleAndFooterSection';
import BagDrawer from './BagDrawer';

export default function DewlyLanding() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isUnboxed, setIsUnboxed] = useState(false);
  const [bagItems, setBagItems] = useState<CartItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);

  const handleSelectIndex = useCallback((idx: number) => {
    setActiveIndex(idx);
    setIsUnboxed(false);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => getPrevIndex(prev, PRODUCTS.length));
    setIsUnboxed(false);
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => getNextIndex(prev, PRODUCTS.length));
    setIsUnboxed(false);
  }, []);

  const handleToggleUnbox = useCallback(() => {
    setIsUnboxed((prev) => !prev);
  }, []);

  const handleAddToBag = useCallback((product: ProductSpec) => {
    setBagItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    setBagOpen(true);
  }, []);

  const handleAddBundleToBag = useCallback((productIds: ProductId[]) => {
    setBagItems((prev) => {
      const next = [...prev];
      productIds.forEach((id) => {
        const idx = next.findIndex((item) => item.productId === id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({ productId: id, quantity: 1 });
        }
      });
      return next;
    });
    setBagOpen(true);
  }, []);

  const handleUpdateQty = useCallback((productId: ProductId, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((productId: ProductId) => {
    setBagItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const handleSelectAndScrollTop = useCallback((idx: number) => {
    setActiveIndex(idx);
    setIsUnboxed(false);
    const el = document.getElementById('shop');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Optional keyboard navigation on hero shelf
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (window.scrollY > window.innerHeight * 0.6) return;
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const { totalUnits } = calculateCartTotals(bagItems);

  return (
    <main className="min-h-screen w-full flex flex-col">
      <HeroShelf3D
        activeIndex={activeIndex}
        isUnboxed={isUnboxed}
        onSelectIndex={handleSelectIndex}
        onPrev={handlePrev}
        onNext={handleNext}
        onToggleUnbox={handleToggleUnbox}
        onAddToBag={handleAddToBag}
        bagCount={totalUnits}
        onOpenBag={() => setBagOpen(true)}
      />

      <BackLabelSection
        activeIndex={activeIndex}
        onSelectIndex={handleSelectIndex}
      />

      <LineupSection
        activeIndex={activeIndex}
        onSelectAndScroll={handleSelectAndScrollTop}
        onAddToBag={handleAddToBag}
      />

      <ResultsComparisonSection
        activeIndex={activeIndex}
        onSelectIndex={handleSelectIndex}
      />

      <BundleAndFooterSection onAddBundleToBag={handleAddBundleToBag} />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
        onQuickAddFirst={() => handleAddToBag(PRODUCTS[0])}
      />
    </main>
  );
}
