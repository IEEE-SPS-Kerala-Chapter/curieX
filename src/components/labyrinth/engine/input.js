/**
 * Unified Input Controller for "The Minotaur's Labyrinth".
 * - Desktop: Arrow keys / WASD (2-axis board tilt), Space (pause/resume), R (restart)
 * - Mobile: DeviceOrientationEvent (calibrated neutral pitch & roll, orientation-aware, smoothed, configurable sensitivity)
 * - Fallback: Touch / pointer virtual tilt pad
 * - Zero listeners registered until instantiated; complete teardown in destroy().
 */

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function createLabyrinthInput({ onTogglePause, onRestart, motionPermissionGranted = false }) {
  const keysDown = new Set();
  const touchTilt = { active: false, x: 0, y: 0 };
  const sensor = {
    supported: typeof window !== 'undefined' && 'DeviceOrientationEvent' in window,
    active: false,
    permissionGranted: motionPermissionGranted,
    calibrated: false,
    neutralBeta: 35,
    neutralGamma: 0,
    rawBeta: 35,
    rawGamma: 0,
    smoothX: 0,
    smoothY: 0,
    sensitivity: 2.2,
  };

  let orientationHandler = null;

  const isTypingInField = (target) => {
    if (!target || !(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  };

  const handleKeyDown = (event) => {
    if (isTypingInField(event.target)) return;

    const code = event.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD'
    ) {
      event.preventDefault();
      keysDown.add(code);
      return;
    }

    if (code === 'Space' && onTogglePause) {
      event.preventDefault();
      if (!event.repeat) onTogglePause();
      return;
    }

    if (code === 'KeyR' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (!event.repeat) onRestart?.();
    }
  };

  const handleKeyUp = (event) => {
    keysDown.delete(event.code);
  };

  const handleWindowBlur = () => {
    keysDown.clear();
  };

  const getScreenOrientationAngle = () => {
    if (typeof window === 'undefined') return 0;
    if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
      return window.screen.orientation.angle;
    }
    if (typeof window.orientation === 'number') {
      return window.orientation;
    }
    return 0;
  };

  const attachMotionListener = () => {
    if (!sensor.supported || orientationHandler) return;

    orientationHandler = (event) => {
      if (typeof event.beta !== 'number' || typeof event.gamma !== 'number') return;

      sensor.rawBeta = event.beta;
      sensor.rawGamma = event.gamma;

      if (!sensor.calibrated) {
        sensor.neutralBeta = event.beta;
        sensor.neutralGamma = event.gamma;
        sensor.calibrated = true;
      }

      const dBeta = event.beta - sensor.neutralBeta;
      const dGamma = event.gamma - sensor.neutralGamma;

      // Map portrait / landscape screen orientations to consistent board X/Y axes
      const angle = getScreenOrientationAngle();
      let axisX = dGamma;
      let axisY = dBeta;
      if (angle === 90) {
        axisX = dBeta;
        axisY = -dGamma;
      } else if (angle === -90 || angle === 270) {
        axisX = -dBeta;
        axisY = dGamma;
      } else if (angle === 180) {
        axisX = -dGamma;
        axisY = -dBeta;
      }

      // High-sensitivity mapping (~12-13 degrees of tilt reaches full board tilt at default 2.2x)
      const maxDeg = 28 / sensor.sensitivity;
      const normX = clamp(axisX / maxDeg, -1, 1);
      const normY = clamp(axisY / maxDeg, -1, 1);

      // Responsive low-pass smoothing
      sensor.smoothX += (normX - sensor.smoothX) * 0.42;
      sensor.smoothY += (normY - sensor.smoothY) * 0.42;
      sensor.active = true;
    };

    window.addEventListener('deviceorientation', orientationHandler, { passive: true });
  };

  const handleOrientationChange = () => {
    sensor.calibrated = false;
  };

  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleWindowBlur);
  window.addEventListener('orientationchange', handleOrientationChange);

  // Attach DeviceOrientation automatically when no explicit iOS permission gate exists,
  // or when permission was already granted by clicking Start.
  const needsIOSPermission =
    typeof window !== 'undefined' &&
    typeof window.DeviceOrientationEvent !== 'undefined' &&
    typeof window.DeviceOrientationEvent.requestPermission === 'function';

  if (sensor.supported && (!needsIOSPermission || sensor.permissionGranted)) {
    attachMotionListener();
  }

  return {
    getTiltTarget() {
      // 1. Touch virtual pad takes priority when actively pressed
      if (touchTilt.active) {
        return { x: touchTilt.x, y: touchTilt.y, source: 'touch' };
      }

      // 2. Desktop keyboard 2-axis tilt
      let kx = 0;
      let ky = 0;
      if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) kx -= 1;
      if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) kx += 1;
      if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) ky -= 1;
      if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) ky += 1;

      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        return { x: kx / len, y: ky / len, source: 'keyboard' };
      }

      // 3. Calibrated mobile motion sensor
      if (sensor.active) {
        const deadZone = 0.015;
        const sx = Math.abs(sensor.smoothX) < deadZone ? 0 : sensor.smoothX;
        const sy = Math.abs(sensor.smoothY) < deadZone ? 0 : sensor.smoothY;
        return { x: sx, y: sy, source: 'sensor' };
      }

      return { x: 0, y: 0, source: 'idle' };
    },

    setTouchTilt(nx, ny, active) {
      touchTilt.active = Boolean(active);
      touchTilt.x = active ? clamp(nx, -1, 1) : 0;
      touchTilt.y = active ? clamp(ny, -1, 1) : 0;
    },

    calibrateSensor() {
      sensor.neutralBeta = sensor.rawBeta;
      sensor.neutralGamma = sensor.rawGamma;
      sensor.calibrated = true;
      sensor.smoothX = 0;
      sensor.smoothY = 0;
    },

    setSensitivity(value) {
      sensor.sensitivity = clamp(Number(value) || 2.2, 1.0, 3.5);
    },

    async enableMotionSensor() {
      if (!sensor.supported) return false;
      if (needsIOSPermission && !sensor.permissionGranted) {
        try {
          const result = await window.DeviceOrientationEvent.requestPermission();
          if (result === 'granted') {
            sensor.permissionGranted = true;
            attachMotionListener();
            return true;
          }
          return false;
        } catch {
          return false;
        }
      }
      attachMotionListener();
      return true;
    },

    isSensorActive() {
      return sensor.active;
    },

    destroy() {
      keysDown.clear();
      touchTilt.active = false;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('orientationchange', handleOrientationChange);
      if (orientationHandler) {
        window.removeEventListener('deviceorientation', orientationHandler);
        orientationHandler = null;
      }
    },
  };
}
