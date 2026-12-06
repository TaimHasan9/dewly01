'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw } from 'lucide-react';
import { PRODUCTS } from '@/lib/products';
import { createContactShadowTexture } from '@/lib/cartonTextures';
import {
  applyStudioEnvironment,
  buildCartonAssembly,
  detectSoftwareWebGL,
  type CartonAssembly,
} from '@/lib/threeCartonBuilder';

interface BackLabelSectionProps {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

type InspectAngle = 'scroll' | 'front' | 'side' | 'back';

export default function BackLabelSection({
  activeIndex,
  onSelectIndex,
}: BackLabelSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [angleMode, setAngleMode] = useState<InspectAngle>('scroll');
  const [scrollAngle, setScrollAngle] = useState<number>(Math.PI);

  const stateRef = useRef({
    activeIndex,
    targetRotY: Math.PI,
    dragOffset: 0,
  });
  const wakeRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current.activeIndex = activeIndex;
    wakeRenderRef.current?.();
  }, [activeIndex]);

  useEffect(() => {
    if (angleMode === 'front') {
      stateRef.current.targetRotY = 0;
      stateRef.current.dragOffset = 0;
    } else if (angleMode === 'side') {
      stateRef.current.targetRotY = Math.PI * 0.52;
      stateRef.current.dragOffset = 0;
    } else if (angleMode === 'back') {
      stateRef.current.targetRotY = Math.PI;
      stateRef.current.dragOffset = 0;
    } else {
      stateRef.current.targetRotY = scrollAngle;
    }
    wakeRenderRef.current?.();
  }, [angleMode, scrollAngle]);

  // Scroll-linked 180-degree rotation from front -> side -> back label
  useEffect(() => {
    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Progress 0 as top enters lower viewport -> 1 when section centered
      const raw = (vh * 0.85 - rect.top) / (vh * 0.65);
      const progress = Math.max(0, Math.min(1, raw));
      const angle = progress * Math.PI;
      setScrollAngle(angle);
      if (angleMode === 'scroll') {
        stateRef.current.targetRotY = angle;
        wakeRenderRef.current?.();
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [angleMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 560;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 30);
    camera.position.set(0, 0.08, 5.45);
    camera.lookAt(0, 0, 0);

    const hemi = new THREE.HemisphereLight(0xf6f8ff, 0xe8ded2, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff6ec, 1.45);
    key.position.set(3.5, 5, 6);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xeef4ff, 0.65);
    fill.position.set(-4, 2, 3);
    scene.add(fill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.3, 1.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.36;
    scene.add(shadowMesh);

    const assemblies: CartonAssembly[] = PRODUCTS.map((product, idx) => {
      const asm = buildCartonAssembly(product, idx, maxAniso, isSoftwareGl);
      asm.root.visible = idx === stateRef.current.activeIndex;
      asm.tiltGroup.rotation.x = 0.05;
      scene.add(asm.root);
      return asm;
    });

    let currentRotY = stateRef.current.targetRotY;
    let currentIndex = stateRef.current.activeIndex;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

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

        if (currentIndex !== stateRef.current.activeIndex) {
          currentIndex = stateRef.current.activeIndex;
          assemblies.forEach((asm, idx) => {
            asm.root.visible = idx === currentIndex;
          });
        }

        const goal = stateRef.current.targetRotY + stateRef.current.dragOffset;
        currentRotY = THREE.MathUtils.damp(currentRotY, goal, 10, dt);
        const activeAsm = assemblies[currentIndex];
        activeAsm.root.rotation.y = currentRotY;

        renderer.render(scene, camera);

        const settled = Math.abs(currentRotY - goal) < 0.002;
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
    requestRender();

    let dragging = false;
    let startX = 0;
    let startDragOffset = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      startX = e.clientX;
      startDragOffset = stateRef.current.dragOffset;
      renderer.domElement.style.cursor = 'grabbing';
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      stateRef.current.dragOffset = startDragOffset + dx * 0.012;
      requestRender();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      renderer.domElement.style.cursor = 'grab';
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
      requestRender();
    };

    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      assemblies.forEach((a) => a.dispose());
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  const activeProduct = PRODUCTS[activeIndex];

  return (
    <section
      id="ingredients"
      ref={sectionRef}
      data-testid="back-label-section"
      className="w-full py-20 md:py-28 transition-colors duration-700"
      style={{ backgroundColor: activeProduct.backdropGlow }}
    >
      <div className="max-w-[1320px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Scroll-rotated 3D Carton */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div
            ref={mountRef}
            data-testid="back-label-canvas"
            className="w-full h-[460px] md:h-[540px]"
            aria-label={`3D back label inspection for ${activeProduct.name}. Drag to rotate or use angle buttons below.`}
          />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center p-1 bg-[#141418]/5 rounded-lg">
              {(['front', 'side', 'back', 'scroll'] as InspectAngle[]).map(
                (mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setAngleMode(mode)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                      angleMode === mode
                        ? 'bg-white text-[#141418] shadow-xs'
                        : 'text-[#141418]/65 hover:text-[#141418]'
                    }`}
                  >
                    {mode === 'scroll' ? 'Auto' : mode}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setAngleMode((prev) => (prev === 'back' ? 'front' : 'back'))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#141418]/80 hover:text-[#141418] whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Flip box</span>
            </button>
          </div>
        </div>

        {/* Right: "Read the back." Copy & Numbered Transparency List */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <p className="font-mono text-xs tracking-[0.18em] text-[#141418]/55 uppercase">
              The back label
            </p>
            <div className="flex items-center gap-1.5">
              {PRODUCTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`Inspect ${p.name} label`}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    idx === activeIndex
                      ? 'bg-[#141418] text-white'
                      : 'text-[#141418]/60 hover:text-[#141418] hover:bg-[#141418]/5'
                  }`}
                >
                  {p.indexLabel}
                </button>
              ))}
            </div>
          </div>

          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#141418] mb-5 text-balance">
            Read the back.
          </h2>
          <p className="text-base md:text-lg text-[#141418]/75 max-w-xl mb-10 leading-relaxed">
            Everything in the bottle is on the back of the box, in type you can
            actually read.
          </p>

          <div className="divide-y divide-[#141418]/12 border-t border-b border-[#141418]/12">
            {activeProduct.labelHighlights.map((item) => (
              <div
                key={item.num}
                className="py-5 grid grid-cols-12 gap-4 items-baseline"
              >
                <span className="col-span-2 sm:col-span-1 font-mono text-xs text-[#141418]/45 tabular-nums">
                  {item.num}
                </span>
                <div className="col-span-10 sm:col-span-11 text-sm md:text-base leading-relaxed text-[#141418]">
                  <span className="font-semibold">{item.lead}</span>{' '}
                  <span className="text-[#141418]/70">{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
