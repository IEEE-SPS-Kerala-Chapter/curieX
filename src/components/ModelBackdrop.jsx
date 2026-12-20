import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/**
 * Fixed 3D WebGL backdrop rendering `/assets/model.glb` between the obsidian background
 * (`z-index: 0`) and foreground page content (`z-index: 2`).
 * Positions the statue cleanly in the left third of the viewport and fires `onModelReady`
 * immediately after the first rendered frame.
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
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      onModelError?.(err);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.className = 'site-model-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    scene = new THREE.Scene();

    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;
    camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.04, 3.8);
    renderer.setSize(width, height, false);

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

    const updateModelPlacement = () => {
      if (!modelPivot || !camera) return;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      const aspect = w / h;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const visibleHeight = 2 * Math.tan(vFovRad / 2) * camera.position.z;
      const visibleWidth = visibleHeight * aspect;

      if (w >= 900) {
        baseY = -0.04;
        modelPivot.position.set(-visibleWidth * 0.24, baseY, 0);
        modelPivot.scale.setScalar(1.0);
        baseYaw = 0.28;
      } else if (w >= 640) {
        baseY = 0.14;
        modelPivot.position.set(0, baseY, -0.1);
        modelPivot.scale.setScalar(0.88);
        baseYaw = 0.1;
      } else {
        // Mobile poster framing: center Athena cleanly in the upper showcase half above the text stack
        baseY = 0.24;
        modelPivot.position.set(0, baseY, -0.08);
        modelPivot.scale.setScalar(0.84);
        baseYaw = 0.08;
      }
    };

    const handleResize = () => {
      if (disposed || !renderer || !camera) return;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      updateModelPlacement();
    };

    const handlePointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointer.targetX = (e.clientX / w - 0.5) * 2;
      pointer.targetY = (e.clientY / h - 0.5) * 2;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      '/assets/model.glb',
      (gltf) => {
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
        root.rotation.y = - Math.PI / 2;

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
        updateModelPlacement();

        // Pre-compile and paint first frame before triggering Stage 1 reveal
        renderer.compile(scene, camera);
        renderer.render(scene, camera);
        setLoadProgress(100);
        notifyReadyOnce();
      },
      (progressEvent) => {
        if (disposed) return;
        if (progressEvent.total > 0) {
          const pct = Math.min(99, Math.round((progressEvent.loaded / progressEvent.total) * 100));
          setLoadProgress(pct);
        }
      },
      (error) => {
        if (disposed) return;
        onModelError?.(error);
      }
    );

    const clock = new THREE.Clock();
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden || !modelPivot) return;

      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        pointer.x += (pointer.targetX - pointer.x) * 0.05;
        pointer.y += (pointer.targetY - pointer.y) * 0.05;

        const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const scrollProgress = Math.min(1, Math.max(0, window.scrollY / docHeight));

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
      window.removeEventListener('pointermove', handlePointerMove);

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
