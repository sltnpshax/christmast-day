'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { MOODS, TREE_STYLES, sanitizeHex } from '@/lib/constants';
import { getBaseRadius, treeSurfacePos } from '@/lib/treeSceneUtils';
import { createChristmasScene } from '@/lib/christmasScene';
import FallbackTree2D from './FallbackTree2D';

const ChristmasTree3D = forwardRef(function ChristmasTree3D(
  {
    wishes,
    mood,
    treeStyle,
    autoRotate,
    snowOn,
    lightIntensity,
    liteMode,
    modalOpen,
    onPickStar,
    onPickGift,
    onPickWish,
    onFirstInteract,
    onOpenGiftsList,
  },
  ref
) {
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const tooltipDotRef = useRef(null);
  const tooltipTextRef = useRef(null);
  const [fallback2D, setFallback2D] = useState(false);

  const propsRef = useRef({
    mood,
    treeStyle,
    autoRotate,
    snowOn,
    lightIntensity,
    liteMode,
    modalOpen,
    onPickStar,
    onPickGift,
    onPickWish,
    onFirstInteract,
  });
  propsRef.current = {
    mood,
    treeStyle,
    autoRotate,
    snowOn,
    lightIntensity,
    liteMode,
    modalOpen,
    onPickStar,
    onPickGift,
    onPickWish,
    onFirstInteract,
  };

  const sceneRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focusWish(id) {
      const api = sceneRef.current;
      if (!api) return;
      const entry = api.ornamentEntries.find((o) => o.id === id);
      if (!entry) return;
      entry.scaleAnim = 1.6;
      api.cam.targetTheta = Math.atan2(entry.holder.position.x, entry.holder.position.z);
    },
    popGift(id) {
      const api = sceneRef.current;
      if (!api) return;
      const entry = api.giftEntries.find((g) => g.id === id);
      if (!entry) return;
      entry.anim = 1;
      api.cam.targetTheta = Math.atan2(entry.pos.x, entry.pos.z);
    },
    focusStar() {
      const api = sceneRef.current;
      if (!api) return;
      api.cam.targetPhi = 1.15;
      api.cam.targetRadius = 5.4;
      api.cam.targetLookAt.set(0, 5.05, 0);
    },
    resetCamera() {
      const api = sceneRef.current;
      if (!api) return;
      api.cam.targetPhi = 1.3;
      api.cam.targetRadius = getBaseRadius();
      api.cam.targetLookAt.set(0, 2.7, 0);
    },
    adjustZoom(delta) {
      const api = sceneRef.current;
      if (!api) return;
      api.cam.targetRadius = Math.max(4.8, Math.min(18, api.cam.targetRadius + delta));
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const instance = createChristmasScene({
      canvas,
      propsRef,
      tooltipRef,
      tooltipDotRef,
      tooltipTextRef,
      onFallback: () => setFallback2D(true),
    });
    if (!instance) return undefined;

    sceneRef.current = instance.api;

    return () => {
      sceneRef.current = null;
      instance.dispose();
    };
  }, []);

  useEffect(() => {
    const m = MOODS[mood] || MOODS.cozy;
    if (typeof document !== 'undefined') document.body.style.background = m.bg;
    const api = sceneRef.current;
    if (!api) return;
    api.starMesh.material.color.setHex(m.star);
    api.starMesh.material.emissive.setHex(m.star);
    api.keyLight.color.setHex(m.key);
    api.rimLight.color.setHex(m.rim);
  }, [mood]);

  useEffect(() => {
    const api = sceneRef.current;
    const colors = TREE_STYLES[treeStyle]?.colors;
    if (!api || !colors) return;
    api.tierMeshes.forEach((mesh, i) => mesh.material.color.setHex(colors[i]));
  }, [treeStyle]);

  useEffect(() => {
    const api = sceneRef.current;
    if (!api) return;
    const cap = liteMode ? 1 : 1.5;
    api.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  }, [liteMode]);

  useEffect(() => {
    const api = sceneRef.current;
    if (!api) return;
    const { ornamentGroup, sharedOrnGeo } = api;

    while (ornamentGroup.children.length > 0) {
      const child = ornamentGroup.children[0];
      child.traverse((obj) => {
        if (obj.material && typeof obj.material.dispose === 'function') obj.material.dispose();
      });
      ornamentGroup.remove(child);
    }

    api.interactables = api.interactables.filter((o) => o.userData.type !== 'wish');
    api.ornamentEntries = [];

    const total = wishes.length;
    wishes.forEach((w, i) => {
      const safeHex = sanitizeHex(w.color);
      const normH = 0.09 + ((i + 0.5) / Math.max(total, 6)) * 0.72;
      const pos = treeSurfacePos(
        normH > 0.85 ? 0.14 + ((i * 0.19) % 0.65) : normH,
        i * 2.15 + 0.35,
        0.2
      );
      const col = new THREE.Color(safeHex);
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.18,
        roughness: 0.22,
        metalness: 0.68,
      });
      const geo = sharedOrnGeo[w.shape] || sharedOrnGeo.sphere;
      const mesh = new THREE.Mesh(geo, mat);
      if (w.shape === 'diamond') mesh.scale.set(0.85, 1.25, 0.85);

      const holder = new THREE.Group();
      holder.add(mesh);
      holder.position.copy(pos);
      holder.lookAt(0, pos.y, 0);
      mesh.userData = {
        type: 'wish',
        id: w.id,
        label: `Doa: ${w.author}`,
        dotColor: safeHex,
      };

      api.interactables.push(mesh);
      ornamentGroup.add(holder);
      api.ornamentEntries.push({ id: w.id, holder, baseY: pos.y, phase: i * 0.9, scaleAnim: 1 });
    });
  }, [wishes]);

  if (fallback2D) {
    return (
      <FallbackTree2D onPickStar={onPickStar} onOpenGiftsList={onOpenGiftsList} />
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 z-1 touch-none select-none cursor-grab active:cursor-grabbing"
        aria-label="Pohon Natal 3D Interaktif"
      >
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>

      <div
        ref={tooltipRef}
        className="fixed z-40 pointer-events-none glass-pill rounded-full px-3 py-1 text-[11px] font-medium text-ivory flex items-center gap-1.5 whitespace-nowrap transition-opacity duration-150"
        style={{ opacity: 0, transform: 'translate(-50%, -135%)' }}
      >
        <span ref={tooltipDotRef} className="w-2 h-2 rounded-full bg-champagne-300" />
        <span ref={tooltipTextRef}>Ornamen</span>
      </div>
    </>
  );
});

export default ChristmasTree3D;
