'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight, Play, Square } from 'lucide-react';
import { PRODUCTS, type ProductSpec } from '@/lib/products';
import { createContactShadowTexture } from '@/lib/cartonTextures';
import {
  applyStudioEnvironment,
  buildCartonAssembly,
  detectSoftwareWebGL,
  type CartonAssembly,
} from '@/lib/threeCartonBuilder';

interface HeroShelf3DProps {
  activeIndex: number;
  isUnboxed: boolean;
  onSelectIndex: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleUnbox: () => void;
  onAddToBag: (product: ProductSpec) => void;
  bagCount: number;
  onOpenBag: () => void;
}

function wrappedOffset(i: number, active: number, total: number): number {
  let diff = i - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function HeroShelf3D({
  activeIndex,
  isUnboxed,
  onSelectIndex,
  onPrev,
  onNext,
  onToggleUnbox,
  onAddToBag,
  bagCount,
  onOpenBag,
}: HeroShelf3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    activeIndex,
    isUnboxed,
    pointerX: 0,
    pointerY: 0,
  });
  const callbacksRef = useRef({ onSelectIndex, onToggleUnbox });
  const wakeRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    callbacksRef.current = { onSelectIndex, onToggleUnbox };
  }, [onSelectIndex, onToggleUnbox]);

  useEffect(() => {
    stateRef.current.activeIndex = activeIndex;
    stateRef.current.isUnboxed = isUnboxed;
    wakeRenderRef.current?.();
  }, [activeIndex, isUnboxed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 620;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'pointer';

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    camera.position.set(0, 0.25, 9.6);
    camera.lookAt(0, 0.05, 0);

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0xf6f8ff, 0xe8ded2, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.55);
    keyLight.position.set(4.5, 6.5, 7.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeef4ff, 0.7);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.35, 1.25);

    const assemblies: CartonAssembly[] = [];
    const shadowMeshes: THREE.Mesh[] = [];
    const hitProxies: THREE.Object3D[] = [];
    const bokehSprites: THREE.Sprite[] = [];

    PRODUCTS.forEach((product, idx) => {
      const assembly = buildCartonAssembly(
        product,
        idx,
        maxAniso,
        isSoftwareGl,
      );
      scene.add(assembly.root);
      assemblies.push(assembly);
      hitProxies.push(assembly.hitProxy);

      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = -1.36;
      scene.add(shadowMesh);
      shadowMeshes.push(shadowMesh);
    });

    // Floating soft-focus ingredient bokeh accents around the shelf
    const bokehPositions: [number, number, number, number][] = [
      [-4.2, 1.75, -1.8, 1.25],
      [3.9, 1.65, -2.0, 1.35],
      [1.35, 2.05, -1.2, 0.92],
      [-2.15, -1.35, -1.5, 0.85],
      [4.95, -0.7, -2.2, 1.05],
    ];
    bokehPositions.forEach(([bx, by, bz, bs], bi) => {
      const mat = new THREE.SpriteMaterial({
        map: assemblies[stateRef.current.activeIndex].textures.bokehSprite,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(bx, by, bz);
      sprite.scale.set(bs, bs, 1);
      sprite.userData = { baseX: bx, baseY: by, phase: bi * 1.3 };
      scene.add(sprite);
      bokehSprites.push(sprite);
    });

    // Anim state per carton (current vs target)
    const animState = PRODUCTS.map((_, i) => {
      const off = wrappedOffset(i, stateRef.current.activeIndex, PRODUCTS.length);
      const isCenter = off === 0;
      const absOff = Math.abs(off);
      return {
        x: off === 0 ? 0 : off * (absOff === 1 ? 2.75 : 2.58),
        y: isCenter ? -0.28 : absOff === 1 ? -0.34 : -0.38,
        z: isCenter ? 1.25 : absOff === 1 ? -0.55 : -1.4,
        scale: isCenter ? 1.06 : absOff === 1 ? 0.78 : 0.68,
        rotY: -off * 0.14,
        tiltX: isCenter ? 0.17 : 0.03,
        lidAngle: 0,
        payloadProgress: 0,
      };
    });

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerVec = new THREE.Vector2();

    let lastBokehIndex = stateRef.current.activeIndex;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function updateBokehTextureIfNeeded(idx: number) {
      if (idx === lastBokehIndex) return;
      lastBokehIndex = idx;
      const tex = assemblies[idx].textures.bokehSprite;
      bokehSprites.forEach((sp) => {
        sp.material.map = tex;
        sp.material.needsUpdate = true;
      });
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepAndCheckSettled(dt: number): boolean {
      const { activeIndex: curIdx, isUnboxed: curUnboxed, pointerX, pointerY } =
        stateRef.current;
      updateBokehTextureIfNeeded(curIdx);

      const lambda = isSoftwareGl ? 14 : 9.5;
      let maxDelta = 0;

      for (let i = 0; i < PRODUCTS.length; i++) {
        const off = wrappedOffset(i, curIdx, PRODUCTS.length);
        const isCenter = off === 0;
        const absOff = Math.abs(off);

        const targetX =
          off === 0 ? 0 : off * (absOff === 1 ? 2.75 : 2.58);
        const targetY = isCenter
          ? curUnboxed
            ? -0.46
            : -0.28
          : absOff === 1
            ? -0.34
            : -0.38;
        const targetZ = isCenter ? 1.25 : absOff === 1 ? -0.55 : -1.4;
        const targetScale = isCenter ? 1.06 : absOff === 1 ? 0.78 : 0.68;
        const targetRotY = isCenter ? pointerX * 0.16 : -off * 0.14;
        const targetTiltX = isCenter
          ? (curUnboxed ? 0.08 : 0.17) + pointerY * 0.08
          : 0.03;
        const targetLid = isCenter && curUnboxed ? -1.92 : 0;
        const targetPayload = isCenter && curUnboxed ? 1 : 0;

        const st = animState[i];
        // Snap across far wrap seam so outer boxes never fly across the center hero box
        if (Math.abs(targetX - st.x) > 6.5) {
          st.x = targetX;
          st.z = targetZ;
          st.scale = targetScale;
          st.rotY = targetRotY;
        }
        const prevX = st.x;
        const prevLid = st.lidAngle;
        const prevPay = st.payloadProgress;
        const prevTilt = st.tiltX;
        const prevRotY = st.rotY;

        st.x = THREE.MathUtils.damp(st.x, targetX, lambda, dt);
        st.y = THREE.MathUtils.damp(st.y, targetY, lambda, dt);
        st.z = THREE.MathUtils.damp(st.z, targetZ, lambda, dt);
        st.scale = THREE.MathUtils.damp(st.scale, targetScale, lambda, dt);
        st.rotY = THREE.MathUtils.damp(st.rotY, targetRotY, lambda, dt);
        st.tiltX = THREE.MathUtils.damp(st.tiltX, targetTiltX, lambda, dt);
        st.lidAngle = THREE.MathUtils.damp(st.lidAngle, targetLid, lambda * 0.85, dt);
        st.payloadProgress = THREE.MathUtils.damp(
          st.payloadProgress,
          targetPayload,
          lambda * 0.78,
          dt,
        );

        maxDelta = Math.max(
          maxDelta,
          Math.abs(st.x - targetX),
          Math.abs(st.lidAngle - targetLid),
          Math.abs(st.payloadProgress - targetPayload),
          Math.abs(st.tiltX - targetTiltX),
          Math.abs(st.rotY - targetRotY),
          Math.abs(st.x - prevX),
          Math.abs(st.lidAngle - prevLid),
          Math.abs(st.payloadProgress - prevPay),
          Math.abs(st.tiltX - prevTilt),
          Math.abs(st.rotY - prevRotY),
        );

        const asm = assemblies[i];
        asm.root.position.set(st.x, st.y, st.z);
        asm.root.scale.setScalar(st.scale);
        asm.root.rotation.y = st.rotY;
        asm.tiltGroup.rotation.x = st.tiltX;
        asm.lidGroup.rotation.x = st.lidAngle;

        if (st.payloadProgress > 0.015) {
          asm.payloadGroup.visible = true;
          asm.payloadGroup.position.y = THREE.MathUtils.lerp(
            0.05,
            1.28,
            st.payloadProgress,
          );
          asm.payloadGroup.scale.setScalar(
            THREE.MathUtils.lerp(0.74, 1.06, st.payloadProgress),
          );
        } else {
          asm.payloadGroup.visible = false;
        }

        const sh = shadowMeshes[i];
        sh.position.set(st.x, st.y - 1.38 * st.scale, st.z + st.tiltX * 0.55);
        sh.scale.setScalar(st.scale);
        (sh.material as THREE.MeshBasicMaterial).opacity = isCenter ? 0.48 : 0.3;
      }

      // Subtle parallax on floating bokeh sprites
      bokehSprites.forEach((sp) => {
        const { baseX, baseY } = sp.userData as {
          baseX: number;
          baseY: number;
        };
        sp.position.x = THREE.MathUtils.damp(
          sp.position.x,
          baseX - pointerX * 0.35,
          6,
          dt,
        );
        sp.position.y = THREE.MathUtils.damp(
          sp.position.y,
          baseY + pointerY * 0.25,
          6,
          dt,
        );
      });

      return maxDelta < 0.0025;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.06, Math.max(0.004, (now - lastTime) / 1000));
        lastTime = now;

        const settled = stepAndCheckSettled(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!settled || renderDirty) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    wakeRenderRef.current = requestRender;
    // Initial draw
    stepAndCheckSettled(0.016);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      stateRef.current.pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      stateRef.current.pointerY = THREE.MathUtils.clamp(ny, -1, 1);
      requestRender();
    };

    const handlePointerLeave = () => {
      stateRef.current.pointerX = 0;
      stateRef.current.pointerY = 0;
      requestRender();
    };

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerVec.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(pointerVec, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.productIndex as number;
        if (hitIdx === stateRef.current.activeIndex) {
          callbacksRef.current.onToggleUnbox();
        } else {
          callbacksRef.current.onSelectIndex(hitIdx);
        }
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      // Slightly pull back camera on narrow mobile screens so 3 boxes stay legible
      camera.position.z = w < 640 ? 12.2 : w < 1024 ? 10.6 : 9.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      stepAndCheckSettled(0.016);
      renderer.render(scene, camera);
      requestRender();
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleClick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      );
      renderer.domElement.removeEventListener('click', handleClick);
      assemblies.forEach((a) => a.dispose());
      shadowMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      bokehSprites.forEach((s) => s.material.dispose());
      shadowGeo.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  const activeProduct = PRODUCTS[activeIndex];

  return (
    <section
      id="shop"
      data-testid="hero-shelf"
      data-active-index={activeIndex}
      data-unboxed={String(isUnboxed)}
      className="relative w-full min-h-[760px] h-screen max-h-[960px] flex flex-col justify-between overflow-hidden transition-colors duration-700"
      style={{
        backgroundColor: activeProduct.backdropBg,
        backgroundImage: `radial-gradient(ellipse 68% 58% at 50% 48%, ${activeProduct.backdropGlow} 0%, ${activeProduct.backdropBg} 75%)`,
      }}
    >
      {/* Top Bar Contract: Brand wordmark — Nav links — Bag action */}
      <header className="relative z-20 w-full max-w-[1440px] mx-auto px-6 md:px-12 py-6 flex items-center justify-between gap-8">
        <a
          href="#shop"
          className="text-xl font-semibold tracking-tight text-[#141418] whitespace-nowrap shrink-0"
        >
          dewly
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#141418]/75"
        >
          <a
            href="#shop"
            className="hover:text-[#141418] transition-colors whitespace-nowrap shrink-0"
          >
            Shop
          </a>
          <a
            href="#ingredients"
            className="hover:text-[#141418] transition-colors whitespace-nowrap shrink-0"
          >
            Ingredients
          </a>
          <a
            href="#results"
            className="hover:text-[#141418] transition-colors whitespace-nowrap shrink-0"
          >
            Results
          </a>
          <a
            href="#info"
            className="hover:text-[#141418] transition-colors whitespace-nowrap shrink-0"
          >
            Info
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="text-sm font-medium text-[#141418] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0 px-3 py-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141418] tabular-nums"
          >
            Bag ({bagCount})
          </button>
        </div>
      </header>

      {/* Center Stage: Giant Display Headline Behind 3D Shelf */}
      <div className="relative flex-1 w-full flex items-center justify-center">
        <h1
          aria-live="polite"
          className="pointer-events-none select-none text-center font-semibold tracking-[-0.04em] leading-none text-[#141418] whitespace-nowrap px-4 transition-all duration-500"
          style={{
            fontSize:
              activeProduct.shortName.length > 9
                ? 'clamp(3.4rem, 11.5vw, 11rem)'
                : 'clamp(4.8rem, 14.5vw, 14rem)',
            transform: 'translateY(-38%)',
          }}
        >
          {activeProduct.shortName}
        </h1>

        {/* Dedicated Three.js Shelf Mount */}
        <div
          ref={mountRef}
          data-testid="hero-three-canvas"
          className="absolute inset-0 z-10 w-full h-full"
          aria-label={`Interactive 3D showcase featuring ${activeProduct.name}. Click the centered box to open the lid or click side boxes to switch.`}
        />
      </div>

      {/* Bottom Shelf Control Bar */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 md:px-12 pb-7 pt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs md:text-sm font-medium tracking-wider text-[#141418]/75 tabular-nums whitespace-nowrap shrink-0">
            {activeProduct.indexLabel} / 0{PRODUCTS.length}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous product"
              className="w-9 h-9 rounded-full border border-[#141418]/20 bg-white/40 hover:bg-white/70 text-[#141418] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141418]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next product"
              className="w-9 h-9 rounded-full border border-[#141418]/20 bg-white/40 hover:bg-white/70 text-[#141418] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141418]"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleUnbox}
            aria-pressed={isUnboxed}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#141418]/20 bg-white/50 hover:bg-white/80 text-xs font-mono font-medium tracking-wider text-[#141418] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141418]"
          >
            {isUnboxed ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>CLOSE</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" />
                <span>PLAY</span>
              </>
            )}
          </button>
        </div>

        <p className="hidden lg:block font-mono text-xs tracking-[0.18em] text-[#141418]/70 uppercase whitespace-nowrap">
          {activeProduct.formatLine}
        </p>

        <div className="flex items-center gap-4 ml-auto">
          <span className="text-base md:text-lg font-semibold text-[#141418] tabular-nums whitespace-nowrap">
            ${activeProduct.price}
          </span>
          <button
            type="button"
            onClick={() => onAddToBag(activeProduct)}
            className="px-5 py-2.5 bg-[#141418] hover:bg-[#2a2a32] text-white text-xs font-medium tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141418]"
          >
            Add to bag
          </button>
        </div>
      </div>
    </section>
  );
}
