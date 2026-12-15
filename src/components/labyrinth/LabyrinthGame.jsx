import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DIFFICULTY_PRESETS,
  createRandomSeed,
  generatePolarMaze,
} from './engine/mazeGenerator.js';
import { advancePhysics, createPhysicsWorld, resetPhysicsWorld } from './engine/physics.js';
import { createLabyrinthInput } from './engine/input.js';
import { createLabyrinthRenderer } from './engine/renderer.js';

const TRIAL_DIFFICULTY = 'hard';
const TRIAL_PRESET = DIFFICULTY_PRESETS[TRIAL_DIFFICULTY];

function formatElapsed(sec) {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe - mins * 60;
  const wholeSec = Math.floor(rem);
  const tenths = Math.floor((rem - wholeSec) * 10);
  return `${String(mins).padStart(2, '0')}:${String(wholeSec).padStart(2, '0')}.${tenths}`;
}

/**
 * Dynamically loaded full gameplay arena for "The Minotaur's Labyrinth" (Minotaur's Trial only).
 * Minimal HUD (Time & Golden Keys only), high-sensitivity tilt, and direct touch-drag fallback.
 */
export default function LabyrinthGame({ motionPermissionGranted = false, onExit }) {
  const canvasRef = useRef(null);
  const stageWrapRef = useRef(null);
  const boardTiltRef = useRef(null);
  const dragOriginRef = useRef(null);

  const worldRef = useRef(null);
  const inputRef = useRef(null);
  const rendererRef = useRef(null);
  const hiddenPausedRef = useRef(false);
  const statusRef = useRef('playing');

  const [gameStatus, setGameStatus] = useState('playing'); // 'playing' | 'victory'
  const [calibratedFlash, setCalibratedFlash] = useState(false);
  const [hud, setHud] = useState({
    elapsed: 0,
    keysCollected: 0,
    totalKeys: TRIAL_PRESET.keyCount,
  });

  const buildFreshWorld = useCallback((nextSeed) => {
    const maze = generatePolarMaze(TRIAL_DIFFICULTY, nextSeed);
    const world = createPhysicsWorld(maze);
    worldRef.current = world;
    rendererRef.current?.clearParticles();
    statusRef.current = 'playing';
    setGameStatus('playing');
    setHud({
      elapsed: 0,
      keysCollected: 0,
      totalKeys: world.keys.length,
    });
  }, []);

  const handleRestartSameSeed = useCallback(() => {
    if (!worldRef.current) return;
    resetPhysicsWorld(worldRef.current);
    rendererRef.current?.clearParticles();
    statusRef.current = 'playing';
    setGameStatus('playing');
    setHud((prev) => ({
      ...prev,
      elapsed: 0,
      keysCollected: 0,
    }));
  }, []);

  const handleNewMaze = useCallback(() => {
    buildFreshWorld(createRandomSeed());
  }, [buildFreshWorld]);

  // Main engine lifecycle: initialize canvas, maze, physics, input, rAF loop, and complete teardown on unmount
  useEffect(() => {
    const canvas = canvasRef.current;
    const stageWrap = stageWrapRef.current;
    if (!canvas || !stageWrap) return undefined;

    const renderer = createLabyrinthRenderer(canvas);
    rendererRef.current = renderer;

    const measureAndResize = () => {
      const rect = stageWrap.getBoundingClientRect();
      const targetSize = Math.min(rect.width || 520, 620);
      renderer.resize(targetSize);
    };
    measureAndResize();

    const resizeObserver = new ResizeObserver(measureAndResize);
    resizeObserver.observe(stageWrap);

    const input = createLabyrinthInput({
      onRestart: handleRestartSameSeed,
      motionPermissionGranted,
    });
    inputRef.current = input;

    buildFreshWorld(createRandomSeed());

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Silently freeze simulation when browser tab is hidden and resume automatically on return
    const handleVisibilityChange = () => {
      hiddenPausedRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let rafId = 0;
    let lastTimestamp = performance.now();
    let lastHudSync = 0;

    const frameLoop = (now) => {
      rafId = window.requestAnimationFrame(frameLoop);

      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      const world = worldRef.current;
      if (!world) return;

      const isActive = !hiddenPausedRef.current && !world.won;

      if (isActive) {
        const target = input.getTiltTarget();
        advancePhysics(world, dt, target.x, target.y);

        if (world.won && statusRef.current !== 'victory') {
          statusRef.current = 'victory';
          setGameStatus('victory');
          setHud({
            elapsed: world.elapsedTime,
            keysCollected: world.keysCollected,
            totalKeys: world.keys.length,
          });
        }
      }

      // Subtle 3D temple frame tilt responding to board orientation (zero React re-renders)
      const normTiltX = world.tilt.maxRad > 0 ? world.tilt.x / world.tilt.maxRad : 0;
      const normTiltY = world.tilt.maxRad > 0 ? world.tilt.y / world.tilt.maxRad : 0;

      if (boardTiltRef.current && !prefersReducedMotion) {
        const rotY = (normTiltX * 5.2).toFixed(2);
        const rotX = (-normTiltY * 5.2).toFixed(2);
        boardTiltRef.current.style.transform = `perspective(960px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }

      renderer.render(world, isActive ? dt : 0, now * 0.001);

      // Throttled HUD updates (~10 Hz)
      if (now - lastHudSync >= 100 && statusRef.current === 'playing') {
        lastHudSync = now;
        setHud({
          elapsed: world.elapsedTime,
          keysCollected: world.keysCollected,
          totalKeys: world.keys.length,
        });
      }
    };

    rafId = window.requestAnimationFrame(frameLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      input.destroy();
      renderer.destroy();
      inputRef.current = null;
      rendererRef.current = null;
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Direct pointer/touch drag on the board as touch fallback
  const handleBoardPointerDown = (event) => {
    if (statusRef.current !== 'playing') return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleBoardPointerMove = (event) => {
    if (!dragOriginRef.current || !inputRef.current) return;
    if (event.buttons === 0 && event.pointerType === 'mouse') return;
    const dx = event.clientX - dragOriginRef.current.x;
    const dy = event.clientY - dragOriginRef.current.y;
    const maxDrag = 46;
    inputRef.current.setTouchTilt(dx / maxDrag, dy / maxDrag, true);
  };

  const handleBoardPointerUp = () => {
    dragOriginRef.current = null;
    inputRef.current?.setTouchTilt(0, 0, false);
  };

  const handleCalibrate = async () => {
    const input = inputRef.current;
    if (!input) return;
    await input.enableMotionSensor();
    input.calibrateSensor();
    setCalibratedFlash(true);
    window.setTimeout(() => setCalibratedFlash(false), 1400);
  };

  return (
    <div className="labyrinth-arena panel-enter">
      {/* Minimal Top HUD Bar */}
      <div className="labyrinth-hud">
        <div className="labyrinth-hud__stats">
          <div className="labyrinth-stat">
            <span className="labyrinth-stat__label">Time</span>
            <strong className="labyrinth-stat__val">{formatElapsed(hud.elapsed)}</strong>
          </div>
          <div className="labyrinth-stat">
            <span className="labyrinth-stat__label">Golden Keys</span>
            <strong className="labyrinth-stat__val labyrinth-stat__val--gold">
              {hud.keysCollected} / {hud.totalKeys}
            </strong>
          </div>
        </div>

        <div className="labyrinth-hud__actions">
          <button type="button" className="labyrinth-ctrl-btn" onClick={handleRestartSameSeed}>
            Restart
          </button>
          <button type="button" className="labyrinth-ctrl-btn" onClick={handleNewMaze}>
            New Maze
          </button>
          <button type="button" className="labyrinth-ctrl-btn" onClick={handleCalibrate}>
            {calibratedFlash ? 'Calibrated' : 'Calibrate'}
          </button>
          <button
            type="button"
            className="labyrinth-ctrl-btn labyrinth-ctrl-btn--exit"
            onClick={onExit}
          >
            Exit
          </button>
        </div>
      </div>

      {/* Centered Circular Playfield */}
      <div className="labyrinth-stage-only">
        <div ref={stageWrapRef} className="labyrinth-canvas-wrap">
          <div
            ref={boardTiltRef}
            className="labyrinth-board-frame"
            onPointerDown={handleBoardPointerDown}
            onPointerMove={handleBoardPointerMove}
            onPointerUp={handleBoardPointerUp}
            onPointerCancel={handleBoardPointerUp}
            onLostPointerCapture={handleBoardPointerUp}
          >
            <canvas
              ref={canvasRef}
              className="labyrinth-canvas"
              role="img"
              aria-label="The Minotaur's Labyrinth circular gravity maze"
            />

            {gameStatus === 'victory' && (
              <div className="labyrinth-overlay labyrinth-overlay--victory" role="dialog" aria-label="Labyrinth completed">
                <p className="eyebrow eyebrow--gold">SANCTUARY REACHED</p>
                <h3>Victory of the Labyrinth</h3>
                <p className="body-copy">
                  You guided the bronze Minotaur through the ten concentric rings into Minerva’s golden sanctuary.
                </p>
                <dl className="labyrinth-victory-stats labyrinth-victory-stats--two">
                  <div>
                    <dt>Time</dt>
                    <dd>{formatElapsed(hud.elapsed)}</dd>
                  </div>
                  <div>
                    <dt>Golden Keys</dt>
                    <dd>
                      {hud.keysCollected} / {hud.totalKeys}
                    </dd>
                  </div>
                </dl>
                <div className="labyrinth-overlay__actions">
                  <button type="button" className="btn btn--primary" onClick={handleNewMaze}>
                    Generate New Maze
                  </button>
                  <button type="button" className="btn btn--secondary" onClick={handleRestartSameSeed}>
                    Replay Maze
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="labyrinth-footer-hint">
          <strong>Desktop:</strong> Arrows / WASD to tilt · <strong>R</strong> Restart &nbsp;•&nbsp; <strong>Mobile:</strong> Tilt phone or drag directly on the board
        </p>
      </div>
    </div>
  );
}
