'use client';

import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  PRODUCTS,
  calculateBundlePreview,
  toggleBundleSelection,
  type ProductId,
} from '@/lib/products';
import CartonCardArt from './CartonCardArt';

interface BundleAndFooterSectionProps {
  onAddBundleToBag: (productIds: ProductId[]) => void;
}

const INFO_COPY: Record<string, { title: string; body: string }> = {
  Shipping: {
    title: 'Shipping',
    body: 'Orders leave our Lisbon studio within 24 hours in FSC-certified recyclable paper mailers. Free tracked delivery on orders over $60.',
  },
  Returns: {
    title: 'Returns & Exchanges',
    body: 'Try any bottle for 30 days. If your skin disagrees, send it back for a full refund — opened or unopened.',
  },
  Questions: {
    title: 'Formulation Questions',
    body: 'Every formula uses one clinical active at its verified effective pH, with zero added fragrance, essential oils, or dyes.',
  },
  Contact: {
    title: 'Contact Lisbon Lab',
    body: 'Studio & Lab: Rua da Prata 184, 1100-420 Lisbon, Portugal. Email: studio@dewly.example',
  },
  'The lab': {
    title: 'The Lab in Lisbon',
    body: 'Small-batch cold-mixing in runs of 400 bottles so actives remain potent without heavy preservatives.',
  },
  Ingredients: {
    title: 'Ingredient Transparency',
    body: 'Every active percentage, solvent, and pH value is printed clearly on the back of the carton.',
  },
  Results: {
    title: 'Six-Week Documentation',
    body: 'All trial photography is captured under fixed north-facing window light at Day 1 and Week 6 with zero retouching.',
  },
  Stockists: {
    title: 'Selected Stockists',
    body: 'Available in Lisbon, Porto, Paris, Copenhagen, and online direct from our laboratory.',
  },
};

export default function BundleAndFooterSection({
  onAddBundleToBag,
}: BundleAndFooterSectionProps) {
  const [selectedIds, setSelectedIds] = useState<ProductId[]>([]);
  const [activeInfoKey, setActiveInfoKey] = useState<string | null>(null);

  const preview = calculateBundlePreview(selectedIds);

  const handleToggle = (id: ProductId) => {
    setSelectedIds((prev) => toggleBundleSelection(prev, id));
  };

  const handleAddBundle = () => {
    if (!preview.isComplete) return;
    onAddBundleToBag(selectedIds);
  };

  const activeInfo = activeInfoKey ? INFO_COPY[activeInfoKey] : null;

  return (
    <div id="info" className="w-full bg-[#111114] text-white">
      {/* Section 5: Any three, 15% off */}
      <section
        data-testid="bundle-section"
        className="max-w-[1320px] mx-auto px-6 md:px-12 pt-20 pb-20 border-b border-white/10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white">
            Any three, 15% off.
          </h2>
          <p className="text-sm text-white/65 tracking-[0.01em]">
            Build a three-step routine and save 15% automatically.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {PRODUCTS.map((product) => {
            const isSelected = selectedIds.includes(product.id);
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => handleToggle(product.id)}
                aria-pressed={isSelected}
                className={`group text-left p-4 border transition-colors flex flex-col items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isSelected
                    ? 'bg-white/12 border-white'
                    : 'bg-white/[0.03] border-white/12 hover:bg-white/[0.07] hover:border-white/30'
                }`}
              >
                <CartonCardArt
                  product={product}
                  size="sm"
                  className="w-20 h-28 shadow-sm"
                />

                <div className="w-full flex items-center justify-between gap-2 pt-1">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/90">
                      {product.shortName}
                    </p>
                    <p className="font-mono text-xs text-white/55 tabular-nums">
                      ${product.price}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                      isSelected
                        ? 'bg-white border-white text-[#111114]'
                        : 'border-white/35 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={!preview.isComplete}
            onClick={handleAddBundle}
            className={`px-6 py-3 text-xs font-medium tracking-[0.12em] uppercase transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              preview.isComplete
                ? 'bg-white text-[#111114] hover:bg-white/90 cursor-pointer'
                : 'bg-white/10 text-white/45 cursor-not-allowed'
            }`}
          >
            {preview.isComplete
              ? `Add 3-piece bundle — $${preview.finalTotal.toFixed(2)}`
              : preview.count === 0
                ? 'Pick 3 items'
                : `Pick ${preview.remaining} more`}
          </button>

          <span
            data-testid="bundle-count"
            className="font-mono text-xs text-white/60 tabular-nums"
          >
            {preview.count} of 3
          </span>

          {preview.isComplete && (
            <span className="font-mono text-xs text-emerald-300 tabular-nums">
              Save ${preview.discountAmount.toFixed(2)} (15% off)
            </span>
          )}
        </div>
      </section>

      {/* Statement Strip */}
      <div className="max-w-[1320px] mx-auto px-6 md:px-12 py-12 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <p className="text-xl md:text-2xl font-medium tracking-tight text-white">
          Skincare that does one thing well.
        </p>
        <div className="flex items-center gap-6 text-xs md:text-sm text-white/60">
          <span>Water from the lab, never a landfill.</span>
          <span className="font-mono text-white tabular-nums">100% FSC</span>
        </div>
      </div>

      {/* Section 6: Architectural Editorial Footer */}
      <footer className="relative overflow-hidden bg-[#f5f3f9] text-[#141418] pt-16 pb-0">
        <div className="max-w-[1320px] mx-auto px-6 md:px-12 grid grid-cols-2 md:grid-cols-4 gap-10 pb-12">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#141418]/45 mb-4">
              Help
            </p>
            <ul className="space-y-2.5 text-sm font-medium text-[#141418]/80">
              {['Shipping', 'Returns', 'Questions', 'Contact'].map((label) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => setActiveInfoKey(label)}
                    className="hover:text-[#141418] hover:underline underline-offset-4 transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#141418]/45 mb-4">
              About
            </p>
            <ul className="space-y-2.5 text-sm font-medium text-[#141418]/80">
              {['The lab', 'Ingredients', 'Results', 'Stockists'].map(
                (label) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => setActiveInfoKey(label)}
                      className="hover:text-[#141418] hover:underline underline-offset-4 transition-colors"
                    >
                      {label}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="col-span-2 flex flex-col justify-between md:items-end text-left md:text-right">
            <div>
              <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#141418]/45 mb-2">
                Lisbon Formulation Studio
              </p>
              <p className="text-sm text-[#141418]/70 max-w-xs">
                Formulated in small runs of 400. Recycled glass and FSC
                paperboard.
              </p>
            </div>
            <p className="mt-6 font-mono text-xs text-[#141418]/45">
              © 2026 dewly. All rights reserved.
            </p>
          </div>
        </div>

        {/* Oversized cropped editorial wordmark at bottom */}
        <div
          aria-hidden="true"
          className="w-full overflow-hidden select-none leading-[0.78] font-semibold tracking-[-0.05em] text-[#141418] px-4 md:px-8 translate-y-[12%]"
          style={{ fontSize: 'clamp(7rem, 26vw, 24rem)' }}
        >
          dewly
        </div>

        {/* Info modal when footer link is clicked */}
        {activeInfo && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="footer-info-title"
            className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
            onClick={() => setActiveInfoKey(null)}
          >
            <div
              className="bg-white text-[#141418] max-w-md w-full p-6 border border-[#141418]/12 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <h3
                  id="footer-info-title"
                  className="text-lg font-semibold text-[#141418]"
                >
                  {activeInfo.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveInfoKey(null)}
                  aria-label="Close details"
                  className="p-1 text-[#141418]/60 hover:text-[#141418]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#141418]/75 leading-relaxed">
                {activeInfo.body}
              </p>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
