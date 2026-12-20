import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/**
 * Fixed 3D WebGL backdrop rendering the Minerva statue between the obsidian background
 * (`z-index: 0`) and foreground page content (`z-index: 2`).
 * Automatically loads a lightweight mobile GLB (`/assets/model-mobile.glb`) on phones/tablets
 * and locks against mobile address-bar resize jumps during vertical scroll.
 */
export default function ModelBackdrop({ isVisible, onModelReady, onModelError }) {
  const containerRef = useRef(null);
  const readyCalledRef = useRef(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = 0;
    let renderer;
    let scene;
    let camera;
    let modelPivot = null;
    let baseYaw = 0.24;
    let baseY = -0.04;
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };

    const isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const isMobileView =
      typeof window !== 'undefined' && (window.innerWidth < 900 || isCoarsePointer);
    const maxPixelRatio = isMobileView ? 1.25 : 1.75;
    const primaryModelUrl = isMobileView ? '/assets/model-mobile.glb' : '/assets/model.glb';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const notifyReadyOnce = () => {
      if (readyCalledRef.current || disposed) return;
      readyCalledRef.current = true;
      setIsLoaded(true);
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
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

    let { w: lastWidth, h: lastHeight } = getStageSize();
    camera = new THREE.PerspectiveCamera(34, lastWidth / lastHeight, 0.1, 40);
    camera.position.set(0, 0.04, 3.8);
    renderer.setSize(lastWidth, lastHeight, false);

    // Cache scrollable document height so animate() never forces synchronous layout reads
    let cachedDocHeight = Math.max(
      1,
      document.documentElement.scrollHeight - (window.innerHeight || lastHeight)
    );
    const updateDocHeight = () => {
      cachedDocHeight = Math.max(
        1,
        document.documentElement.scrollHeight - (window.innerHeight || lastHeight)
      );
    };

    let docResizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      docResizeObserver = new ResizeObserver(updateDocHeight);
      docResizeObserver.observe(document.documentElement);
    }

    // Museum-grade Minerva lighting: warm antique-gold key, crimson rim, pearl hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xded0c8, 0x2a0b15, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6d591, 2.5);
    keyLight.position.set(3.2, 3.6, 4.2);
    scene.add(keyLight);

    const crimsonRim = new THREE.DirectionalLight(0xc81d46, 2.35);
    crimsonRim.position.set(-3.4, 1.4, -2.6);
    scene.add(crimsonRim);

    const frontFill = new THREE.DirectionalLight(0xd9c6bc, 0.85);
    frontFill.position.set(-1.5, -0.6, 3.4);
    scene.add(frontFill);

    const updateModelPlacement = (stageW = lastWidth, stageH = lastHeight) => {
      if (!modelPivot || !camera) return;
      const aspect = stageW / stageH;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const visibleHeight = 2 * Math.tan(vFovRad / 2) * camera.position.z;
      const visibleWidth = visibleHeight * aspect;

      if (stageW >= 900) {
        baseY = -0.04;
        modelPivot.position.set(-visibleWidth * 0.24, baseY, 0);
        modelPivot.scale.setScalar(1.0);
        baseYaw = 0.28;
      } else if (stageW >= 640) {
        baseY = 0.02;
        modelPivot.position.set(0, baseY, -0.1);
        modelPivot.scale.setScalar(0.86);
        baseYaw = 0.1;
      } else {
        // Mobile poster framing: clear the sticky navbar so the helmet crest & spear tip stay fully visible
        baseY = 0.06;
        modelPivot.position.set(0, baseY, -0.08);
        modelPivot.scale.setScalar(0.83);
        baseYaw = 0.08;
      }
    };

    const handleResize = () => {
      if (disposed || !renderer || !camera) return;
      const { w, h } = getStageSize();
      updateDocHeight();

      // Ignore height-only mobile browser URL-bar collapse/expand during vertical scroll
      if (w === lastWidth && Math.abs(h - lastHeight) < 160) {
        return;
      }

      lastWidth = w;
      lastHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
      renderer.setSize(w, h, false);
      updateModelPlacement(w, h);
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

      root.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if ('envMapIntensity' in mat) mat.envMapIntensity = 1.1;
            mat.needsUpdate = true;
          });
        }
      });

      modelPivot = new THREE.Group();
      modelPivot.add(root);
      scene.add(modelPivot);
      updateModelPlacement(lastWidth, lastHeight);
      updateDocHeight();

      // Pre-compile and paint first frame before triggering Stage 1 reveal
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      setLoadProgress(100);
      notifyReadyOnce();
    };

    const handleProgress = (progressEvent) => {
      if (disposed) return;
      if (progressEvent.total > 0) {
        const pct = Math.min(99, Math.round((progressEvent.loaded / progressEvent.total) * 100));
        setLoadProgress(pct);
      }
    };

    const loadModel = (url, allowFallback) => {
      loader.load(
        url,
        mountLoadedModel,
        handleProgress,
        (error) => {
          if (disposed) return;
          if (allowFallback && url !== '/assets/model.glb') {
            loadModel('/assets/model.glb', false);
            return;
          }
          onModelError?.(error);
        }
      );
    };

    loadModel(primaryModelUrl, true);

    const clock = new THREE.Clock();
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden || !modelPivot) return;

      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        if (!isCoarsePointer) {
          pointer.x += (pointer.targetX - pointer.x) * 0.05;
          pointer.y += (pointer.targetY - pointer.y) * 0.05;
        }

        const scrollProgress = Math.min(1, Math.max(0, window.scrollY / cachedDocHeight));

        modelPivot.rotation.y =
          baseYaw + Math.sin(t * 0.42) * 0.14 + scrollProgress * Math.PI * 0.55 + pointer.x * 0.12;
        modelPivot.rotation.x = pointer.y * 0.06;
        modelPivot.position.y = baseY + Math.sin(t * 0.85) * 0.022;
      } else {
        modelPivot.rotation.y = baseYaw;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (!isCoarsePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      docResizeObserver?.disconnect();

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
    >
      {!isLoaded && (
        <div className="model-loader-indicator">
          <div className="model-loader-ring"></div>
          <span className="model-loader-text">
            {loadProgress > 0 ? `${loadProgress}%` : 'LOADING'}
          </span>
        </div>
      )}
    </div>
  );
}
