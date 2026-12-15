/**
 * Fixed-timestep 2D Rigid-Body Polar Physics Engine for "The Minotaur's Labyrinth".
 * - Gravity is downward in world space and transformed into the tilted maze plane via (tiltX, tiltY)
 * - Exact circle-vs-arc and circle-vs-radial-segment capsule collision resolution
 * - Sub-stepped integration + multi-pass positional separation prevents tunneling at any speed
 * - Realistic rolling momentum, rolling friction, air resistance, and natural rest settling
 */

export const FIXED_DT = 1 / 120;
const MAX_FRAME_DT = 0.05;
const TWO_PI = Math.PI * 2;
const COLLISION_COUNT_COOLDOWN = 0.16;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function wrapAngleSigned(angle) {
  let a = angle % TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  if (a <= -Math.PI) a += TWO_PI;
  return a;
}

function normalizeAnglePositive(angle) {
  let a = angle % TWO_PI;
  if (a < 0) a += TWO_PI;
  return a;
}

/**
 * Resolves a single circle-vs-capsule contact at closest point (cx, cy).
 */
function resolvePointContact(ball, cx, cy, minDist, restitution, impacts) {
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const distSq = dx * dx + dy * dy;
  if (distSq >= minDist * minDist) return false;

  const dist = Math.sqrt(distSq);
  let nx;
  let ny;
  if (dist > 1e-7) {
    nx = dx / dist;
    ny = dy / dist;
  } else {
    // Degenerate overlap fallback: push radially inward/outward cleanly
    const r = Math.hypot(ball.x, ball.y) || 1;
    nx = ball.x / r;
    ny = ball.y / r;
  }

  const penetration = minDist - dist;
  ball.x += nx * penetration;
  ball.y += ny * penetration;

  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    const impactSpeed = -vn;
    const bounce = impactSpeed > 0.045 ? restitution : 0;
    const impulse = -(1 + bounce) * vn;
    ball.vx += nx * impulse;
    ball.vy += ny * impulse;

    // Slight tangential bronze-on-marble wall friction
    const tx = -ny;
    const ty = nx;
    const vt = ball.vx * tx + ball.vy * ty;
    ball.vx -= tx * vt * 0.035;
    ball.vy -= ty * vt * 0.035;

    if (impactSpeed > 0.085) {
      impacts.push({ x: cx, y: cy, nx, ny, speed: impactSpeed });
    }
  }

  return true;
}

export function createPhysicsWorld(maze) {
  const { startPos, geometry, difficulty, keys } = maze;

  return {
    maze,
    ball: {
      x: startPos.x,
      y: startPos.y,
      vx: 0,
      vy: 0,
      radius: geometry.ballRadius,
      rollPhase: 0,
      heading: Math.atan2(-startPos.y, -startPos.x),
      spinX: 0,
      spinY: 0,
      speed: 0,
    },
    tilt: {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      maxRad: difficulty.maxTiltRad,
    },
    keys: keys.map((k) => ({ ...k, collected: false })),
    keysCollected: 0,
    collisions: 0,
    lastCollisionTime: -10,
    elapsedTime: 0,
    accumulator: 0,
    won: false,
    exitProximity: 0,
    recentImpacts: [],
    recentPickups: [],
  };
}

export function resetPhysicsWorld(world) {
  const fresh = createPhysicsWorld(world.maze);
  Object.assign(world, fresh);
  return world;
}

/**
 * Steps the rigid-body simulation by one fixed timestep (`FIXED_DT`).
 */
export function stepPhysicsFixed(world, targetTiltXNorm, targetTiltYNorm, dt = FIXED_DT) {
  if (world.won) return;

  const { ball, tilt, maze } = world;
  const { difficulty, geometry, walls } = maze;
  const { innerChamberRadius, outerRadius, ringWidth, rings, wallHalfThick } = geometry;

  world.elapsedTime += dt;

  // 1. Smoothly interpolate 2-axis board tilt angles
  const clampedNormX = clamp(targetTiltXNorm, -1, 1);
  const clampedNormY = clamp(targetTiltYNorm, -1, 1);
  tilt.targetX = clampedNormX * tilt.maxRad;
  tilt.targetY = clampedNormY * tilt.maxRad;

  const tiltLerp = 1 - Math.exp(-22 * dt);
  tilt.x += (tilt.targetX - tilt.x) * tiltLerp;
  tilt.y += (tilt.targetY - tilt.y) * tiltLerp;

  // 2. Transform world-space downward gravity (0, 0, -g) into local maze plane
  const ax = difficulty.gravity * Math.sin(tilt.x);
  const ay = difficulty.gravity * Math.sin(tilt.y);

  ball.vx += ax * dt;
  ball.vy += ay * dt;

  // 3. Air resistance (viscous drag) and Coulomb rolling friction
  const dragFactor = Math.exp(-difficulty.airDrag * dt);
  ball.vx *= dragFactor;
  ball.vy *= dragFactor;

  const speedBeforeFriction = Math.hypot(ball.vx, ball.vy);
  if (speedBeforeFriction > 1e-6) {
    const frictionDecel = difficulty.rollingFriction * dt;
    if (speedBeforeFriction <= frictionDecel) {
      ball.vx = 0;
      ball.vy = 0;
    } else {
      const scale = (speedBeforeFriction - frictionDecel) / speedBeforeFriction;
      ball.vx *= scale;
      ball.vy *= scale;
    }
  }

  // Clamp maximum linear speed so single-step motion never exceeds 25% of ball radius
  const maxStepSpeed = (ball.radius * 0.25) / dt;
  const speedNow = Math.hypot(ball.vx, ball.vy);
  if (speedNow > maxStepSpeed) {
    const s = maxStepSpeed / speedNow;
    ball.vx *= s;
    ball.vy *= s;
  }

  // 4. Integrate position
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // 5. Resolve collisions against nearby polar arc & radial walls (3 solver iterations)
  const stepImpacts = [];
  const minDist = ball.radius + wallHalfThick;
  const { arcsByBoundary, radialsByRing } = walls;

  for (let iter = 0; iter < 3; iter += 1) {
    const rNow = Math.hypot(ball.x, ball.y);
    const thetaNow = normalizeAnglePositive(Math.atan2(ball.y, ball.x));
    const approxRing = clamp(Math.floor((rNow - innerChamberRadius) / ringWidth), 0, rings - 1);

    // Check concentric arc boundaries near the ball's current ring
    const minB = Math.max(0, approxRing - 1);
    const maxB = Math.min(rings, approxRing + 2);
    for (let b = minB; b <= maxB; b += 1) {
      const bucket = arcsByBoundary[b];
      if (bucket.length === 0) continue;
      if (Math.abs(rNow - bucket[0].radius) > minDist + ringWidth * 0.65) continue;

      for (let i = 0; i < bucket.length; i += 1) {
        const arc = bucket[i];
        const diff = wrapAngleSigned(thetaNow - arc.aMid);
        // Quick angular broad-phase skip
        if (Math.abs(diff) > arc.halfSpan + 0.32) continue;

        const clampedAngle = arc.aMid + clamp(diff, -arc.halfSpan, arc.halfSpan);
        const cx = arc.radius * Math.cos(clampedAngle);
        const cy = arc.radius * Math.sin(clampedAngle);
        resolvePointContact(ball, cx, cy, minDist, difficulty.restitution, stepImpacts);
      }
    }

    // Check radial spoke walls in current & adjacent rings
    const minR = Math.max(0, approxRing - 1);
    const maxR = Math.min(rings - 1, approxRing + 1);
    for (let rIdx = minR; rIdx <= maxR; rIdx += 1) {
      const bucket = radialsByRing[rIdx];
      for (let i = 0; i < bucket.length; i += 1) {
        const wall = bucket[i];
        const diff = Math.abs(wrapAngleSigned(thetaNow - wall.theta));
        if (diff > 0.38) continue;

        const px = ball.x - wall.ax;
        const py = ball.y - wall.ay;
        const proj = clamp(px * wall.cosT + py * wall.sinT, 0, wall.length);
        const cx = wall.ax + proj * wall.cosT;
        const cy = wall.ay + proj * wall.sinT;
        resolvePointContact(ball, cx, cy, minDist, difficulty.restitution, stepImpacts);
      }
    }

    // Absolute outer perimeter containment safety clamp
    const rAfter = Math.hypot(ball.x, ball.y);
    const maxSafeR = outerRadius - minDist;
    if (rAfter > maxSafeR && rAfter > 1e-6) {
      const nx = -ball.x / rAfter;
      const ny = -ball.y / rAfter;
      ball.x = (ball.x / rAfter) * maxSafeR;
      ball.y = (ball.y / rAfter) * maxSafeR;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= (1 + difficulty.restitution) * vn * nx;
        ball.vy -= (1 + difficulty.restitution) * vn * ny;
      }
    }
  }

  // Record meaningful collision impacts (with cooldown so sliding doesn't spam counter)
  if (stepImpacts.length > 0) {
    let strongest = stepImpacts[0];
    for (let i = 1; i < stepImpacts.length; i += 1) {
      if (stepImpacts[i].speed > strongest.speed) strongest = stepImpacts[i];
    }
    world.recentImpacts.push(strongest);
    if (world.elapsedTime - world.lastCollisionTime >= COLLISION_COUNT_COOLDOWN) {
      world.collisions += 1;
      world.lastCollisionTime = world.elapsedTime;
    }
  }

  // 6. Natural settling threshold when neutral input and micro-velocity
  const finalSpeed = Math.hypot(ball.vx, ball.vy);
  const tiltMag = Math.hypot(tilt.x, tilt.y);
  if (finalSpeed < 0.0045 && tiltMag < 0.006) {
    ball.vx = 0;
    ball.vy = 0;
    ball.speed = 0;
  } else {
    ball.speed = finalSpeed;
    if (finalSpeed > 0.008) {
      const targetHeading = Math.atan2(ball.vy, ball.vx);
      const diff = wrapAngleSigned(targetHeading - ball.heading);
      ball.heading += diff * Math.min(1, 14 * dt);
      ball.rollPhase = (ball.rollPhase + (finalSpeed * dt) / ball.radius) % TWO_PI;
      ball.spinX += (ball.vx * dt) / ball.radius;
      ball.spinY += (ball.vy * dt) / ball.radius;
    }
  }

  // 7. Collectible golden keys check
  const pickupRadiusSq = (ball.radius * 2.05) ** 2;
  for (let i = 0; i < world.keys.length; i += 1) {
    const key = world.keys[i];
    if (key.collected) continue;
    const dx = ball.x - key.x;
    const dy = ball.y - key.y;
    if (dx * dx + dy * dy <= pickupRadiusSq) {
      key.collected = true;
      world.keysCollected += 1;
      world.recentPickups.push({ x: key.x, y: key.y });
    }
  }

  // 8. Central sanctuary exit proximity & victory check
  const distToCenter = Math.hypot(ball.x, ball.y);
  const glowStartDist = innerChamberRadius + ringWidth * 2.5;
  world.exitProximity = clamp(1 - (distToCenter - innerChamberRadius) / (glowStartDist - innerChamberRadius), 0, 1);

  if (distToCenter <= innerChamberRadius - ball.radius * 0.45) {
    world.won = true;
    ball.vx *= 0.25;
    ball.vy *= 0.25;
  }
}

/**
 * Advances simulation using fixed-timestep accumulation independent of display refresh rate.
 */
export function advancePhysics(world, frameDtSec, targetTiltXNorm, targetTiltYNorm) {
  const safeDt = Math.min(Math.max(frameDtSec, 0), MAX_FRAME_DT);
  world.accumulator += safeDt;

  let steps = 0;
  while (world.accumulator >= FIXED_DT && steps < 8) {
    stepPhysicsFixed(world, targetTiltXNorm, targetTiltYNorm, FIXED_DT);
    world.accumulator -= FIXED_DT;
    steps += 1;
  }
}
