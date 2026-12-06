export type ProductId =
  | 'vitamin-c'
  | 'hyaluronic'
  | 'retinol'
  | 'niacinamide'
  | 'rose-barrier';

export interface ProductSpec {
  id: ProductId;
  indexLabel: string;
  shortName: string;
  name: string;
  subtitle: string;
  formatLine: string;
  benefit: string;
  price: number;
  // Palette tokens
  backdropBg: string;
  backdropGlow: string;
  cartonColor: string;
  cartonSideColor: string;
  cartonDarkColor: string;
  accentColor: string;
  bottleTint: string;
  // Back label spec
  activeDose: string;
  skinType: string;
  fragrance: string;
  ph: string;
  madeIn: string;
  howToUse: string;
  barcode: string;
  // Read the back section bullets
  labelHighlights: {
    num: string;
    lead: string;
    detail: string;
  }[];
  // Results section
  resultHeadline: string;
  resultMetric: string;
}

export const PRODUCTS: ProductSpec[] = [
  {
    id: 'vitamin-c',
    indexLabel: '01',
    shortName: 'Vitamin C',
    name: 'Vitamin C Serum',
    subtitle: '15% L-ascorbic + ferulic',
    formatLine: 'SERUM · 30 ML · 1 FL OZ',
    benefit: 'Brightens dull skin and evens tone.',
    price: 34,
    backdropBg: '#f1d6b8',
    backdropGlow: '#f9e7d2',
    cartonColor: '#e2a357',
    cartonSideColor: '#cf8e42',
    cartonDarkColor: '#a66d2a',
    accentColor: '#d94f2b',
    bottleTint: '#b8621b',
    activeDose: '15% L-ascorbic + ferulic',
    skinType: 'Dull, uneven, morning use',
    fragrance: 'None added',
    ph: '3.4',
    madeIn: 'Lisbon, Portugal',
    howToUse:
      'Three drops on dry skin every morning. Wait thirty seconds, then follow with moisturizer and SPF.',
    barcode: '5601928374012',
    labelHighlights: [
      {
        num: '01',
        lead: 'One active, at a dose that works.',
        detail:
          '15% pure L-ascorbic acid stabilized with ferulic. Brightens dull skin and fades sun spots.',
      },
      {
        num: '02',
        lead: 'pH 3.4. Calibrated for absorption.',
        detail:
          'Acidic enough to penetrate cleanly, buffered so it sits comfortably under sunscreen.',
      },
      {
        num: '03',
        lead: 'Nothing added for show.',
        detail: 'No synthetic fragrance, no orange dye, no silicones.',
      },
      {
        num: '04',
        lead: 'Small batches in Lisbon.',
        detail: 'Made in runs of 400 in UV-shielded amber glass, dated by hand.',
      },
      {
        num: '05',
        lead: 'A box that goes back to paper.',
        detail: 'Uncoated FSC board, a recycled glass dropper bottle.',
      },
    ],
    resultHeadline: 'Visibly lighter in 6 weeks',
    resultMetric: '+28% surface luminosity',
  },
  {
    id: 'hyaluronic',
    indexLabel: '02',
    shortName: 'Hyaluronic',
    name: 'Hyaluronic Dew',
    subtitle: '2% multi-weight HA + aloe',
    formatLine: 'GEL-CREAM · 50 ML · 1.7 FL OZ',
    benefit: 'Holds water in the top layer.',
    price: 29,
    backdropBg: '#d8e7ee',
    backdropGlow: '#ebf4f8',
    cartonColor: '#9fc7dc',
    cartonSideColor: '#88b4cc',
    cartonDarkColor: '#5f8fa8',
    accentColor: '#2c7d9b',
    bottleTint: '#7ab3cf',
    activeDose: '2% multi-weight HA + aloe',
    skinType: 'Dehydrated, tight, all types',
    fragrance: 'None added',
    ph: '5.5',
    madeIn: 'Lisbon, Portugal',
    howToUse:
      'Press two pumps onto damp skin morning and evening before creams or oils to lock in surface water.',
    barcode: '5601928374029',
    labelHighlights: [
      {
        num: '01',
        lead: 'One active, at a dose that works.',
        detail:
          'Three molecular weights of hyaluronic acid with cold-pressed aloe. Binds up to 1,000x its weight in water.',
      },
      {
        num: '02',
        lead: 'pH 5.5. Matches the acid mantle.',
        detail: 'Zero tightness, zero tackiness under daily moisturizers.',
      },
      {
        num: '03',
        lead: 'Nothing added for show.',
        detail: 'No fragrance, no artificial blue tint, no alcohol.',
      },
      {
        num: '04',
        lead: 'Small batches in Lisbon.',
        detail: 'Mixed cold in runs of 400 to keep polysaccharides intact.',
      },
      {
        num: '05',
        lead: 'A box that goes back to paper.',
        detail: 'FSC-certified carton, infinitely recyclable glass vessel.',
      },
    ],
    resultHeadline: 'Plumper, calmer hydration in 6 weeks',
    resultMetric: '+41% barrier moisture retention',
  },
  {
    id: 'retinol',
    indexLabel: '03',
    shortName: 'Retinol',
    name: 'Retinol Night',
    subtitle: '0.3% retinol + lavender',
    formatLine: 'OIL-CREAM · 30 ML · 1 FL OZ',
    benefit: 'Smooths lines while you sleep.',
    price: 38,
    backdropBg: '#e1d7ef',
    backdropGlow: '#efeaf8',
    cartonColor: '#a89ac9',
    cartonSideColor: '#9182b6',
    cartonDarkColor: '#695a91',
    accentColor: '#5a4496',
    bottleTint: '#4f3b7d',
    activeDose: '0.3% retinol + lavender',
    skinType: 'All, even sensitive',
    fragrance: 'None added',
    ph: '5.5',
    madeIn: 'Lisbon, Portugal',
    howToUse:
      "Two drops on clean skin, morning and night. Press in, don't rub. Follow with SPF by day.",
    barcode: '5601928374036',
    labelHighlights: [
      {
        num: '01',
        lead: 'One active, at a dose that works.',
        detail: '0.3% retinol + lavender. Smooths lines while you sleep.',
      },
      {
        num: '02',
        lead: 'pH 5.5. The same as healthy skin, so it never stings.',
        detail: 'Buffered in squalane and oat lipids for steady overnight release.',
      },
      {
        num: '03',
        lead: 'Nothing added for show.',
        detail: 'No fragrance, no dye, no filler.',
      },
      {
        num: '04',
        lead: 'Small batches in Lisbon.',
        detail: 'Made in runs of 400, dated by hand.',
      },
      {
        num: '05',
        lead: 'A box that goes back to paper.',
        detail: 'FSC board, a recycled glass bottle.',
      },
    ],
    resultHeadline: 'Finer texture and softened lines in 6 weeks',
    resultMetric: '-32% visible fine line depth',
  },
  {
    id: 'niacinamide',
    indexLabel: '04',
    shortName: 'Niacinamide',
    name: 'Niacinamide Calm',
    subtitle: '5% niacinamide + zinc PCA',
    formatLine: 'DROPS · 30 ML · 1 FL OZ',
    benefit: 'Calms redness and tightens pores.',
    price: 26,
    backdropBg: '#dce7d8',
    backdropGlow: '#edf3ea',
    cartonColor: '#9db88f',
    cartonSideColor: '#86a377',
    cartonDarkColor: '#5c784e',
    accentColor: '#3f6834',
    bottleTint: '#4d7042',
    activeDose: '5% niacinamide + zinc PCA',
    skinType: 'Reactive, blemish-prone',
    fragrance: 'None added',
    ph: '5.8',
    madeIn: 'Lisbon, Portugal',
    howToUse:
      'Smooth four drops across T-zone and cheeks after cleansing. Safe to pair with retinol or acids.',
    barcode: '5601928374043',
    labelHighlights: [
      {
        num: '01',
        lead: 'One active, at a dose that works.',
        detail:
          'Clinical 5% niacinamide without the flushing of 10–20% formulas. Balances oil and calms redness.',
      },
      {
        num: '02',
        lead: 'pH 5.8. Neutral comfort.',
        detail: 'Prevents niacin conversion so reactive skin stays calm.',
      },
      {
        num: '03',
        lead: 'Nothing added for show.',
        detail: 'No essential oils, no masking scent, no silicones.',
      },
      {
        num: '04',
        lead: 'Small batches in Lisbon.',
        detail: 'Mixed fresh in batches of 400 and cold-filled.',
      },
      {
        num: '05',
        lead: 'A box that goes back to paper.',
        detail: 'Soy-ink FSC board and recyclable glass pipette.',
      },
    ],
    resultHeadline: 'Visibly calmer tone and refined pores in 6 weeks',
    resultMetric: '-36% surface redness',
  },
  {
    id: 'rose-barrier',
    indexLabel: '05',
    shortName: 'Rose Barrier',
    name: 'Rose Barrier Cream',
    subtitle: '5% ceramides + rosehip',
    formatLine: 'CREAM · 50 ML · 1.7 FL OZ',
    benefit: 'Seals moisture on dry nights.',
    price: 32,
    backdropBg: '#efd9dd',
    backdropGlow: '#f8ecef',
    cartonColor: '#dfb4bd',
    cartonSideColor: '#cb9aa5',
    cartonDarkColor: '#9e6c77',
    accentColor: '#9e4156',
    bottleTint: '#b87685',
    activeDose: '5% ceramides + rosehip',
    skinType: 'Dry, compromised, post-active',
    fragrance: 'None added',
    ph: '5.3',
    madeIn: 'Lisbon, Portugal',
    howToUse:
      'Warm a pea-sized scoop between fingertips and press over serums as your final evening layer.',
    barcode: '5601928374050',
    labelHighlights: [
      {
        num: '01',
        lead: 'One active, at a dose that works.',
        detail:
          '5% skin-identical ceramide NP/AP/EOP complex with cold-pressed rosehip oil.',
      },
      {
        num: '02',
        lead: 'pH 5.3. Barrier-repair equilibrium.',
        detail: 'Reinforces lipid lamellae overnight without heavy waxes.',
      },
      {
        num: '03',
        lead: 'Nothing added for show.',
        detail: 'No rose perfume, no mineral oil, no synthetic dyes.',
      },
      {
        num: '04',
        lead: 'Small batches in Lisbon.',
        detail: 'Whipped in runs of 400 and sealed in UV-opaque glass.',
      },
      {
        num: '05',
        lead: 'A box that goes back to paper.',
        detail: '100% recycled FSC paperboard and glass jar.',
      },
    ],
    resultHeadline: 'Restored barrier resilience in 6 weeks',
    resultMetric: '-44% overnight transepidermal water loss',
  },
];

export interface CartItem {
  productId: ProductId;
  quantity: number;
}

export const BUNDLE_DISCOUNT_RATE = 0.15;
export const BUNDLE_MIN_ITEMS = 3;

export function getProductById(id: ProductId): ProductSpec {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

export function getNextIndex(currentIndex: number, total = PRODUCTS.length): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}

export function getPrevIndex(currentIndex: number, total = PRODUCTS.length): number {
  if (total <= 0) return 0;
  return (currentIndex - 1 + total) % total;
}

export function clampSliderPercent(value: number): number {
  if (Number.isNaN(value)) return 50;
  return Math.max(4, Math.min(96, Math.round(value)));
}

export function toggleBundleSelection(
  selected: ProductId[],
  id: ProductId,
  maxItems = BUNDLE_MIN_ITEMS,
): ProductId[] {
  if (selected.includes(id)) {
    return selected.filter((item) => item !== id);
  }
  if (selected.length >= maxItems) {
    return [...selected.slice(1), id];
  }
  return [...selected, id];
}

export function calculateBundlePreview(selectedIds: ProductId[]): {
  count: number;
  remaining: number;
  rawTotal: number;
  discountAmount: number;
  finalTotal: number;
  isComplete: boolean;
} {
  const unique = Array.from(new Set(selectedIds)).slice(0, BUNDLE_MIN_ITEMS);
  const rawTotal = unique.reduce((sum, id) => sum + getProductById(id).price, 0);
  const isComplete = unique.length === BUNDLE_MIN_ITEMS;
  const discountAmount = isComplete
    ? Math.round(rawTotal * BUNDLE_DISCOUNT_RATE * 100) / 100
    : 0;
  const finalTotal = Math.round((rawTotal - discountAmount) * 100) / 100;
  return {
    count: unique.length,
    remaining: Math.max(0, BUNDLE_MIN_ITEMS - unique.length),
    rawTotal,
    discountAmount,
    finalTotal,
    isComplete,
  };
}

export function calculateCartTotals(items: CartItem[]): {
  totalUnits: number;
  subtotal: number;
  discountApplied: boolean;
  discountAmount: number;
  total: number;
} {
  const totalUnits = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce((sum, item) => {
    const product = getProductById(item.productId);
    return sum + product.price * Math.max(0, item.quantity);
  }, 0);
  const discountApplied = totalUnits >= BUNDLE_MIN_ITEMS;
  const discountAmount = discountApplied
    ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE * 100) / 100
    : 0;
  const total = Math.round((subtotal - discountAmount) * 100) / 100;
  return {
    totalUnits,
    subtotal,
    discountApplied,
    discountAmount,
    total,
  };
}
