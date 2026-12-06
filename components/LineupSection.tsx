'use client';

import React from 'react';
import { PRODUCTS, type ProductSpec } from '@/lib/products';
import CartonCardArt from './CartonCardArt';

interface LineupSectionProps {
  activeIndex: number;
  onSelectAndScroll: (index: number) => void;
  onAddToBag: (product: ProductSpec) => void;
}

export default function LineupSection({
  activeIndex,
  onSelectAndScroll,
  onAddToBag,
}: LineupSectionProps) {
  return (
    <section
      id="lineup"
      data-testid="lineup-section"
      className="w-full bg-[#f5f3f9] py-20 md:py-28 border-t border-[#141418]/8"
    >
      <div className="max-w-[1320px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#141418]">
            The five.
          </h2>
          <p className="text-sm md:text-base text-[#141418]/65 max-w-xs leading-relaxed">
            Five essentials, one job each. Start with the one your skin asks
            for.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {PRODUCTS.map((product, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <article
                key={product.id}
                className="group flex flex-col justify-between bg-white/75 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white border border-[#141418]/8"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectAndScroll(idx)}
                    aria-label={`Inspect ${product.name} in 3D`}
                    className="w-full text-left block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141418]"
                  >
                    <CartonCardArt
                      product={product}
                      className="group-hover:scale-[1.015]"
                    />
                  </button>

                  <div className="mt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-[#141418]">
                        {product.name}
                      </h3>
                      {isSelected && (
                        <span className="font-mono text-[10px] tracking-wider uppercase text-[#141418]/50">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs md:text-sm text-[#141418]/65 leading-snug min-h-[2.4rem]">
                      {product.benefit}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#141418]/10 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#141418] tabular-nums">
                    ${product.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToBag(product)}
                    className="px-3 py-1.5 bg-[#141418] hover:bg-[#2a2a32] text-white text-[11px] font-medium tracking-[0.1em] uppercase transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141418]"
                  >
                    Add to bag
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
