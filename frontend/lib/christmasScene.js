import * as THREE from 'three';
import { GIFTS, MOODS, TREE_STYLES } from './constants';
import {
  BULB_COUNT,
  SNOW_COUNT,
  TIERS,
  createRadialTex,
  createStarGeo,
  getBaseRadius,
  treeSurfacePos,
} from './treeSceneUtils';

export function createChristmasScene({
  canvas,
  propsRef,
  tooltipRef,
  tooltipDotRef,
  tooltipTextRef,
  onFallback,
}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !propsRef.current.liteMode,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (_err) {
    onFallback?.();
    return null;
  }

  const cap = propsRef.current.liteMode ? 1 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    80
  );

  const cam = {
    theta: 0.3,
    phi: 1.3,
    radius: getBaseRadius(),
    targetTheta: 0.3,
    targetPhi: 1.3,
    targetRadius: getBaseRadius(),
    lookAt: new THREE.Vector3(0, 2.7, 0),
    targetLookAt: new THREE.Vector3(0, 2.7, 0),
    dragging: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
    pinch: 0,
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const startTime = performance.now();
  const tmpColor = new THREE.Color();
  const interactables = [];

  const glowTex = createRadialTex('rgba(255,245,210,1)', 'rgba(245,208,138,0.35)');
  const shadowTex = createRadialTex('rgba(0,0,0,0.6)', 'rgba(0,0,0,0.22)');
  const sharedOrnGeo = {
    sphere: new THREE.SphereGeometry(0.17, 16, 12),
    diamond: new THREE.OctahedronGeometry(0.185, 0),
    star: createStarGeo(0.2, 0.09, 0.065),
  };

  scene.add(new THREE.HemisphereLight(0xd9f2e6, 0x16121f, 0.85));
  const keyLight = new THREE.DirectionalLight(0xffe4b8, 1.05);
  keyLight.position.set(6, 10, 7);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x73a8ff, 0.55);
  rimLight.position.set(-7, 6, -6);
  scene.add(rimLight);

  const shadowPlane = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 32),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.01;
  scene.add(shadowPlane);

  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 2.38, 0.07, 36),
    new THREE.MeshStandardMaterial({ color: 0x7b1d28, roughness: 0.85 })
  );
  skirt.position.y = 0.045;
  scene.add(skirt);

  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.36, 1.25, 12),
    new THREE.MeshStandardMaterial({ color: 0x4b2f1f, roughness: 0.9 })
  );
  trunk.position.y = 0.62;
  treeGroup.add(trunk);

  const tierMeshes = [];

  const initColors = (TREE_STYLES[propsRef.current.treeStyle] || TREE_STYLES.classic).colors;
  TIERS.forEach((t, i) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(t.radius, t.height, 22, 1),
      new THREE.MeshStandardMaterial({
        color: initColors[i],
        roughness: 0.78,
        flatShading: true,
      })
    );
    cone.position.y = t.yBottom + t.height / 2;
    cone.rotation.y = i * 0.4;
    treeGroup.add(cone);
    tierMeshes.push(cone);
  });

  const pts = [];
  for (let i = 0; i <= 56; i += 1) {
    const f = i / 56;
    pts.push(treeSurfacePos(f * 0.9, f * Math.PI * 2 * 3.5, 0.09));
  }
  const garland = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.036, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xe6be68, metalness: 0.8, roughness: 0.28 })
  );
  treeGroup.add(garland);

  const starMesh = new THREE.Mesh(
    createStarGeo(0.45, 0.19, 0.12),
    new THREE.MeshStandardMaterial({
      color: 0xffdf8d,
      emissive: 0xffc652,
      emissiveIntensity: 1.0,
      metalness: 0.75,
      roughness: 0.2,
    })
  );
  starMesh.position.y = 5.55;
  starMesh.userData = { type: 'star', label: 'Bintang Pengharapan', dotColor: '#f5d08a' };
  treeGroup.add(starMesh);
  interactables.push(starMesh);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffe4a0,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  starHalo.scale.set(2.3, 2.3, 1);
  starHalo.position.y = 5.55;
  treeGroup.add(starHalo);

  const bulbInstanced = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.068, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    BULB_COUNT
  );
  const dummy = new THREE.Object3D();
  const bulbMeta = [];
  const moodInit = (MOODS[propsRef.current.mood] || MOODS.cozy).lights;
  for (let i = 0; i < BULB_COUNT; i += 1) {
    const t = i / BULB_COUNT;
    dummy.position.copy(treeSurfacePos(0.04 + t * 0.89, i * 2.39996, 0.12));
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bulbInstanced.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(moodInit[i % moodInit.length]);
    bulbInstanced.setColorAt(i, tmpColor);
    bulbMeta.push({
      phase: Math.random() * Math.PI * 2,
      speed: 1.6 + Math.random() * 2.2,
      colorIdx: i % 4,
    });
  }
  bulbInstanced.instanceMatrix.needsUpdate = true;
  if (bulbInstanced.instanceColor) bulbInstanced.instanceColor.needsUpdate = true;
  treeGroup.add(bulbInstanced);

  const ornamentGroup = new THREE.Group();
  treeGroup.add(ornamentGroup);

  const giftGroup = new THREE.Group();
  scene.add(giftGroup);
  const giftEntries = [];
  GIFTS.forEach((g) => {
    const grp = new THREE.Group();
    grp.position.set(g.pos.x, 0, g.pos.z);
    grp.rotation.y = g.rotY;

    const boxMat = new THREE.MeshStandardMaterial({ color: g.color, roughness: 0.45 });
    const ribMat = new THREE.MeshStandardMaterial({ color: g.ribbon, roughness: 0.3, metalness: 0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(g.size.w, g.size.h, g.size.d), boxMat);
    body.position.y = g.size.h / 2 + 0.05;
    grp.add(body);

    const r1 = new THREE.Mesh(
      new THREE.BoxGeometry(g.size.w + 0.02, g.size.h + 0.01, 0.085),
      ribMat
    );
    r1.position.y = g.size.h / 2 + 0.05;
    grp.add(r1);

    const r2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, g.size.h + 0.01, g.size.d + 0.02),
      ribMat
    );
    r2.position.y = g.size.h / 2 + 0.05;
    grp.add(r2);

    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(g.size.w + 0.06, 0.1, g.size.d + 0.06),
      boxMat
    );
    lid.position.y = g.size.h + 0.08;
    grp.add(lid);

    grp.traverse((child) => {
      if (child.isMesh) {
        child.userData = {
          type: 'gift',
          id: g.id,
          label: `Kado: ${g.title}`,
          dotColor: '#fb7185',
        };
        interactables.push(child);
      }
    });

    giftGroup.add(grp);
    giftEntries.push({ id: g.id, lid, baseLidY: g.size.h + 0.08, anim: 0, pos: g.pos });
  });

  const snowPos = new Float32Array(SNOW_COUNT * 3);
  const snowVel = new Float32Array(SNOW_COUNT);
  for (let i = 0; i < SNOW_COUNT; i += 1) {
    snowPos[i * 3] = (Math.random() - 0.5) * 20;
    snowPos[i * 3 + 1] = Math.random() * 13;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    snowVel[i] = 0.015 + Math.random() * 0.02;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      size: 0.19,
      map: glowTex,
      color: 0xeaf4ff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(snowPoints);

  const api = {
    renderer,
    scene,
    camera,
    cam,
    tierMeshes,
    starMesh,
    keyLight,
    rimLight,
    ornamentGroup,
    sharedOrnGeo,
    interactables,
    ornamentEntries: [],
    giftEntries,
    paused: false,
  };

  const hideTooltip = () => {
    if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
    canvas.style.cursor = 'grab';
  };

  const updateNDC = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  };

  const pickAt = (clientX, clientY) => {
    updateNDC(clientX, clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(api.interactables, false);
    if (!hits.length) return;
    const d = hits[0].object.userData;
    if (d.type === 'star') propsRef.current.onPickStar?.();
    else if (d.type === 'gift') propsRef.current.onPickGift?.(d.id);
    else if (d.type === 'wish') propsRef.current.onPickWish?.(d.id);
  };

  const onDown = (x, y) => {
    cam.dragging = true;
    cam.lastX = x;
    cam.lastY = y;
    cam.moved = 0;
    hideTooltip();
    propsRef.current.onFirstInteract?.();
  };
  const onMove = (x, y) => {
    if (!cam.dragging) return;
    const dx = x - cam.lastX;
    const dy = y - cam.lastY;
    cam.moved += Math.hypot(dx, dy);
    cam.targetTheta -= dx * 0.0072;
    cam.targetPhi = Math.max(0.45, Math.min(1.5, cam.targetPhi - dy * 0.006));
    cam.lastX = x;
    cam.lastY = y;
  };
  const onUp = (x, y, target) => {
    if (cam.dragging && cam.moved < 8 && target === canvas) pickAt(x, y);
    cam.dragging = false;
  };

  const handleMouseDown = (e) => onDown(e.clientX, e.clientY);
  const handleMouseLeave = () => hideTooltip();
  const handleMouseMove = (e) => {
    onMove(e.clientX, e.clientY);
    if (!cam.dragging && e.target === canvas && !propsRef.current.modalOpen) {
      updateNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(api.interactables, false);
      if (hits.length && hits[0].object.userData.label && tooltipRef.current) {
        canvas.style.cursor = 'pointer';
        if (tooltipTextRef.current) {
          tooltipTextRef.current.textContent = hits[0].object.userData.label;
        }
        if (tooltipDotRef.current) {
          tooltipDotRef.current.style.backgroundColor =
            hits[0].object.userData.dotColor || '#f5d08a';
        }
        tooltipRef.current.style.left = `${e.clientX}px`;
        tooltipRef.current.style.top = `${e.clientY}px`;
        tooltipRef.current.style.opacity = '1';
      } else {
        hideTooltip();
      }
    }
  };
  const handleMouseUp = (e) => onUp(e.clientX, e.clientY, e.target);
  const handleWheel = (e) => {
    e.preventDefault();
    cam.targetRadius = Math.max(4.8, Math.min(18, cam.targetRadius + e.deltaY * 0.008));
  };
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
    else if (e.touches.length === 2) {
      cam.dragging = false;
      cam.pinch = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  };
  const handleTouchMove = (e) => {
    if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    else if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      cam.targetRadius = Math.max(
        4.8,
        Math.min(18, cam.targetRadius + (cam.pinch - dist) * 0.025)
      );
      cam.pinch = dist;
    }
  };
  const handleTouchEnd = (e) => {
    if (e.changedTouches.length === 1) {
      onUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY, e.target);
    }
  };
  const handleResize = () => {
    camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  const handleVisibility = () => {
    api.paused = document.hidden;
  };
  const handleContextLost = (e) => {
    e.preventDefault();
    api.paused = true;
  };
  const handleContextRestored = () => {
    api.paused = false;
  };

  canvas.addEventListener('mousedown', handleMouseDown);
  canvas.addEventListener('mouseleave', handleMouseLeave);
  canvas.addEventListener('wheel', handleWheel, { passive: false });
  canvas.addEventListener('touchstart', handleTouchStart, { passive: true });
  canvas.addEventListener('touchmove', handleTouchMove, { passive: true });
  canvas.addEventListener('touchend', handleTouchEnd);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
  window.addEventListener('resize', handleResize);
  document.addEventListener('visibilitychange', handleVisibility);

  let rafId = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (api.paused) return;

    const t = (performance.now() - startTime) * 0.001;
    const cur = propsRef.current;

    if (cur.autoRotate && !cam.dragging) cam.targetTheta += 0.0022;
    cam.theta += (cam.targetTheta - cam.theta) * 0.08;
    cam.phi += (cam.targetPhi - cam.phi) * 0.08;
    cam.radius += (cam.targetRadius - cam.radius) * 0.08;
    cam.lookAt.lerp(cam.targetLookAt, 0.08);

    camera.position.x = cam.lookAt.x + cam.radius * Math.sin(cam.phi) * Math.sin(cam.theta);
    camera.position.y = cam.lookAt.y + cam.radius * Math.cos(cam.phi);
    camera.position.z = cam.lookAt.z + cam.radius * Math.sin(cam.phi) * Math.cos(cam.theta);
    camera.lookAt(cam.lookAt);

    starMesh.rotation.y = t * 0.55;
    const haloScale = 2.25 + Math.sin(t * 2.4) * 0.18;
    starHalo.scale.set(haloScale, haloScale, 1);

    if (bulbInstanced.instanceColor) {
      const moodLights = (MOODS[cur.mood] || MOODS.cozy).lights;
      const brightness = cur.lightIntensity / 100;
      for (let i = 0; i < BULB_COUNT; i += 1) {
        const meta = bulbMeta[i];
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * meta.speed + meta.phase));
        tmpColor
          .setHex(moodLights[meta.colorIdx % moodLights.length])
          .multiplyScalar(Math.min(1.3, twinkle * brightness));
        bulbInstanced.setColorAt(i, tmpColor);
      }
      bulbInstanced.instanceColor.needsUpdate = true;
    }

    for (let i = 0; i < api.ornamentEntries.length; i += 1) {
      const o = api.ornamentEntries[i];
      o.holder.position.y = o.baseY + Math.sin(t * 1.4 + o.phase) * 0.018;
      if (o.scaleAnim > 1.005) {
        o.scaleAnim += (1 - o.scaleAnim) * 0.09;
        o.holder.scale.setScalar(o.scaleAnim);
      }
    }

    for (let i = 0; i < giftEntries.length; i += 1) {
      const g = giftEntries[i];
      if (g.anim > 0) {
        g.anim = Math.max(0, g.anim - 0.022);
        g.lid.position.y = g.baseLidY + Math.sin(g.anim * Math.PI) * 0.42;
      }
    }

    const showSnow = cur.snowOn && !cur.liteMode;
    snowPoints.visible = showSnow;
    if (showSnow) {
      const pos = snowPoints.geometry.attributes.position.array;
      for (let i = 0; i < SNOW_COUNT; i += 1) {
        pos[i * 3 + 1] -= snowVel[i];
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 12.8;
      }
      snowPoints.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  };

  animate();

  function dispose() {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('mousedown', handleMouseDown);
    canvas.removeEventListener('mouseleave', handleMouseLeave);
    canvas.removeEventListener('wheel', handleWheel);
    canvas.removeEventListener('touchstart', handleTouchStart);
    canvas.removeEventListener('touchmove', handleTouchMove);
    canvas.removeEventListener('touchend', handleTouchEnd);
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibility);

    const disposedGeo = new Set();
    const disposedMat = new Set();
    scene.traverse((obj) => {
      if (obj.geometry && !disposedGeo.has(obj.geometry)) {
        obj.geometry.dispose();
        disposedGeo.add(obj.geometry);
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && !disposedMat.has(m)) {
            m.dispose();
            disposedMat.add(m);
          }
        });
      }
    });
    Object.values(sharedOrnGeo).forEach((g) => {
      if (!disposedGeo.has(g)) g.dispose();
    });
    glowTex.dispose();
    shadowTex.dispose();
    renderer.dispose();
  }

  return { api, dispose };
}
