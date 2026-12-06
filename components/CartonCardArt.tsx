'use client';

import React, { useEffect, useRef } from 'react';
import { drawIngredientIllustration } from '@/lib/cartonTextures';
import type { ProductSpec } from '@/lib/products';

interface CartonCardArtProps {
  product: ProductSpec;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function CartonCardArt({
  product,
  size = 'lg',
  className = '',
}: CartonCardArtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    drawIngredientIllustration(ctx, product.id, w / 2, h / 2, size === 'sm' ? 0.52 : 0.9);
  }, [product.id, product.cartonColor, size]);

  if (size === 'sm') {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-between p-1.5 select-none ${className}`}
        style={{ backgroundColor: product.cartonColor }}
      >
        <span className="text-[7px] font-semibold tracking-tight text-[#141418] leading-none">
          dewly
        </span>
        <canvas
          ref={canvasRef}
          width={140}
          height={140}
          className="w-full h-auto max-w-[44px]"
          aria-hidden="true"
        />
        <span className="text-[6px] font-medium text-[#141418]/80 leading-none truncate max-w-full">
          {product.shortName}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4.2] w-full overflow-hidden flex flex-col items-center justify-between px-4 py-5 shadow-sm transition-transform duration-300 ${className}`}
      style={{ backgroundColor: product.cartonColor }}
    >
      {/* Subtle 3D side edge strip on left */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-2 opacity-60"
        style={{ backgroundColor: product.cartonDarkColor }}
      />

      <span className="relative z-10 text-base font-semibold tracking-tight text-[#141418]">
        dewly
      </span>

      <canvas
        ref={canvasRef}
        width={240}
        height={240}
        className="relative z-10 w-28 h-28 object-contain"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full text-center">
        <p className="text-sm font-semibold leading-tight text-[#141418]">
          {product.name}
        </p>
        <div className="mt-2 pt-1.5 border-t border-[#141418]/20">
          <p className="font-mono text-[9px] tracking-[0.14em] text-[#141418]/65 uppercase">
            {product.formatLine.split(' · ')[0]} · {product.formatLine.split(' · ')[1]}
          </p>
        </div>
      </div>
    </div>
  );
}
