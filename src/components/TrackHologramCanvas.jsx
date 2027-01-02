import { useEffect, useMemo, useRef } from 'react';

/**
 * Generates high-density, fine-dot 3D point clouds (x, y, z, accent) for each
 * of CURIE X's five Women's Impact Tracks.
 */
function buildTrackPointCloud(trackId) {
  const pts = [];
  const push = (x, y, z, accent = 0, size = 1, orbit = false) => {
    pts.push({ x, y, z, accent, size, orbit });
  };

  if (trackId === 'vitalis' || trackId === 'womens-health') {
    // High-density 3D Sculpted Heart + Equatorial ECG Heartbeat Ring
    const rings = 18;
    const steps = 40;
    for (let r = 0; r < rings; r++) {
      const phi = ((r + 0.5) / rings) * Math.PI - Math.PI / 2;
      const scaleXY = Math.cos(phi);
      const z = Math.sin(phi) * 0.42;
      for (let i = 0; i < steps; i++) {
        const u = (i / steps) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(u), 3);
        const hy =
          13 * Math.cos(u) -
          5 * Math.cos(2 * u) -
          2 * Math.cos(3 * u) -
          Math.cos(4 * u);
        const nx = (hx / 18) * scaleXY * 0.92;
        const ny = -(hy / 18) * scaleXY * 0.92 - 0.06;
        const isRim = Math.abs(phi) < 0.2;
        push(nx, ny, z, isRim ? 1 : 0, isRim ? 1.15 : 0.85);
      }
    }
    const ecgN = 128;
    for (let i = 0; i < ecgN; i++) {
      const a = (i / ecgN) * Math.PI * 2;
      const rad = 1.24;
      const p1 = Math.abs(((a + Math.PI) % Math.PI) - Math.PI * 0.5);
      let spike = 0;
      if (p1 < 0.055) spike = -0.34;
      else if (p1 < 0.1) spike = 0.14;
      else if (p1 < 0.21) spike = -0.07;
      push(Math.cos(a) * rad, 0.05 + spike, Math.sin(a) * rad, Math.abs(spike) > 0.1 ? 1 : 0.4, Math.abs(spike) > 0.1 ? 1.25 : 0.85);
    }
  } else if (trackId === 'shield' || trackId === 'personal-safety') {
    // High-density 3D Convex Heraldic Aegis Shield + Expanding 3D SOS Radar Ripples
    const rows = 26;
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const halfW = v < 0.42 ? 0.72 : 0.72 * Math.pow(1 - (v - 0.42) / 0.58, 0.78);
      const cols = Math.max(3, Math.round(halfW * 32));
      const y = -0.84 + v * 1.7;
      for (let c = 0; c < cols; c++) {
        const t = cols === 1 ? 0 : (c / (cols - 1)) * 2 - 1;
        const x = t * halfW;
        const curveZ = (1 - t * t * 0.72) * (1 - v * 0.35) * 0.32;
        const isBorder = c === 0 || c === cols - 1 || r === 0 || r === rows - 1;
        const isEmblem = (Math.abs(x) < 0.075 && v > 0.18 && v < 0.78) || (Math.abs(v - 0.38) < 0.055 && Math.abs(x) < 0.34);
        push(x, y, curveZ, isBorder || isEmblem ? 1 : 0, isBorder || isEmblem ? 1.18 : 0.82);
        if (isBorder) {
          push(x, y, -curveZ * 0.45, 0.4, 0.8);
        }
      }
    }
    [0.98, 1.22, 1.44].forEach((rad, rIdx) => {
      const count = 64 + rIdx * 16;
      const tilt = (rIdx - 1) * 0.32;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const x = Math.cos(a) * rad;
        const z = Math.sin(a) * rad;
        const y = Math.sin(a) * rad * tilt;
        push(x, y, z, rIdx === 0 ? 1 : 0.35, rIdx === 0 ? 1.05 : 0.75);
      }
    });
  } else if (trackId === 'nova') {
    // High-density 3D Universal Inclusion & Accessibility Emblem + 3-Tier Opportunity Pedestal + 360° Orbiting Opportunity Network
    const cy = -0.06;

    // 1. Sculpted 3D Universal Inclusion / Accessibility Human Figure (outstretched welcoming arms)
    // Head sphere centered at y = -0.50
    const headCy = cy - 0.44;
    const headR = 0.155;
    for (let lat = 1; lat <= 7; lat++) {
      const phi = (lat / 8) * Math.PI - Math.PI / 2;
      const r = Math.cos(phi) * headR;
      const y = headCy + Math.sin(phi) * headR;
      const n = Math.max(8, Math.round(24 * Math.cos(phi)));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        push(Math.cos(a) * r, y, Math.sin(a) * r, 1, 1.15);
      }
    }

    // Sculpted 3D torso (y from -0.29 down to +0.11)
    for (let row = 0; row <= 13; row++) {
      const f = row / 13;
      const y = cy - 0.23 + f * 0.36;
      const rx = 0.165 - Math.sin(f * Math.PI) * 0.045;
      const rz = 0.105 - Math.sin(f * Math.PI) * 0.025;
      const n = 20;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        push(Math.cos(a) * rx, y, Math.sin(a) * rz, row === 0 || row === 13 ? 1 : 0.78, 1.02);
      }
    }

    // Outstretched welcoming arms reaching upward-outward to the inclusion ring
    [-1, 1].forEach((side) => {
      for (let s = 0; s <= 20; s++) {
        const f = s / 20;
        const ax = side * (0.14 + f * 0.52);
        const ay = cy - 0.20 - Math.sin(f * Math.PI * 0.55) * 0.14;
        const armR = 0.052 * (1 - f * 0.26);
        for (let k = 0; k < 6; k++) {
          const ka = (k / 6) * Math.PI * 2;
          push(ax, ay + Math.cos(ka) * armR, Math.sin(ka) * armR, f > 0.85 ? 1 : 0.85, f > 0.85 ? 1.2 : 0.98);
        }
      }
    });

    // Grounded stance legs reaching down to the stepped opportunity pedestal
    [-1, 1].forEach((side) => {
      for (let s = 0; s <= 16; s++) {
        const f = s / 16;
        const lx = side * (0.07 + f * 0.21);
        const ly = cy + 0.13 + f * 0.48;
        const legR = 0.055 * (1 - f * 0.25);
        for (let k = 0; k < 6; k++) {
          const ka = (k / 6) * Math.PI * 2;
          push(lx + Math.cos(ka) * legR, ly, Math.sin(ka) * legR, f > 0.88 ? 1 : 0.8, 0.98);
        }
      }
    });

    // 2. Double 3D Inclusion Frame Ring framing the figure (with front/back thickness)
    [
      { rad: 0.78, zOff: 0, count: 96, accent: 1, size: 1.18 },
      { rad: 0.86, zOff: 0.055, count: 84, accent: 0.62, size: 0.92 },
      { rad: 0.86, zOff: -0.055, count: 84, accent: 0.62, size: 0.92 },
    ].forEach((ring) => {
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * Math.PI * 2;
        push(Math.cos(a) * ring.rad, cy + Math.sin(a) * ring.rad, ring.zOff, ring.accent, ring.size);
      }
    });

    // 3. Circular 3-Tier Ascending Opportunity Pedestal (360° volumetric base)
    const tiers = [
      { rad: 0.36, y: 0.62, n: 32, accent: 1 },
      { rad: 0.54, y: 0.71, n: 44, accent: 0.7 },
      { rad: 0.72, y: 0.80, n: 56, accent: 0.45 },
    ];
    tiers.forEach((tier, tIdx) => {
      for (let i = 0; i < tier.n; i++) {
        const a = (i / tier.n) * Math.PI * 2;
        push(Math.cos(a) * tier.rad, tier.y, Math.sin(a) * tier.rad, tier.accent, tIdx === 0 ? 1.08 : 0.92);
      }
    });

    // 4. 360° Orbiting Horizontal Opportunity Network Ring + 4 Pillar Nodes (Education · Career · Accessibility · Finance)
    const primaryRad = 1.18;
    const primaryCount = 108;
    for (let i = 0; i < primaryCount; i++) {
      const a = (i / primaryCount) * Math.PI * 2;
      const ox = Math.cos(a) * primaryRad;
      const oz = Math.sin(a) * primaryRad;
      const oy = cy + Math.sin(a) * 0.16;
      push(ox, oy, oz, 0.82, 0.96, true);
    }

    // Subtle counter-tilted secondary opportunity orbit
    const secRad = 1.3;
    const secCount = 72;
    for (let i = 0; i < secCount; i++) {
      const a = (i / secCount) * Math.PI * 2;
      const ox = Math.cos(a) * secRad;
      const oz = Math.sin(a) * secRad;
      const oy = cy - Math.sin(a) * 0.24;
      push(ox, oy, oz, 0.38, 0.78, true);
    }

    // 4 sculpted 3D opportunity milestone nodes orbiting on the primary ring
    for (let nodeIdx = 0; nodeIdx < 4; nodeIdx++) {
      const na = (nodeIdx / 4) * Math.PI * 2;
      const ncx = Math.cos(na) * primaryRad;
      const ncz = Math.sin(na) * primaryRad;
      const ncy = cy + Math.sin(na) * 0.16;
      // Node core sphere
      const nodeR = 0.082;
      for (let lat = 1; lat <= 4; lat++) {
        const phi = (lat / 5) * Math.PI - Math.PI / 2;
        const r = Math.cos(phi) * nodeR;
        const y = ncy + Math.sin(phi) * nodeR;
        const n = Math.max(6, Math.round(14 * Math.cos(phi)));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          push(ncx + Math.cos(a) * r, y, ncz + Math.sin(a) * r, 1, 1.15, true);
        }
      }
      // Subtle horizontal halo ring around each node
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        push(ncx + Math.cos(a) * 0.14, ncy, ncz + Math.sin(a) * 0.14, 0.65, 0.82, true);
      }
    }
  } else if (trackId === 'workplace-equity') {
    // High-density 3D Classical Scales of Equity
    for (let r = 0; r < 4; r++) {
      const rad = 0.58 - r * 0.12;
      const y = 0.78 - r * 0.06;
      const n = 36 - r * 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        push(Math.cos(a) * rad, y, Math.sin(a) * rad, r === 3 ? 1 : 0.35, 0.95);
      }
    }
    for (let j = 0; j < 26; j++) {
      const y = 0.68 - (j / 25) * 1.42;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        push(Math.cos(a) * 0.085, y, Math.sin(a) * 0.085, j === 25 ? 1 : 0.3, 0.9);
      }
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      push(Math.cos(a) * 0.13, -0.78, Math.sin(a) * 0.13, 1, 1.15);
    }
    for (let i = 0; i <= 48; i++) {
      const x = -0.96 + (i / 48) * 1.92;
      const arch = Math.cos((x / 0.96) * (Math.PI / 2)) * 0.09;
      push(x, -0.58 - arch, 0, 1, 1.18);
      push(x, -0.58 - arch, 0.045, 0.45, 0.8);
      push(x, -0.58 - arch, -0.045, 0.45, 0.8);
    }
    [-0.92, 0.92].forEach((cx) => {
      for (let c = 0; c < 3; c++) {
        const ca = (c / 3) * Math.PI * 2;
        const rx = Math.cos(ca) * 0.36;
        const rz = Math.sin(ca) * 0.36;
        for (let s = 1; s <= 14; s++) {
          const f = s / 14;
          push(cx + rx * f, -0.56 + f * 0.72, rz * f, 0.35, 0.78);
        }
      }
      for (let ring = 0; ring < 5; ring++) {
        const frac = ring / 4;
        const rad = 0.38 * (1 - frac * 0.68);
        const y = 0.16 + Math.pow(frac, 1.2) * 0.18;
        const n = Math.max(10, Math.round(40 * (1 - frac * 0.55)));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          push(cx + Math.cos(a) * rad, y, Math.sin(a) * rad, ring === 0 ? 1 : 0.35, ring === 0 ? 1.15 : 0.85);
        }
      }
    });
  } else if (trackId === 'mental-wellbeing') {
    // High-density 3D Sculpted Blooming Serenity Lotus
    const layers = [
      { petals: 5, baseR: 0.12, spread: 0.44, height: 0.92, cup: 0.34, accent: 1 },
      { petals: 7, baseR: 0.18, spread: 0.78, height: 0.74, cup: 0.52, accent: 0.6 },
      { petals: 9, baseR: 0.22, spread: 1.08, height: 0.44, cup: 0.72, accent: 0.2 },
    ];
    layers.forEach((layer, lIdx) => {
      for (let p = 0; p < layer.petals; p++) {
        const baseA = (p / layer.petals) * Math.PI * 2 + lIdx * 0.38;
        const steps = 16;
        for (let u = 1; u <= steps; u++) {
          const t = u / steps;
          const halfArc = Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.24;
          const radial = layer.baseR + Math.pow(t, 0.85) * layer.spread;
          const y = 0.56 - Math.sin(t * Math.PI * 0.62) * layer.height + Math.pow(t, 2.2) * layer.cup * 0.24;

          const isTip = u >= steps - 1;
          push(Math.cos(baseA) * radial, y, Math.sin(baseA) * radial, isTip ? 1 : layer.accent, isTip ? 1.2 : 0.88);
          if (halfArc > 0.025) {
            const aL = baseA - halfArc;
            const aR = baseA + halfArc;
            push(Math.cos(aL) * radial * 0.96, y + 0.04, Math.sin(aL) * radial * 0.96, 1, 1.05);
            push(Math.cos(aR) * radial * 0.96, y + 0.04, Math.sin(aR) * radial * 0.96, 1, 1.05);
          }
        }
      }
    });
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      push(Math.cos(a) * 0.14, 0.02 + Math.sin(a * 2) * 0.06, Math.sin(a) * 0.14, 1, 1.18);
    }
    for (let i = 0; i < 68; i++) {
      const a = (i / 68) * Math.PI * 2;
      push(Math.cos(a) * 1.18, 0.62, Math.sin(a) * 1.18, 0.4, 0.82);
    }
  } else {
    // High-density 3D Signal Broadcast Tower rising over a Dotted Earth Globe Arc
    for (let lat = 0; lat < 7; lat++) {
      const angle = 0.2 + lat * 0.17;
      const rad = Math.sin(angle) * 1.45;
      const y = 1.62 - Math.cos(angle) * 1.45;
      const n = Math.round(20 + lat * 12);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        push(Math.cos(a) * rad, y, Math.sin(a) * rad, lat === 0 ? 0.85 : 0.25, 0.82);
      }
    }
    for (let level = 0; level <= 22; level++) {
      const f = level / 22;
      const half = 0.32 * (1 - f * 0.88);
      const y = 0.22 - f * 0.94;
      for (let corner = 0; corner < 4; corner++) {
        const a = (corner / 4) * Math.PI * 2 + Math.PI / 4;
        push(Math.cos(a) * half, y, Math.sin(a) * half, f > 0.78 ? 1 : 0.5, f > 0.78 ? 1.15 : 0.88);
      }
      if (level % 3 === 0 && level < 20) {
        for (let s = 0; s < 8; s++) {
          const a = (s / 8) * Math.PI * 2;
          push(Math.cos(a) * half * 0.72, y, Math.sin(a) * half * 0.72, 0.3, 0.75);
        }
      }
    }
    push(0, -0.78, 0, 1, 1.5);
    [0.32, 0.58, 0.86].forEach((rad, rIdx) => {
      const rings = 3;
      for (let rg = 0; rg < rings; rg++) {
        const elev = (rg - 1) * 0.42;
        const n = 34 + rIdx * 12;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const x = Math.cos(a) * rad * Math.cos(elev);
          const z = Math.sin(a) * rad * Math.cos(elev);
          const y = -0.74 + Math.sin(elev) * rad * 0.52;
          push(x, y, z, rIdx === 0 ? 1 : 0.55, rIdx === 0 ? 1.05 : 0.8);
        }
      }
    });
  }

  return pts;
}

const THEME_DOT_PALETTES = {
  crimson: {
    base: [244, 216, 147],
    accent: [255, 245, 214],
    halo: 'rgba(244, 216, 147, 0.14)',
    grid: 'rgba(244, 216, 147, 0.1)',
  },
  obsidian: {
    base: [223, 182, 100],
    accent: [255, 242, 206],
    halo: 'rgba(181, 46, 78, 0.18)',
    grid: 'rgba(223, 182, 100, 0.1)',
  },
  gold: {
    base: [44, 14, 22],
    accent: [101, 22, 43],
    halo: 'rgba(25, 11, 16, 0.1)',
    grid: 'rgba(25, 11, 16, 0.12)',
  },
  marble: {
    base: [101, 22, 43],
    accent: [148, 92, 22],
    halo: 'rgba(101, 22, 43, 0.09)',
    grid: 'rgba(101, 22, 43, 0.1)',
  },
  plum: {
    base: [242, 231, 225],
    accent: [244, 216, 147],
    halo: 'rgba(244, 216, 147, 0.13)',
    grid: 'rgba(244, 216, 147, 0.1)',
  },
};

/**
 * Lightweight fine-dot 3D Hologram Canvas for each Women's Impact Track.
 * Revolves slowly on a calm fixed axis (no cursor reactivity) and pauses off-screen.
 */
export default function TrackHologramCanvas({ trackId, theme = 'crimson' }) {
  const canvasRef = useRef(null);
  const points = useMemo(() => buildTrackPointCloud(trackId), [trackId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const palette = THEME_DOT_PALETTES[theme] || THEME_DOT_PALETTES.crimson;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 900 || window.matchMedia('(pointer: coarse)').matches);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isInView = false;
    let rotY = 0.45;
    const rotX = 0.18;
    let elapsed = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const pointStride = isMobile ? 2 : 1;
    const activePoints = pointStride === 1 ? points : points.filter((_, idx) => idx % 2 === 0);
    const projected = new Array(activePoints.length);

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const scaleBase = Math.min(width * 0.34, height * 0.44);
      const fov = 3.25;

      const haloGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, scaleBase * 1.38);
      haloGrad.addColorStop(0, palette.halo);
      haloGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = haloGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle holographic pedestal ellipses
      ctx.save();
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(cx, height * 0.85, scaleBase * 1.15, scaleBase * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, height * 0.85, scaleBase * 0.65, scaleBase * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const isNova = trackId === 'nova';
      const emblemRotY = isNova ? Math.sin(t * 0.45 + 0.48) * 0.56 : rotY;
      const orbitRotY = isNova ? rotY * 1.45 : rotY;
      const cosEmblemY = Math.cos(emblemRotY);
      const sinEmblemY = Math.sin(emblemRotY);
      const cosOrbitY = Math.cos(orbitRotY);
      const sinOrbitY = Math.sin(orbitRotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const breath = trackId === 'mental-wellbeing' ? 1 + Math.sin(t * 0.9) * 0.035 : 1;

      for (let i = 0; i < activePoints.length; i++) {
        const p = activePoints[i];
        const px = p.x * breath;
        const py = p.y * breath;
        const pz = p.z * breath;

        const cY = p.orbit ? cosOrbitY : cosEmblemY;
        const sY = p.orbit ? sinOrbitY : sinEmblemY;
        const x1 = px * cY - pz * sY;
        const z1 = px * sY + pz * cY;
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;

        const persp = fov / (fov + z2 + 1.15);
        projected[i] = {
          sx: cx + x1 * scaleBase * persp,
          sy: cy + y2 * scaleBase * persp,
          z: z2,
          persp,
          accent: p.accent,
          size: p.size,
        };
      }

      projected.sort((a, b) => b.z - a.z);

      const scanY = ((t * 0.24) % 1) * height;

      for (let i = 0; i < projected.length; i++) {
        const d = projected[i];
        const depthAlpha = Math.max(0.2, Math.min(0.96, 0.68 - d.z * 0.34));
        const scanBoost = Math.max(0, 1 - Math.abs(d.sy - scanY) / 22) * 0.3;
        const alpha = Math.min(1, depthAlpha + scanBoost);
        const radius = Math.max(0.65, d.size * d.persp * 1.22 + scanBoost * 0.35);

        const rgb = d.accent > 0.65 || scanBoost > 0.18 ? palette.accent : palette.base;
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        if (isMobile) {
          const diam = radius * 2;
          ctx.fillRect(d.sx - radius, d.sy - radius, diam, diam);
        } else {
          ctx.beginPath();
          ctx.arc(d.sx, d.sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    draw(0);

    if (prefersReduced) {
      return () => {
        ro?.disconnect();
      };
    }

    let last = performance.now();
    let lastScrollTime = 0;
    const minFrameMs = isMobile ? 66 : 0;
    const handleMobileScroll = () => {
      lastScrollTime = performance.now();
    };
    if (isMobile) {
      window.addEventListener('scroll', handleMobileScroll, { passive: true });
    }

    const tick = (now) => {
      if (!isInView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      if (isMobile && now - lastScrollTime < 160) {
        last = now;
        return;
      }
      if (minFrameMs && now - last < minFrameMs) {
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      elapsed += dt;
      // Slow, stately holographic revolution (~35s per full turn)
      rotY += dt * 0.18;
      draw(elapsed);
    };

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isInView = Boolean(entries[0]?.isIntersecting);
          if (isInView && !rafId) {
            last = performance.now();
            rafId = window.requestAnimationFrame(tick);
          } else if (!isInView && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { rootMargin: '120px 0px' }
      );
      observer.observe(canvas);
    } else {
      isInView = true;
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (isMobile) window.removeEventListener('scroll', handleMobileScroll);
      observer?.disconnect();
      ro?.disconnect();
    };
  }, [points, theme, trackId]);

  return <canvas ref={canvasRef} className="dossier-holo-canvas" aria-hidden="true" />;
}
