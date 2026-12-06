'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import {
  PRODUCTS,
  clampSliderPercent,
  type ProductId,
} from '@/lib/products';

interface ResultsComparisonSectionProps {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

function drawSkinPortrait(
  canvas: HTMLCanvasElement,
  productId: ProductId,
  variant: 'before' | 'after',
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Clean north-facing window studio wall backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#dddbe0');
  bg.addColorStop(0.55, '#d2cfd6');
  bg.addColorStop(1, '#c4c0c9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle shoulder/neck silhouette at bottom-right
  ctx.fillStyle = variant === 'after' ? '#cfa48e' : '#c69983';
  ctx.beginPath();
  ctx.moveTo(w * 0.56, h * 0.85);
  ctx.quadraticCurveTo(w * 0.62, h * 0.94, w * 0.58, h);
  ctx.lineTo(w, h);
  ctx.lineTo(w, h * 0.82);
  ctx.closePath();
  ctx.fill();

  // Natural profile face contour (forehead -> nose bridge -> cheek -> jawline)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.44, 0);
  ctx.bezierCurveTo(w * 0.34, h * 0.16, w * 0.32, h * 0.25, w * 0.31, h * 0.32); // brow
  ctx.bezierCurveTo(w * 0.27, h * 0.38, w * 0.23, h * 0.46, w * 0.26, h * 0.51); // nose tip
  ctx.bezierCurveTo(w * 0.29, h * 0.54, w * 0.29, h * 0.60, w * 0.28, h * 0.65); // upper lip
  ctx.bezierCurveTo(w * 0.29, h * 0.72, w * 0.32, h * 0.81, w * 0.39, h * 0.88); // chin
  ctx.bezierCurveTo(w * 0.48, h * 0.95, w * 0.60, h * 0.98, w * 0.74, h);
  ctx.lineTo(w, h);
  ctx.lineTo(w, 0);
  ctx.closePath();

  // Subsurface multi-stop skin gradient
  const skinBase = ctx.createRadialGradient(
    w * 0.52,
    h * 0.46,
    w * 0.04,
    w * 0.54,
    h * 0.52,
    w * 0.52,
  );
  if (variant === 'after') {
    skinBase.addColorStop(0, '#f3d4c0');
    skinBase.addColorStop(0.38, '#e4ba9f');
    skinBase.addColorStop(0.75, '#ce9d82');
    skinBase.addColorStop(1, '#b17e66');
  } else {
    skinBase.addColorStop(0, '#ebd0be');
    skinBase.addColorStop(0.38, '#d8b097');
    skinBase.addColorStop(0.75, '#c29279');
    skinBase.addColorStop(1, '#a6745e');
  }
  ctx.fillStyle = skinBase;
  ctx.fill();
  ctx.clip();

  // Natural cheek & temple window bounce light
  const cheekGlow = ctx.createRadialGradient(
    w * 0.47,
    h * 0.52,
    6,
    w * 0.47,
    h * 0.52,
    w * 0.22,
  );
  cheekGlow.addColorStop(
    0,
    variant === 'after' ? 'rgba(255, 246, 238, 0.55)' : 'rgba(255, 238, 224, 0.2)',
  );
  cheekGlow.addColorStop(1, 'rgba(255, 238, 224, 0)');
  ctx.fillStyle = cheekGlow;
  ctx.fillRect(0, 0, w, h);

  // Subtle jaw shadow
  const jawShadow = ctx.createLinearGradient(w * 0.35, h * 0.78, w * 0.68, h * 0.96);
  jawShadow.addColorStop(0, 'rgba(110, 66, 50, 0)');
  jawShadow.addColorStop(1, 'rgba(110, 66, 50, 0.22)');
  ctx.fillStyle = jawShadow;
  ctx.fillRect(0, 0, w, h);

  // Condition-specific Day 1 vs Week 6 natural skin characteristics
  if (variant === 'before') {
    if (productId === 'vitamin-c') {
      const spots = [
        [0.43, 0.54, 16, 0.17],
        [0.50, 0.58, 12, 0.15],
        [0.46, 0.49, 20, 0.13],
        [0.55, 0.54, 14, 0.15],
        [0.39, 0.61, 11, 0.14],
      ];
      spots.forEach(([sx, sy, sr, op]) => {
        const g = ctx.createRadialGradient(w * sx, h * sy, 1, w * sx, h * sy, sr);
        g.addColorStop(0, `rgba(142, 86, 62, ${op})`);
        g.addColorStop(1, 'rgba(142, 86, 62, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    } else if (productId === 'niacinamide' || productId === 'rose-barrier') {
      const flush = ctx.createRadialGradient(
        w * 0.45,
        h * 0.56,
        10,
        w * 0.45,
        h * 0.56,
        w * 0.18,
      );
      flush.addColorStop(0, 'rgba(196, 82, 82, 0.26)');
      flush.addColorStop(1, 'rgba(196, 82, 82, 0)');
      ctx.fillStyle = flush;
      ctx.fillRect(0, 0, w, h);
    } else if (productId === 'retinol') {
      ctx.strokeStyle = 'rgba(126, 78, 62, 0.3)';
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.47, h * (0.37 + i * 0.022));
        ctx.quadraticCurveTo(
          w * 0.53,
          h * (0.38 + i * 0.028),
          w * 0.58,
          h * (0.36 + i * 0.038),
        );
        ctx.stroke();
      }
    } else {
      const dull = ctx.createRadialGradient(w * 0.46, h * 0.54, 8, w * 0.46, h * 0.54, w * 0.2);
      dull.addColorStop(0, 'rgba(130, 88, 70, 0.14)');
      dull.addColorStop(1, 'rgba(130, 88, 70, 0)');
      ctx.fillStyle = dull;
      ctx.fillRect(0, 0, w, h);
    }
  } else {
    const dew = ctx.createRadialGradient(
      w * 0.46,
      h * 0.50,
      4,
      w * 0.46,
      h * 0.50,
      w * 0.14,
    );
    dew.addColorStop(0, 'rgba(255, 252, 246, 0.46)');
    dew.addColorStop(1, 'rgba(255, 252, 246, 0)');
    ctx.fillStyle = dew;
    ctx.fillRect(0, 0, w, h);
  }

  // Natural skin pores & film grain
  let seed = 4242;
  for (let i = 0; i < 1200; i++) {
    seed = (seed * 16807) % 2147483647;
    const px = w * 0.25 + (seed % Math.floor(w * 0.55));
    seed = (seed * 16807) % 2147483647;
    const py = h * 0.12 + (seed % Math.floor(h * 0.78));
    ctx.fillStyle =
      variant === 'before'
        ? 'rgba(112, 72, 58, 0.065)'
        : 'rgba(112, 72, 58, 0.032)';
    ctx.fillRect(px, py, 1.5, 1.5);
  }

  // Natural softly shaded eyebrow
  ctx.strokeStyle = 'rgba(42, 31, 28, 0.85)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.34, h * 0.28);
  ctx.quadraticCurveTo(w * 0.43, h * 0.24, w * 0.54, h * 0.27);
  ctx.stroke();

  // Closed eye fold & natural lashes
  ctx.strokeStyle = 'rgba(110, 68, 54, 0.4)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(w * 0.35, h * 0.36);
  ctx.quadraticCurveTo(w * 0.43, h * 0.33, w * 0.50, h * 0.37);
  ctx.stroke();

  ctx.strokeStyle = '#251c19';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(w * 0.35, h * 0.37);
  ctx.quadraticCurveTo(w * 0.42, h * 0.395, w * 0.49, h * 0.375);
  ctx.stroke();

  // Subtle lip tint
  ctx.fillStyle = 'rgba(176, 108, 96, 0.42)';
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h * 0.67);
  ctx.quadraticCurveTo(w * 0.34, h * 0.66, w * 0.37, h * 0.685);
  ctx.quadraticCurveTo(w * 0.33, h * 0.715, w * 0.285, h * 0.705);
  ctx.closePath();
  ctx.fill();

  // Ear contour
  ctx.fillStyle = '#c89b84';
  ctx.beginPath();
  ctx.ellipse(w * 0.68, h * 0.50, 24, 50, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110, 68, 54, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.68, h * 0.50, 14, -1.2, 1.8);
  ctx.stroke();

  // Swept dark hair with soft edge
  const hairGrad = ctx.createLinearGradient(w * 0.58, 0, w * 0.95, h);
  hairGrad.addColorStop(0, '#2a2220');
  hairGrad.addColorStop(1, '#161214');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.55, 0);
  ctx.quadraticCurveTo(w * 0.76, h * 0.18, w * 0.72, h * 0.52);
  ctx.quadraticCurveTo(w * 0.71, h * 0.76, w * 0.84, h);
  ctx.lineTo(w, h);
  ctx.lineTo(w, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export default function ResultsComparisonSection({
  activeIndex,
  onSelectIndex,
}: ResultsComparisonSectionProps) {
  const [sliderPercent, setSliderPercent] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);
  const beforeCanvasRef = useRef<HTMLCanvasElement>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(false);

  const activeProduct = PRODUCTS[activeIndex];

  useEffect(() => {
    if (beforeCanvasRef.current) {
      drawSkinPortrait(beforeCanvasRef.current, activeProduct.id, 'before');
    }
    if (afterCanvasRef.current) {
      drawSkinPortrait(afterCanvasRef.current, activeProduct.id, 'after');
    }
  }, [activeProduct.id]);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPercent(clampSliderPercent(pct));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <section
      id="results"
      data-testid="results-section"
      className="w-full bg-[#faf9fc] py-20 md:py-28 border-t border-[#141418]/8"
    >
      <div className="max-w-[1320px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
        {/* Left Column */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-[#141418]/50 uppercase mb-4">
              Results
            </p>
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#141418] mb-5 text-balance">
              Six weeks, no filter.
            </h2>
            <p className="text-sm md:text-base text-[#141418]/70 leading-relaxed max-w-md mb-8">
              Same window light, same camera, nothing retouched. Drag the line
              to compare day one with week six.
            </p>

            {/* Product filter tabs */}
            <div className="flex flex-wrap items-center gap-1.5 mb-8">
              {PRODUCTS.map((p, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectIndex(idx)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#141418] text-white'
                        : 'bg-[#141418]/5 text-[#141418]/70 hover:text-[#141418] hover:bg-[#141418]/10'
                    }`}
                  >
                    {p.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-6 border-t border-[#141418]/12">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#141418]/50 uppercase mb-1">
              Same light · Week 6
            </p>
            <p className="text-lg md:text-xl font-semibold text-[#141418]">
              {activeProduct.resultHeadline}
            </p>
            <p className="mt-1 font-mono text-xs text-[#141418]/65 tabular-nums">
              {activeProduct.resultMetric}
            </p>
          </div>
        </div>

        {/* Right Column: Interactive Before / After Slider */}
        <div className="lg:col-span-7 flex flex-col">
          <div
            ref={stageRef}
            data-testid="comparison-stage"
            data-slider-percent={sliderPercent}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative w-full h-[380px] sm:h-[460px] lg:h-full min-h-[420px] overflow-hidden select-none cursor-ew-resize bg-[#d4d0d6] border border-[#141418]/10"
          >
            {/* Base layer: Week 6 (After) */}
            <canvas
              ref={afterCanvasRef}
              width={720}
              height={540}
              className="absolute inset-0 w-full h-full object-cover"
              aria-label={`Week 6 unretouched result for ${activeProduct.name}`}
            />

            {/* Clipped top layer: Day 1 (Before) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPercent}% 0 0)` }}
            >
              <canvas
                ref={beforeCanvasRef}
                width={720}
                height={540}
                className="w-full h-full object-cover"
                aria-label={`Day 1 baseline for ${activeProduct.name}`}
              />
            </div>

            {/* Subtle top corner day labels */}
            <span className="pointer-events-none absolute top-4 left-4 font-mono text-[11px] tracking-[0.14em] uppercase text-[#141418]/75 bg-white/80 px-2.5 py-1">
              Day 1
            </span>
            <span className="pointer-events-none absolute top-4 right-4 font-mono text-[11px] tracking-[0.14em] uppercase text-[#141418]/75 bg-white/80 px-2.5 py-1">
              Week 6
            </span>

            {/* Vertical Divider & Drag Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 w-px bg-white/90 shadow-xs"
              style={{ left: `${sliderPercent}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#141418] shadow-md flex items-center justify-center border border-[#141418]/15">
                <MoveHorizontal className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Keyboard-accessible range slider control */}
          <div className="mt-3 flex items-center justify-between gap-4">
            <label
              htmlFor="results-slider-range"
              className="font-mono text-xs text-[#141418]/60 whitespace-nowrap"
            >
              Compare Day 1 / Week 6
            </label>
            <input
              id="results-slider-range"
              type="range"
              min={4}
              max={96}
              value={sliderPercent}
              onChange={(e) =>
                setSliderPercent(clampSliderPercent(Number(e.target.value)))
              }
              aria-label="Compare Day 1 and Week 6 results"
              className="w-44 accent-[#141418] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
