import * as THREE from 'three';
import type { ProductId, ProductSpec } from './products';

export interface CartonTextureSet {
  front: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
  sideLeft: THREE.CanvasTexture;
  sideRight: THREE.CanvasTexture;
  top: THREE.CanvasTexture;
  bottom: THREE.CanvasTexture;
  ingredientSprite: THREE.CanvasTexture;
  bokehSprite: THREE.CanvasTexture;
}

function addPaperGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseColor: string,
) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Subtle top-to-bottom natural studio shading on cardstock
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(255,255,255,0.14)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.0)');
  grad.addColorStop(1, 'rgba(20,18,24,0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle fibrous paper specks (deterministic pseudo-random so textures look crisp & consistent)
  ctx.fillStyle = 'rgba(20,20,24,0.025)';
  let seed = 1337;
  for (let i = 0; i < 1600; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = (seed % w);
    seed = (seed * 16807) % 2147483647;
    const y = (seed % h);
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle crisp crease highlight along edges
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
}

export function drawIngredientIllustration(
  ctx: CanvasRenderingContext2D,
  id: ProductId,
  cx: number,
  cy: number,
  scale = 1,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (id === 'vitamin-c') {
    // Leaf behind citrus
    ctx.save();
    ctx.translate(65, -75);
    ctx.rotate(0.42);
    const leafGrad = ctx.createLinearGradient(-40, -15, 50, 20);
    leafGrad.addColorStop(0, '#5a8f49');
    leafGrad.addColorStop(1, '#2f5a28');
    ctx.fillStyle = leafGrad;
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.quadraticCurveTo(0, -34, 52, 0);
    ctx.quadraticCurveTo(0, 34, -48, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(44, 0);
    ctx.stroke();
    ctx.restore();

    // Golden orange slice (left-back)
    drawCitrusSlice(ctx, -46, -16, 76, '#f69c24', '#ffd06b', '#d97214');
    // Blood orange slice (right-front)
    drawCitrusSlice(ctx, 42, 26, 74, '#cc3924', '#eb6540', '#961e12');
  } else if (id === 'hyaluronic') {
    // Two plump fresh aloe vera spears + glistening water droplets
    drawAloeSpear(ctx, -34, 8, -0.22, 1.0);
    drawAloeSpear(ctx, 36, -6, 0.24, 0.92);
    // Translucent water/dew droplets
    drawDewDrop(ctx, -18, 52, 16);
    drawDewDrop(ctx, 48, 42, 12);
    drawDewDrop(ctx, 8, -48, 10);
  } else if (id === 'retinol') {
    // Lavender sprigs with layered purple florets
    drawLavenderSprig(ctx, -28, 14, -0.22, 1.0);
    drawLavenderSprig(ctx, 28, 6, 0.2, 0.95);
    drawLavenderSprig(ctx, 0, -10, 0.02, 1.06);
  } else if (id === 'niacinamide') {
    // Botanical green leaves + crisp white chamomile/botanical blossoms + zinc droplets
    ctx.save();
    ctx.translate(-26, 12);
    ctx.rotate(-0.45);
    const g1 = ctx.createLinearGradient(-20, -75, 25, 75);
    g1.addColorStop(0, '#6a9d58');
    g1.addColorStop(1, '#39622e');
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.quadraticCurveTo(46, -10, 0, 82);
    ctx.quadraticCurveTo(-46, -10, 0, -82);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -70);
    ctx.lineTo(0, 74);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(32, -8);
    ctx.rotate(0.45);
    const g2 = ctx.createLinearGradient(-20, -68, 25, 68);
    g2.addColorStop(0, '#80b56d');
    g2.addColorStop(1, '#447036');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(0, -72);
    ctx.quadraticCurveTo(38, -8, 0, 72);
    ctx.quadraticCurveTo(-38, -8, 0, -72);
    ctx.fill();
    ctx.restore();

    // Small white flower
    drawWhiteBlossom(ctx, 18, 34, 24);
    drawDewDrop(ctx, -40, -28, 13);
  } else if (id === 'rose-barrier') {
    // Lush layered Damask rose blooms + sage leaves
    ctx.save();
    ctx.translate(-56, 36);
    ctx.rotate(-0.6);
    ctx.fillStyle = '#5a7e53';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(58, -32);
    ctx.rotate(0.6);
    ctx.fillStyle = '#688f60';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawRoseBloom(ctx, -20, -8, 62);
    drawRoseBloom(ctx, 42, 34, 44);
  }

  ctx.restore();
}

function drawCitrusSlice(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  outerRind: string,
  pulpLight: string,
  pulpDeep: string,
) {
  ctx.save();
  ctx.translate(x, y);

  // Soft shadow
  ctx.fillStyle = 'rgba(30,20,10,0.16)';
  ctx.beginPath();
  ctx.arc(4, 8, r, 0, Math.PI * 2);
  ctx.fill();

  // Rind
  ctx.fillStyle = outerRind;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Pith
  ctx.fillStyle = '#fff5e4';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.89, 0, Math.PI * 2);
  ctx.fill();

  // 10 juicy segments
  const segs = 10;
  for (let i = 0; i < segs; i++) {
    const a0 = (i * Math.PI * 2) / segs + 0.05;
    const a1 = ((i + 1) * Math.PI * 2) / segs - 0.05;
    const mid = (a0 + a1) * 0.5;
    const grad = ctx.createRadialGradient(
      Math.cos(mid) * r * 0.15,
      Math.sin(mid) * r * 0.15,
      r * 0.08,
      0,
      0,
      r * 0.82,
    );
    grad.addColorStop(0, pulpLight);
    grad.addColorStop(1, pulpDeep);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(Math.cos(mid) * 6, Math.sin(mid) * 6);
    ctx.arc(0, 0, r * 0.8, a0, a1);
    ctx.closePath();
    ctx.fill();
  }

  // Center core
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAloeSpear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  sc: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sc, sc);

  const grad = ctx.createLinearGradient(-28, -95, 28, 95);
  grad.addColorStop(0, '#9bd48a');
  grad.addColorStop(0.55, '#4b8f4c');
  grad.addColorStop(1, '#2c5c30');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(32, -10, 26, 86);
  ctx.quadraticCurveTo(0, 96, -26, 86);
  ctx.quadraticCurveTo(-32, -10, 0, -96);
  ctx.fill();

  // Gel highlight ridge
  ctx.fillStyle = 'rgba(220, 250, 235, 0.35)';
  ctx.beginPath();
  ctx.moveTo(-4, -74);
  ctx.quadraticCurveTo(10, -5, 7, 74);
  ctx.quadraticCurveTo(-5, 72, -10, 0);
  ctx.closePath();
  ctx.fill();

  // Tiny serrated thorns along edges
  ctx.fillStyle = '#cbe7bc';
  for (let i = -60; i <= 60; i += 24) {
    ctx.beginPath();
    ctx.moveTo(-25, i);
    ctx.lineTo(-33, i - 4);
    ctx.lineTo(-24, i + 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(25, i);
    ctx.lineTo(33, i - 4);
    ctx.lineTo(24, i + 6);
    ctx.fill();
  }
  ctx.restore();
}

function drawDewDrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  grad.addColorStop(0, 'rgba(255,255,255,0.92)');
  grad.addColorStop(0.55, 'rgba(185,230,248,0.65)');
  grad.addColorStop(1, 'rgba(85,155,195,0.45)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.32, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLavenderSprig(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  sc: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sc, sc);

  // Stem
  ctx.strokeStyle = '#5f7b4f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 88);
  ctx.quadraticCurveTo(3, 0, 0, -76);
  ctx.stroke();

  // Florets stacked along upper stem
  const colors = ['#4b327a', '#684ba3', '#8a6ec4', '#b49ee0'];
  for (let i = 0; i < 9; i++) {
    const fy = -72 + i * 13;
    const spread = 10 + (i % 2) * 5;
    for (let side = -1; side <= 1; side += 2) {
      ctx.fillStyle = colors[(i + (side > 0 ? 1 : 0)) % colors.length];
      ctx.beginPath();
      ctx.ellipse(
        side * spread * 0.65,
        fy,
        7.5,
        10.5,
        side * 0.45,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.fillStyle = colors[(i + 2) % colors.length];
    ctx.beginPath();
    ctx.ellipse(0, fy - 4, 6.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWhiteBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.fillStyle = '#fcfbf7';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.58, r * 0.28, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#e6b84c';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRoseBloom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  ctx.save();
  ctx.translate(x, y);
  const rings = [
    { count: 6, rad: r * 0.92, col: '#f2c3cd' },
    { count: 5, rad: r * 0.68, col: '#e39aa9' },
    { count: 4, rad: r * 0.44, col: '#cc7084' },
  ];
  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.count; i++) {
      const ang = (i * Math.PI * 2) / ring.count + ri * 0.5;
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = ring.col;
      ctx.beginPath();
      ctx.ellipse(0, -ring.rad * 0.36, ring.rad * 0.56, ring.rad * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  });
  ctx.fillStyle = '#b34d64';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createFrontTexture(
  product: ProductSpec,
  anisotropy: number,
): THREE.CanvasTexture {
  const w = 768;
  const h = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  addPaperGrain(ctx, w, h, product.cartonColor);

  // Brand mark at top
  ctx.fillStyle = '#17171b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 66px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('dewly', w / 2, 132);

  // Center botanical illustration
  drawIngredientIllustration(ctx, product.id, w / 2, 430, 1.55);

  // Product Name stacked cleanly
  const words = product.name.split(' ');
  ctx.fillStyle = '#17171b';
  ctx.font = '600 62px "Plus Jakarta Sans", system-ui, sans-serif';
  const startY = words.length === 3 ? 695 : 725;
  words.forEach((word, idx) => {
    ctx.fillText(word, w / 2, startY + idx * 72);
  });

  // Subtle hairline rule near bottom
  ctx.strokeStyle = 'rgba(23,23,27,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, 956);
  ctx.lineTo(w - 86, 956);
  ctx.stroke();

  // Active dose & size spec
  ctx.fillStyle = 'rgba(23,23,27,0.78)';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(product.subtitle, w / 2, 998);

  ctx.fillStyle = 'rgba(23,23,27,0.62)';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText(product.formatLine, w / 2, 1044);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
  }
}

function createBackTexture(
  product: ProductSpec,
  anisotropy: number,
): THREE.CanvasTexture {
  const w = 768;
  const h = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  addPaperGrain(ctx, w, h, product.cartonColor);

  const padX = 76;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // "What's in it"
  ctx.fillStyle = '#17171b';
  ctx.font = '600 50px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("What's in it", padX, 78);

  const rows: [string, string][] = [
    ['ACTIVE', product.activeDose],
    ['SKIN TYPE', product.skinType],
    ['FRAGRANCE', product.fragrance],
    ['pH', product.ph],
    ['MADE IN', product.madeIn],
  ];

  let ry = 175;
  rows.forEach(([label, val]) => {
    ctx.fillStyle = 'rgba(20,20,24,0.68)';
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    ctx.fillText(label, padX, ry);

    ctx.fillStyle = '#111115';
    ctx.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(val, padX, ry + 26);
    ry += 84;
  });

  // Divider
  ctx.strokeStyle = 'rgba(20,20,24,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 622);
  ctx.lineTo(w - padX, 622);
  ctx.stroke();

  // "How to use"
  ctx.fillStyle = '#111115';
  ctx.font = '600 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('How to use', padX, 662);

  ctx.fillStyle = 'rgba(20,20,24,0.92)';
  ctx.font = '400 29px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapCanvasText(ctx, product.howToUse, padX, 722, w - padX * 2, 42);

  // Barcode block at bottom
  const bx = padX;
  const by = 928;
  const bw = w - padX * 2;
  const bh = 96;
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fillRect(bx, by, bw, bh + 30);

  let curX = bx + 26;
  const digits = product.barcode;
  ctx.fillStyle = '#141418';
  for (let i = 0; i < 58; i++) {
    const code = digits.charCodeAt(i % digits.length) + i * 7;
    const barW = (code % 4) + 2;
    const gap = ((code >> 2) % 3) + 2;
    if (curX + barW < bx + bw - 26) {
      ctx.fillRect(curX, by + 12, barW, bh - 20);
    }
    curX += barW + gap;
  }

  ctx.textAlign = 'center';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText(product.barcode.split('').join(' '), w / 2, by + bh - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createSideTexture(
  product: ProductSpec,
  anisotropy: number,
  isLeft: boolean,
): THREE.CanvasTexture {
  const w = 320;
  const h = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  addPaperGrain(ctx, w, h, product.cartonSideColor);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(isLeft ? -Math.PI / 2 : Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#17171b';
  ctx.font = '600 68px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(product.name, 0, -24);

  ctx.fillStyle = 'rgba(23,23,27,0.68)';
  ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`dewly · ${product.shortName.toLowerCase()}`, 0, 36);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCapTexture(
  product: ProductSpec,
  anisotropy: number,
  isTop: boolean,
): THREE.CanvasTexture {
  const w = 768;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  addPaperGrain(ctx, w, h, product.cartonColor);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (isTop) {
    ctx.fillStyle = '#17171b';
    ctx.font = '600 54px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('dewly', w / 2, h / 2 - 14);
    ctx.fillStyle = 'rgba(23,23,27,0.55)';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText(`BATCH 04 / 400 · ${product.indexLabel}`, w / 2, h / 2 + 34);
  } else {
    ctx.fillStyle = 'rgba(23,23,27,0.5)';
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText('FSC RECYCLED BOARD · LISBON', w / 2, h / 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createIngredientSpriteTexture(
  product: ProductSpec,
  anisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  drawIngredientIllustration(ctx, product.id, size / 2, size / 2, 1.85);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createBokehSpriteTexture(product: ProductSpec): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Draw slightly softened ingredient silhouette for atmospheric depth
  ctx.save();
  ctx.filter = 'blur(5px)';
  ctx.globalAlpha = 0.72;
  drawIngredientIllustration(ctx, product.id, size / 2, size / 2, 0.85);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCartonTextures(
  product: ProductSpec,
  anisotropy: number,
): CartonTextureSet {
  return {
    front: createFrontTexture(product, anisotropy),
    back: createBackTexture(product, anisotropy),
    sideLeft: createSideTexture(product, anisotropy, true),
    sideRight: createSideTexture(product, anisotropy, false),
    top: createCapTexture(product, anisotropy, true),
    bottom: createCapTexture(product, anisotropy, false),
    ingredientSprite: createIngredientSpriteTexture(product, anisotropy),
    bokehSprite: createBokehSpriteTexture(product),
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48,
  );
  grad.addColorStop(0, 'rgba(20, 18, 28, 0.44)');
  grad.addColorStop(0.55, 'rgba(20, 18, 28, 0.18)');
  grad.addColorStop(1, 'rgba(20, 18, 28, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function disposeCartonTextures(set: CartonTextureSet) {
  set.front.dispose();
  set.back.dispose();
  set.sideLeft.dispose();
  set.sideRight.dispose();
  set.top.dispose();
  set.bottom.dispose();
  set.ingredientSprite.dispose();
  set.bokehSprite.dispose();
}
