import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { subscribeOrbitState } from '../utils/scrollReactive.js';

/**
 * Fixed 3D WebGL backdrop rendering the Minerva statue between the obsidian background
 * (`z-index: 0`) and foreground page content (`z-index: 2`).
 * Loads the Meshopt + WebP optimized GLB (`/assets/model-mobile.glb`, 974 KB / 98.7K tris),
 * suspends requestAnimationFrame when scrolled off-screen, and locks against mobile URL-bar jitter.
 */
export default function ModelBackdrop({ isVisible, onModelReady, onModelError }) {
  const containerRef = useRef(null);
  const readyCalledRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = 0;
    let renderer;
    let scene;
    let camera;
    let modelPivot = null;
    let heroX = 0;
    let heroY = -0.14;
    let heroScale = 1.08;
    let heroYaw = 0.04;
    let sideX = 0;
    let sideY = -0.04;
    let sideScale = 1.0;
    let sideYaw = 0.28;
    let stageVisibleWidth = 4;
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };

    const isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const isMobileView =
      typeof window !== 'undefined' && (window.innerWidth < 900 || isCoarsePointer);
    // High-resolution render during initial load, Hero, About & Experience;
    // drops automatically to ultra-light low-res background once scrolled past #experience.
    // Mobile skips 4x MSAA tile-resolve overhead and uses crisp 1.35x DPR for smooth 60fps compositing.
    const getHighResDpr = () => Math.min(window.devicePixelRatio || 1, isMobileView ? 1.35 : 2);
    const lowResDpr = isMobileView ? 0.45 : 0.5;
    let isLowResMode = false;
    const primaryModelUrl = '/assets/model-mobile.glb';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const notifyReadyOnce = () => {
      if (readyCalledRef.current || disposed) return;
      readyCalledRef.current = true;
      onModelReady?.();
    };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobileView,
        alpha: true,
        powerPreference: isMobileView ? 'default' : 'high-performance',
      });
    } catch (err) {
      onModelError?.(err);
      return undefined;
    }

    container.dataset.quality = 'high';
    renderer.setPixelRatio(getHighResDpr());
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.className = 'site-model-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    scene = new THREE.Scene();

    const getStageSize = () => ({
      w: container.clientWidth || window.innerWidth || 1280,
      h: container.clientHeight || window.innerHeight || 720,
    });

    const BASE_CAMERA_Z = 4;
    let { w: lastWidth, h: lastHeight } = getStageSize();
    camera = new THREE.PerspectiveCamera(34, lastWidth / lastHeight, 0.1, 40);
    camera.position.set(0, 0.04, BASE_CAMERA_Z);
    renderer.setSize(lastWidth, lastHeight, false);

    // Museum-grade Minerva chiaroscuro lighting: overhead golden spotlight, warm key, crimson & gold rims
    const hemiLight = new THREE.HemisphereLight(0xe6d6c8, 0x16050b, 0.72);
    scene.add(hemiLight);

    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, 0.1, 0);
    scene.add(spotTarget);

    const overheadSpot = new THREE.SpotLight(0xffe6b0, 18, 18, Math.PI / 4.2, 0.78, 1.15);
    overheadSpot.position.set(0.2, 4.4, 1.9);
    overheadSpot.target = spotTarget;
    scene.add(overheadSpot);

    const keyLight = new THREE.DirectionalLight(0xf6d591, 1.85);
    keyLight.position.set(2.4, 3.8, 3.8);
    scene.add(keyLight);

    const crimsonRim = new THREE.DirectionalLight(0xc81d46, 2.45);
    crimsonRim.position.set(-3.2, 1.6, -2.6);
    scene.add(crimsonRim);

    let goldRim = null;
    if (!isMobileView) {
      goldRim = new THREE.DirectionalLight(0xecc273, 1.45);
      goldRim.position.set(3.1, 2.2, -2.4);
      scene.add(goldRim);
    }

    const frontFill = new THREE.DirectionalLight(0xd9c6bc, isMobileView ? 0.78 : 0.55);
    frontFill.position.set(-1.2, -0.4, 3.4);
    scene.add(frontFill);

    const updateModelPlacement = (stageW = lastWidth, stageH = lastHeight) => {
      if (!modelPivot || !camera) return;
      const aspect = stageW / stageH;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const visibleHeight = 2 * Math.tan(vFovRad / 2) * BASE_CAMERA_Z;
      const visibleWidth = visibleHeight * aspect;
      stageVisibleWidth = visibleWidth;

      if (stageW >= 900) {
        // Centered heroic monument framed cleanly below the top quote on Hero,
        // gliding smoothly to the left column for Manifesto & Pillars
        heroX = 0;
        heroY = -0.38;
        heroScale = 1.07;
        heroYaw = 0.04;

        sideX = -visibleWidth * 0.29;
        sideY = -0.04;
        sideScale = 0.96;
        sideYaw = 0.28;

        modelPivot.position.set(heroX, heroY, 0);
        modelPivot.scale.setScalar(heroScale);
      } else if (stageW >= 640) {
        heroX = 0;
        heroY = -0.18;
        heroScale = 0.96;
        heroYaw = 0.04;

        sideX = 0;
        sideY = 0.02;
        sideScale = 0.85;
        sideYaw = 0.14;

        modelPivot.position.set(heroX, heroY, -0.08);
        modelPivot.scale.setScalar(heroScale);
      } else {
        // Mobile spotlight framing: centered cleanly below top quote and behind foreground CURIEX wordmark
        heroX = 0;
        heroY = -0.14;
        heroScale = 0.92;
        heroYaw = 0.04;

        sideX = 0;
        sideY = 0.06;
        sideScale = 0.8;
        sideYaw = 0.12;

        modelPivot.position.set(heroX, heroY, -0.08);
        modelPivot.scale.setScalar(heroScale);
      }
    };

    const handleResize = () => {
      if (disposed || !renderer || !camera) return;
      const { w, h } = getStageSize();

      // Ignore height-only mobile browser URL-bar collapse/expand during vertical scroll
      if (w === lastWidth && Math.abs(h - lastHeight) < 160) {
        return;
      }

      lastWidth = w;
      lastHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isLowResMode ? lowResDpr : getHighResDpr());
      renderer.setSize(w, h, false);
      updateModelPlacement(w, h);
      if (isLowResMode && modelPivot) {
        renderer.render(scene, camera);
      }
    };

    const handlePointerMove = (e) => {
      const w = lastWidth || 1;
      const h = lastHeight || 1;
      pointer.targetX = (e.clientX / w - 0.5) * 2;
      pointer.targetY = (e.clientY / h - 0.5) * 2;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    if (!isCoarsePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    const mountLoadedModel = (gltf) => {
      if (disposed) return;

      const root = gltf.scene;
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxHeight = Math.max(size.y, 0.001);
      const normalizedScale = 2.08 / maxHeight;
      root.scale.setScalar(normalizedScale);
      root.position.set(
        -center.x * normalizedScale,
        -center.y * normalizedScale,
        -center.z * normalizedScale
      );
      // Rotate model 90deg around Y so its front faces forward
      root.rotation.y = -Math.PI / 2;

      const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy?.() || 1, 4);
      root.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if ('envMapIntensity' in mat) mat.envMapIntensity = 1.1;
            if (mat.map && maxAniso > 1) mat.map.anisotropy = maxAniso;
            mat.needsUpdate = true;
          });
        }
      });

      modelPivot = new THREE.Group();
      modelPivot.add(root);
      scene.add(modelPivot);
      updateModelPlacement(lastWidth, lastHeight);

      // Pre-compile and paint first frame before revealing the scene
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      notifyReadyOnce();
      syncLoop();
    };

    const loadModel = (url) => {
      loader.load(
        url,
        mountLoadedModel,
        undefined,
        (error) => {
          if (disposed) return;
          onModelError?.(error);
        }
      );
    };

    const clock = new THREE.Clock();
    let smoothOrbit = 0;
    let targetOrbit = 0;
    let stageVisible = true;
    let lastFrameTime = 0;
    const mobileFrameIntervalMs = isMobileView ? 42 : 0;

    const animate = (now) => {
      if (disposed || document.hidden || !modelPivot || !stageVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);

      if (mobileFrameIntervalMs && now - lastFrameTime < mobileFrameIntervalMs) {
        return;
      }
      lastFrameTime = now;

      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        if (!isCoarsePointer) {
          pointer.x += (pointer.targetX - pointer.x) * 0.05;
          pointer.y += (pointer.targetY - pointer.y) * 0.05;
        }

        smoothOrbit += (targetOrbit - smoothOrbit) * 0.09;

        // Smoothly glide Minerva from Hero center (0) into the left column (Manifesto & Pillars)
        const glideLinear = Math.min(1, Math.max(0, smoothOrbit / 0.48));
        const glide = glideLinear * glideLinear * (3 - 2 * glideLinear);
        const curX = heroX + (sideX - heroX) * glide;
        const curY = heroY + (sideY - heroY) * glide;
        const curScale = heroScale + (sideScale - heroScale) * glide;
        const curYaw = heroYaw + (sideYaw - heroYaw) * glide;

        const desktopSweep = lastWidth >= 900 ? Math.sin(smoothOrbit * Math.PI) * (stageVisibleWidth * 0.015) * glide : 0;
        modelPivot.position.x = curX - desktopSweep;
        modelPivot.position.y = curY + Math.sin(t * 0.75) * 0.015 + Math.sin(smoothOrbit * Math.PI) * 0.025;
        modelPivot.scale.setScalar(curScale);
        modelPivot.rotation.y =
          curYaw + smoothOrbit * Math.PI * 0.26 + Math.sin(t * 0.38) * 0.05 + pointer.x * 0.075;
        modelPivot.rotation.x = pointer.y * 0.035 + Math.sin(smoothOrbit * Math.PI) * 0.02;
        camera.position.z = BASE_CAMERA_Z - Math.sin(smoothOrbit * Math.PI) * 0.14;

        overheadSpot.position.x = curX * 0.75 + 0.18;
        spotTarget.position.x = curX;
        overheadSpot.intensity = 18 * (1 - glide * 0.42);
      } else {
        const glideLinear = Math.min(1, Math.max(0, targetOrbit / 0.48));
        const glide = glideLinear * glideLinear * (3 - 2 * glideLinear);
        const curX = heroX + (sideX - heroX) * glide;
        const curY = heroY + (sideY - heroY) * glide;
        const curScale = heroScale + (sideScale - heroScale) * glide;
        const curYaw = heroYaw + (sideYaw - heroYaw) * glide;
        modelPivot.position.set(curX, curY, lastWidth >= 900 ? 0 : -0.08);
        modelPivot.scale.setScalar(curScale);
        modelPivot.rotation.y = curYaw + targetOrbit * Math.PI * 0.26;
        overheadSpot.position.x = curX * 0.75 + 0.18;
        spotTarget.position.x = curX;
      }

      renderer.render(scene, camera);
    };

    // Dynamically switch between crisp High-Res (initial load, Hero, About, Experience)
    // and ultra-light Low-Res Background mode once scrolled past #experience.
    const applyQualityMode = (nextLowRes) => {
      if (disposed || nextLowRes === isLowResMode) return;
      isLowResMode = nextLowRes;
      container.dataset.quality = nextLowRes ? 'low' : 'high';
      container.classList.toggle('is-low-res', nextLowRes);

      renderer.setPixelRatio(nextLowRes ? lowResDpr : getHighResDpr());
      renderer.setSize(lastWidth, lastHeight, false);

      overheadSpot.visible = !nextLowRes;
      if (goldRim) goldRim.visible = !nextLowRes;
      crimsonRim.intensity = nextLowRes ? 1.55 : 2.45;
      keyLight.intensity = nextLowRes ? 1.4 : 1.85;

      if (modelPivot) {
        renderer.render(scene, camera);
      }
      syncLoop();
    };

    let qualityRafId = 0;
    const evaluateQualityFromScroll = () => {
      qualityRafId = 0;
      const expEl = document.getElementById('experience');
      if (!expEl) {
        applyQualityMode(false);
        return;
      }
      const expBottom = expEl.getBoundingClientRect().bottom;
      applyQualityMode(expBottom <= 64);
    };

    const scheduleQualityCheck = () => {
      if (!qualityRafId) {
        qualityRafId = window.requestAnimationFrame(evaluateQualityFromScroll);
      }
    };

    // Fully suspend WebGL requestAnimationFrame when in low-res background mode,
    // scrolled past Hero+About, or tab hidden
    const syncLoop = () => {
      const shouldRun =
        !disposed && !document.hidden && Boolean(modelPivot) && stageVisible && !isLowResMode;
      if (shouldRun && !rafId) {
        rafId = window.requestAnimationFrame(animate);
      } else if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const unsubOrbit = subscribeOrbitState((state) => {
      targetOrbit = Math.min(1, Math.max(0, state.progress || 0));
      const nextVisible = state.visible !== false;
      if (nextVisible !== stageVisible) {
        stageVisible = nextVisible;
        syncLoop();
      }
    });

    const handleVisibility = () => syncLoop();
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('scroll', scheduleQualityCheck, { passive: true });
    evaluateQualityFromScroll();

    loadModel(primaryModelUrl);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (qualityRafId) window.cancelAnimationFrame(qualityRafId);
      unsubOrbit();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('scroll', scheduleQualityCheck);
      window.removeEventListener('resize', handleResize);
      if (!isCoarsePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }

      if (modelPivot) {
        modelPivot.traverse((obj) => {
          if (obj.isMesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((mat) => {
              if (!mat) return;
              for (const val of Object.values(mat)) {
                if (val && typeof val === 'object' && 'isTexture' in val && val.isTexture) {
                  val.dispose();
                }
              }
              mat.dispose();
            });
          }
        });
      }

      renderer?.dispose();
      if (canvas && canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [onModelError, onModelReady]);

  return (
    <div
      ref={containerRef}
      className={`site-model-layer ${isVisible ? 'is-visible' : ''}`}
      aria-hidden="true"
    />
  );
}
