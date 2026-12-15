/**
 * Canvas 2D Greek Temple Labyrinth Renderer for "The Minotaur's Labyrinth".
 * - Offscreen static maze & veined dark marble cache for effortless 60 FPS on mobile
 * - Bronze & antique-gold walls with Greek meander border frieze
 * - Rolling Minotaur bronze sphere with curved horns (visual only), glowing amber eyes,
 *   rotating Greek engravings, golden particle trail, dust puffs, and impact sparks.
 */

const MAX_PARTICLES = 48;

export function createLabyrinthRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    throw new Error('Unable to initialize Canvas 2D context for The Minotaur’s Labyrinth.');
  }

  let offscreen = document.createElement('canvas');
  let offCtx = offscreen.getContext('2d');
  let cssSize = 480;
  let dpr = 1;
  let cachedMazeRef = null;
  let cachedPixelSize = 0;

  // Fixed-size particle pool (avoids per-frame garbage collection)
  const particles = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 0.4,
    size: 2,
    kind: 'trail', // 'trail' | 'dust' | 'spark' | 'pickup'
  }));
  let particleCursor = 0;
  let trailEmitAccum = 0;

  function spawnParticle(x, y, vx, vy, maxLife, size, kind) {
    const p = particles[particleCursor];
    particleCursor = (particleCursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.size = size;
    p.kind = kind;
  }

  function resize(newCssSize) {
    const clamped = Math.max(240, Math.round(newCssSize));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelSize = Math.round(clamped * nextDpr);

    if (clamped === cssSize && nextDpr === dpr && canvas.width === pixelSize) return;

    cssSize = clamped;
    dpr = nextDpr;
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    canvas.style.width = `${cssSize}px`;
    canvas.style.height = `${cssSize}px`;

    // Force static layer cache rebuild
    cachedPixelSize = 0;
  }

  /**
   * Pre-renders the dark marble temple floor, Greek meander border frieze,
   * soft drop shadows, and beveled bronze/antique-gold maze walls to an offscreen canvas.
   */
  function rebuildStaticCache(maze) {
    const pixelSize = canvas.width;
    if (cachedMazeRef === maze && cachedPixelSize === pixelSize) return;

    offscreen.width = pixelSize;
    offscreen.height = pixelSize;
    offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    const c = offCtx;
    c.save();
    c.clearRect(0, 0, pixelSize, pixelSize);

    const cx = pixelSize * 0.5;
    const cy = pixelSize * 0.5;
    const scale = pixelSize * 0.485;
    const { geometry, walls, entrance } = maze;
    const { innerChamberRadius, outerRadius, ringWidth, rings, sectorAngle, wallHalfThick } = geometry;

    // 1. Outer circular bronze temple bezel
    const outerRimR = scale * 0.992;
    const floorR = outerRadius * scale;

    c.save();
    c.beginPath();
    c.arc(cx, cy, outerRimR, 0, Math.PI * 2);
    const bezelGrad = c.createRadialGradient(cx, cy, floorR * 0.94, cx, cy, outerRimR);
    bezelGrad.addColorStop(0, '#1D0C12');
    bezelGrad.addColorStop(0.55, '#2E141B');
    bezelGrad.addColorStop(0.85, '#6E4F22');
    bezelGrad.addColorStop(1, '#3B2610');
    c.fillStyle = bezelGrad;
    c.fill();
    c.restore();

    // 2. Decorative Greek Meander pattern along the outer stone bezel
    const meanderR = (floorR + outerRimR) * 0.505;
    const meanderBand = (outerRimR - floorR) * 0.46;
    const motifCount = 36;
    c.save();
    c.strokeStyle = 'rgba(184, 138, 59, 0.52)';
    c.lineWidth = Math.max(1, scale * 0.0042);
    c.lineCap = 'square';
    for (let i = 0; i < motifCount; i += 1) {
      const a0 = (i / motifCount) * Math.PI * 2;
      const aMid = ((i + 0.52) / motifCount) * Math.PI * 2;
      const a1 = ((i + 0.85) / motifCount) * Math.PI * 2;
      const rIn = meanderR - meanderBand * 0.48;
      const rOut = meanderR + meanderBand * 0.48;
      c.beginPath();
      c.arc(cx, cy, rOut, a0, aMid);
      c.lineTo(cx + rIn * Math.cos(aMid), cy + rIn * Math.sin(aMid));
      c.arc(cx, cy, rIn, aMid, a1);
      c.stroke();
    }
    c.restore();

    // 3. Dark obsidian marble temple floor clipped to outerRadius
    c.save();
    c.beginPath();
    c.arc(cx, cy, floorR, 0, Math.PI * 2);
    c.clip();

    const marbleGrad = c.createRadialGradient(cx - scale * 0.14, cy - scale * 0.14, scale * 0.05, cx, cy, floorR);
    marbleGrad.addColorStop(0, '#221017');
    marbleGrad.addColorStop(0.32, '#150B0F');
    marbleGrad.addColorStop(0.74, '#0E090C');
    marbleGrad.addColorStop(1, '#080608');
    c.fillStyle = marbleGrad;
    c.fillRect(cx - floorR, cy - floorR, floorR * 2, floorR * 2);

    // Subtle procedural marble veining
    c.strokeStyle = 'rgba(195, 179, 173, 0.045)';
    c.lineWidth = Math.max(1, scale * 0.003);
    for (let v = 0; v < 9; v += 1) {
      const baseAngle = (v * 0.72) % (Math.PI * 2);
      c.beginPath();
      for (let t = -1; t <= 1; t += 0.14) {
        const px = cx + (t * Math.cos(baseAngle) - Math.sin(t * 3.1 + v) * 0.12 * Math.sin(baseAngle)) * floorR;
        const py = cy + (t * Math.sin(baseAngle) + Math.sin(t * 3.1 + v) * 0.12 * Math.cos(baseAngle)) * floorR;
        if (t === -1) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();
    }

    // Subtle concentric temple floor stone grooves
    c.strokeStyle = 'rgba(184, 138, 59, 0.07)';
    c.lineWidth = Math.max(0.75, scale * 0.002);
    for (let r = 0; r <= rings; r += 1) {
      const rr = (innerChamberRadius + r * ringWidth) * scale;
      c.beginPath();
      c.arc(cx, cy, rr, 0, Math.PI * 2);
      c.stroke();
    }

    // Central Sanctuary Floor Inlay
    const sanctR = innerChamberRadius * scale;
    const sanctGrad = c.createRadialGradient(cx, cy, sanctR * 0.08, cx, cy, sanctR);
    sanctGrad.addColorStop(0, 'rgba(184, 138, 59, 0.34)');
    sanctGrad.addColorStop(0.55, 'rgba(101, 22, 43, 0.35)');
    sanctGrad.addColorStop(1, 'rgba(20, 9, 14, 0.92)');
    c.fillStyle = sanctGrad;
    c.beginPath();
    c.arc(cx, cy, sanctR, 0, Math.PI * 2);
    c.fill();

    // Engraved Sunburst / Star inside the Central Sanctuary
    c.strokeStyle = 'rgba(184, 138, 59, 0.32)';
    c.lineWidth = Math.max(1, scale * 0.003);
    for (let ray = 0; ray < 8; ray += 1) {
      const a = (ray / 8) * Math.PI * 2;
      c.beginPath();
      c.moveTo(cx + sanctR * 0.22 * Math.cos(a), cy + sanctR * 0.22 * Math.sin(a));
      c.lineTo(cx + sanctR * 0.8 * Math.cos(a), cy + sanctR * 0.8 * Math.sin(a));
      c.stroke();
    }
    c.beginPath();
    c.arc(cx, cy, sanctR * 0.52, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    // 4. Entrance Portal highlight arc on outer ring
    const entA0 = entrance.sector * sectorAngle;
    const entA1 = (entrance.sector + 1) * sectorAngle;
    c.save();
    c.strokeStyle = 'rgba(195, 179, 173, 0.72)';
    c.lineWidth = Math.max(2, wallHalfThick * 2.2 * scale);
    c.beginPath();
    c.arc(cx, cy, outerRadius * scale, entA0, entA1);
    c.stroke();
    c.restore();

    // 5. Render Maze Walls (two-pass: soft ambient drop shadow + beveled antique bronze & gold highlight)
    const wallWidthPx = Math.max(2.2, wallHalfThick * 2 * scale);

    const drawAllWalls = (strokeStyle, widthPx, offsetX = 0, offsetY = 0) => {
      c.save();
      c.strokeStyle = strokeStyle;
      c.lineWidth = widthPx;
      c.lineCap = 'round';

      c.beginPath();
      for (let i = 0; i < walls.arcWalls.length; i += 1) {
        const arc = walls.arcWalls[i];
        // Leave visual entrance gate distinct on outer perimeter
        if (arc.ringBoundary === rings && arc.sector === entrance.sector) continue;
        const rPx = arc.radius * scale;
        c.moveTo(cx + offsetX + rPx * Math.cos(arc.a0), cy + offsetY + rPx * Math.sin(arc.a0));
        c.arc(cx + offsetX, cy + offsetY, rPx, arc.a0, arc.a1);
      }
      for (let i = 0; i < walls.radialWalls.length; i += 1) {
        const rw = walls.radialWalls[i];
        c.moveTo(cx + offsetX + rw.ax * scale, cy + offsetY + rw.ay * scale);
        c.lineTo(cx + offsetX + rw.bx * scale, cy + offsetY + rw.by * scale);
      }
      c.stroke();
      c.restore();
    };

    // Pass A: Deep floor contact shadow
    drawAllWalls('rgba(0, 0, 0, 0.72)', wallWidthPx + 2.4 * dpr, 1.6 * dpr, 2.2 * dpr);
    // Pass B: Dark bronze wall body
    drawAllWalls('#6E4E25', wallWidthPx, 0, 0);
    // Pass C: Polished antique-gold top ridge bevel
    drawAllWalls('#C99B49', Math.max(1, wallWidthPx * 0.44), -0.45 * dpr, -0.45 * dpr);

    // Subtle crimson outer sanctuary ring accent
    c.save();
    c.strokeStyle = 'rgba(184, 138, 59, 0.65)';
    c.lineWidth = Math.max(1.2, scale * 0.004);
    c.beginPath();
    c.arc(cx, cy, outerRimR - 1.5 * dpr, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    c.restore();
    cachedMazeRef = maze;
    cachedPixelSize = pixelSize;
  }

  function updateParticles(world, dt) {
    const { ball } = world;

    // Emit golden trail & dust when rolling
    if (ball.speed > 0.055 && !world.won) {
      trailEmitAccum += dt * (10 + ball.speed * 26);
      while (trailEmitAccum >= 1) {
        trailEmitAccum -= 1;
        const jitterX = (Math.random() - 0.5) * ball.radius * 0.45;
        const jitterY = (Math.random() - 0.5) * ball.radius * 0.45;
        const isFast = ball.speed > 0.34;
        spawnParticle(
          ball.x + jitterX,
          ball.y + jitterY,
          -ball.vx * 0.12 + (Math.random() - 0.5) * 0.06,
          -ball.vy * 0.12 + (Math.random() - 0.5) * 0.06,
          isFast ? 0.36 : 0.28,
          isFast ? 2.4 : 1.7,
          isFast && Math.random() > 0.45 ? 'dust' : 'trail'
        );
      }
    }

    // Wall collision sparks
    while (world.recentImpacts.length > 0) {
      const imp = world.recentImpacts.pop();
      const sparkCount = Math.min(5, 2 + Math.floor(imp.speed * 7));
      for (let i = 0; i < sparkCount; i += 1) {
        const spread = (Math.random() - 0.5) * 1.4;
        const baseA = Math.atan2(imp.ny, imp.nx) + spread;
        const spd = 0.08 + Math.random() * 0.22;
        spawnParticle(
          imp.x,
          imp.y,
          Math.cos(baseA) * spd,
          Math.sin(baseA) * spd,
          0.24 + Math.random() * 0.16,
          2.0,
          'spark'
        );
      }
    }

    // Golden key pickup burst
    while (world.recentPickups.length > 0) {
      const pick = world.recentPickups.pop();
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 0.12 + Math.random() * 0.18;
        spawnParticle(pick.x, pick.y, Math.cos(a) * spd, Math.sin(a) * spd, 0.48, 2.8, 'pickup');
      }
    }

    // Integrate active particles
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const p = particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
  }

  /**
   * Draws the bronze Minotaur sphere with curved visual horns (never affecting collision radius),
   * glowing amber eyes, rotating ornamental rim engravings, and proximity aura.
   */
  function drawMinotaurBall(c, world, cx, cy, scale, timeSec) {
    const { ball, tilt, exitProximity } = world;
    const bx = cx + ball.x * scale;
    const by = cy + ball.y * scale;
    const r = ball.radius * scale;

    // 1. Proximity golden glow near central sanctuary
    if (exitProximity > 0.05 || world.won) {
      const glowStrength = world.won ? 1 : exitProximity;
      const glowR = r * (2.2 + glowStrength * 1.15);
      const aura = c.createRadialGradient(bx, by, r * 0.4, bx, by, glowR);
      aura.addColorStop(0, `rgba(244, 198, 92, ${0.42 * glowStrength})`);
      aura.addColorStop(0.55, `rgba(184, 138, 59, ${0.18 * glowStrength})`);
      aura.addColorStop(1, 'rgba(184, 138, 59, 0)');
      c.fillStyle = aura;
      c.beginPath();
      c.arc(bx, by, glowR, 0, Math.PI * 2);
      c.fill();
    }

    // 2. Grounded drop shadow shifting slightly with board tilt
    c.save();
    c.fillStyle = 'rgba(0, 0, 0, 0.56)';
    c.beginPath();
    c.ellipse(
      bx + r * 0.22 + tilt.x * r * 0.4,
      by + r * 0.26 + tilt.y * r * 0.4,
      r * 1.02,
      r * 0.94,
      0,
      0,
      Math.PI * 2
    );
    c.fill();
    c.restore();

    // 3. Decorative curved Minotaur horns (strictly visual, outside circular physics body)
    c.save();
    c.translate(bx, by);
    c.rotate(ball.heading + Math.PI * 0.5);

    c.strokeStyle = '#DFB664';
    c.lineWidth = Math.max(1.8, r * 0.23);
    c.lineCap = 'round';
    // Left curved horn
    c.beginPath();
    c.moveTo(-r * 0.56, -r * 0.42);
    c.quadraticCurveTo(-r * 1.28, -r * 0.72, -r * 0.96, -r * 1.32);
    c.stroke();
    // Right curved horn
    c.beginPath();
    c.moveTo(r * 0.56, -r * 0.42);
    c.quadraticCurveTo(r * 1.28, -r * 0.72, r * 0.96, -r * 1.32);
    c.stroke();

    // Inner dark bronze highlight on horns
    c.strokeStyle = '#FFF0C2';
    c.lineWidth = Math.max(0.8, r * 0.08);
    c.beginPath();
    c.moveTo(-r * 0.62, -r * 0.52);
    c.quadraticCurveTo(-r * 1.16, -r * 0.78, -r * 0.94, -r * 1.22);
    c.moveTo(r * 0.62, -r * 0.52);
    c.quadraticCurveTo(r * 1.16, -r * 0.78, r * 0.94, -r * 1.22);
    c.stroke();
    c.restore();

    // 4. Polished Dark Bronze & Antique Gold Sphere
    c.save();
    const specX = bx - r * 0.32 - tilt.x * r * 0.35;
    const specY = by - r * 0.32 - tilt.y * r * 0.35;
    const sphereGrad = c.createRadialGradient(specX, specY, r * 0.08, bx, by, r * 1.05);
    sphereGrad.addColorStop(0, '#F0CF86');
    sphereGrad.addColorStop(0.28, '#B88A3B');
    sphereGrad.addColorStop(0.68, '#5E3D1C');
    sphereGrad.addColorStop(1, '#26140B');

    c.beginPath();
    c.arc(bx, by, r, 0, Math.PI * 2);
    c.fillStyle = sphereGrad;
    c.fill();
    c.strokeStyle = 'rgba(244, 211, 138, 0.78)';
    c.lineWidth = Math.max(1, r * 0.1);
    c.stroke();

    // 5. Rotating Greek ornamental rim engravings driven by real ball velocity
    c.translate(bx, by);
    c.save();
    c.rotate(ball.rollPhase);
    c.strokeStyle = 'rgba(245, 214, 145, 0.42)';
    c.lineWidth = Math.max(0.8, r * 0.08);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath();
      c.arc(0, 0, r * 0.78, a, a + 0.42);
      c.stroke();
    }
    c.restore();

    // 6. Embedded Stylized Minotaur Face & Glowing Amber Eyes
    c.rotate(ball.heading + Math.PI * 0.5);
    // Subtle rolling shift of the embedded relief
    const reliefShiftX = Math.sin(ball.spinX * 0.5) * r * 0.1;
    const reliefShiftY = Math.sin(ball.spinY * 0.5) * r * 0.1;
    c.translate(reliefShiftX, reliefShiftY);

    // Sculpted brow ridge
    c.strokeStyle = '#2B150A';
    c.lineWidth = Math.max(1.1, r * 0.13);
    c.beginPath();
    c.moveTo(-r * 0.42, -r * 0.2);
    c.lineTo(0, -r * 0.06);
    c.lineTo(r * 0.42, -r * 0.2);
    c.stroke();

    // Snout & nose ring
    c.fillStyle = 'rgba(38, 18, 9, 0.65)';
    c.beginPath();
    c.ellipse(0, r * 0.24, r * 0.26, r * 0.18, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#E6BD6A';
    c.lineWidth = Math.max(0.9, r * 0.09);
    c.beginPath();
    c.arc(0, r * 0.36, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();

    // Glowing amber eyes (pulse slightly brighter near exit)
    const eyeGlow = 0.85 + Math.sin(timeSec * 5.2) * 0.15;
    c.fillStyle = `rgba(255, 196, 54, ${eyeGlow})`;
    c.shadowColor = '#FFAE00';
    c.shadowBlur = Math.max(3, r * 0.55);
    c.beginPath();
    c.arc(-r * 0.25, -r * 0.04, Math.max(1.3, r * 0.14), 0, Math.PI * 2);
    c.arc(r * 0.25, -r * 0.04, Math.max(1.3, r * 0.14), 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;

    c.restore();
  }

  function render(world, dt, timeSec) {
    rebuildStaticCache(world.maze);
    updateParticles(world, dt);

    const pixelSize = canvas.width;
    const cx = pixelSize * 0.5;
    const cy = pixelSize * 0.5;
    const scale = pixelSize * 0.485;
    const { geometry, startPos } = world.maze;
    const { innerChamberRadius, outerRadius } = geometry;

    ctx.clearRect(0, 0, pixelSize, pixelSize);

    // 1. Blit pre-rendered marble temple labyrinth
    ctx.drawImage(offscreen, 0, 0);

    // 2. Subtle tilt-reactive ambient temple light sheen
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius * scale, 0, Math.PI * 2);
    ctx.clip();
    const lightX = cx - world.tilt.x * scale * 0.9;
    const lightY = cy - world.tilt.y * scale * 0.9;
    const sheen = ctx.createRadialGradient(lightX, lightY, scale * 0.05, lightX, lightY, scale * 1.15);
    sheen.addColorStop(0, 'rgba(220, 178, 102, 0.09)');
    sheen.addColorStop(0.5, 'rgba(127, 18, 45, 0.03)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.18)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, pixelSize, pixelSize);
    ctx.restore();

    // 3. Pulsing Glowing Golden Central Exit Sanctuary
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.0);
    const sanctR = innerChamberRadius * scale;
    const proxBoost = 1 + world.exitProximity * 0.55;
    const exitGlow = ctx.createRadialGradient(cx, cy, sanctR * 0.08, cx, cy, sanctR * 0.98);
    exitGlow.addColorStop(0, `rgba(255, 224, 130, ${(0.45 + pulse * 0.2) * Math.min(1.4, proxBoost)})`);
    exitGlow.addColorStop(0.42, `rgba(184, 138, 59, ${0.22 + pulse * 0.1})`);
    exitGlow.addColorStop(1, 'rgba(184, 138, 59, 0)');
    ctx.fillStyle = exitGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, sanctR * 0.98, 0, Math.PI * 2);
    ctx.fill();

    // Rotating golden sanctuary seal ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(timeSec * 0.45);
    ctx.strokeStyle = `rgba(240, 198, 104, ${0.55 + pulse * 0.3})`;
    ctx.lineWidth = Math.max(1.2, scale * 0.0045);
    ctx.setLineDash([scale * 0.028, scale * 0.018]);
    ctx.beginPath();
    ctx.arc(0, 0, sanctR * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Subtle start-point rune ring
    const sx = cx + startPos.x * scale;
    const sy = cy + startPos.y * scale;
    ctx.save();
    ctx.strokeStyle = 'rgba(195, 179, 173, 0.35)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.beginPath();
    ctx.arc(sx, sy, geometry.ballRadius * scale * 1.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Optional Collectible Golden Keys
    for (let i = 0; i < world.keys.length; i += 1) {
      const key = world.keys[i];
      if (key.collected) continue;
      const kx = cx + key.x * scale;
      const ky = cy + key.y * scale;
      const kr = geometry.ballRadius * scale * 0.82;
      const bob = Math.sin(timeSec * 4 + i * 1.3) * dpr * 1.4;

      ctx.save();
      ctx.translate(kx, ky + bob);
      const keyGlow = ctx.createRadialGradient(0, 0, kr * 0.1, 0, 0, kr * 1.9);
      keyGlow.addColorStop(0, 'rgba(255, 214, 102, 0.48)');
      keyGlow.addColorStop(1, 'rgba(255, 214, 102, 0)');
      ctx.fillStyle = keyGlow;
      ctx.beginPath();
      ctx.arc(0, 0, kr * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(Math.sin(timeSec * 2 + i) * 0.25 - 0.35);
      ctx.strokeStyle = '#F5CF74';
      ctx.fillStyle = '#B88A3B';
      ctx.lineWidth = Math.max(1.3, kr * 0.26);
      // Key bow (ring)
      ctx.beginPath();
      ctx.arc(-kr * 0.36, 0, kr * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      // Key shaft & teeth
      ctx.beginPath();
      ctx.moveTo(kr * 0.05, 0);
      ctx.lineTo(kr * 0.95, 0);
      ctx.moveTo(kr * 0.62, 0);
      ctx.lineTo(kr * 0.62, kr * 0.38);
      ctx.moveTo(kr * 0.88, 0);
      ctx.lineTo(kr * 0.88, kr * 0.3);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Particles (trails, dust, sparks, pickup bursts)
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const p = particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      const px = cx + p.x * scale;
      const py = cy + p.y * scale;
      const radius = p.size * dpr * (0.5 + 0.5 * alpha);

      if (p.kind === 'spark' || p.kind === 'pickup') {
        ctx.fillStyle = `rgba(255, 216, 114, ${alpha * 0.92})`;
      } else if (p.kind === 'dust') {
        ctx.fillStyle = `rgba(195, 179, 173, ${alpha * 0.35})`;
      } else {
        ctx.fillStyle = `rgba(205, 155, 68, ${alpha * 0.52})`;
      }
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. The Minotaur Sphere
    drawMinotaurBall(ctx, world, cx, cy, scale, timeSec);
  }

  function clearParticles() {
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      particles[i].active = false;
    }
    trailEmitAccum = 0;
  }

  function destroy() {
    clearParticles();
    cachedMazeRef = null;
    cachedPixelSize = 0;
    offscreen.width = 0;
    offscreen.height = 0;
    offscreen = null;
    offCtx = null;
    canvas.width = 0;
    canvas.height = 0;
  }

  return {
    resize,
    render,
    clearParticles,
    destroy,
  };
}
