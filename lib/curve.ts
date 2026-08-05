export type Vec = [number, number];

export type LoopCurveOptions = {
  from: Vec;
  to: Vec;
  turns?: number;
  loopAt?: number;
  loopSize?: number;
  spectrum?: number[];
  jitter?: number;
  seed?: number;
  samples?: number;
  maxSegmentTurn?: number;
};

export type LoopCurve = {
  d: string;
  points: Vec[];
  bbox: { minX: number; minY: number; maxX: number; maxY: number };
  arcLength: number;
  segments: number;
};

const TAU = Math.PI * 2;
const SQRT_TAU = Math.sqrt(TAU);

export const ISMSX_SPECTRUM = [0, -1.99, 0.67, 2.61, 0.48];

function lcg(seed: number) {
  let state = (seed | 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) | 0;
    return ((state >>> 8) & 0xffffff) / 0xffffff;
  };
}

function valueNoise(n: number, knots: number, seed: number) {
  const rand = lcg(seed);
  const control = Array.from({ length: knots + 1 }, () => rand() * 2 - 1);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * knots;
    const k = Math.min(Math.floor(u), knots - 1);
    const f = u - k;
    const w = f * f * (3 - 2 * f);
    out[i] = control[k] * (1 - w) + control[k + 1] * w;
  }
  let mean = 0;
  for (let i = 0; i < n; i++) mean += out[i];
  mean /= n;
  for (let i = 0; i < n; i++) out[i] -= mean;
  return out;
}

export function loopCurve(options: LoopCurveOptions): LoopCurve {
  const {
    from,
    to,
    turns = -1,
    loopAt = 0.45,
    loopSize = 10,
    spectrum = ISMSX_SPECTRUM,
    jitter = 0,
    seed = 1,
    samples = 2400,
    maxSegmentTurn = Math.PI / 6,
  } = options;

  const n = samples + 1;
  const ds = 1 / samples;
  const chord = Math.hypot(to[0] - from[0], to[1] - from[1]);

  const base = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const s = i * ds;
    let k = 0;
    for (let m = 0; m < spectrum.length; m++) {
      k += spectrum[m] * Math.cos(Math.PI * m * s);
    }
    base[i] = k;
  }

  const noise = jitter !== 0 ? valueNoise(n, 7, seed) : null;
  if (noise) for (let i = 0; i < n; i++) base[i] += noise[i] * jitter * TAU;

  const loopTurn = turns * TAU;
  const phi = new Float64Array(n);
  const raw: Vec[] = new Array(n);
  let scale = chord;
  let arcLength = 0;

  for (let pass = 0; pass < 4; pass++) {
    const sigma =
      Math.abs(loopTurn) < 1e-9
        ? 1
        : (loopSize * Math.abs(loopTurn)) / (scale * SQRT_TAU);

    let bumpSum = 0;
    const bump = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const z = (i * ds - loopAt) / sigma;
      bump[i] = Math.exp(-0.5 * z * z);
      bumpSum += bump[i] * ds;
    }
    const gain = bumpSum > 0 ? loopTurn / bumpSum : 0;

    phi[0] = 0;
    for (let i = 1; i < n; i++) {
      const k0 = base[i - 1] + bump[i - 1] * gain;
      const k1 = base[i] + bump[i] * gain;
      phi[i] = phi[i - 1] + ((k0 + k1) / 2) * ds;
    }

    raw[0] = [0, 0];
    for (let i = 1; i < n; i++) {
      const mid = (phi[i - 1] + phi[i]) / 2;
      raw[i] = [
        raw[i - 1][0] + Math.cos(mid) * ds,
        raw[i - 1][1] + Math.sin(mid) * ds,
      ];
    }

    const tail = raw[n - 1];
    const vLen = Math.hypot(tail[0], tail[1]);
    const next = vLen === 0 ? chord : chord / vLen;
    const settled = Math.abs(next - scale) < 1e-4 * chord;
    scale = next;
    arcLength = scale;
    if (settled) break;
  }

  const tail = raw[n - 1];
  const rot =
    Math.atan2(to[1] - from[1], to[0] - from[0]) -
    Math.atan2(tail[1], tail[0]);
  const cos = Math.cos(rot) * scale;
  const sin = Math.sin(rot) * scale;

  const points: Vec[] = raw.map(([x, y]) => [
    from[0] + x * cos - y * sin,
    from[1] + x * sin + y * cos,
  ]);

  const nodes: number[] = [0];
  let turnAcc = 0;
  let lenAcc = 0;
  for (let i = 1; i < n; i++) {
    turnAcc += Math.abs(phi[i] - phi[i - 1]);
    lenAcc += ds;
    if (turnAcc >= maxSegmentTurn || lenAcc >= 0.12) {
      nodes.push(i);
      turnAcc = 0;
      lenAcc = 0;
    }
  }
  if (nodes[nodes.length - 1] !== n - 1) nodes.push(n - 1);

  let d = `M${fmt(points[0][0])} ${fmt(points[0][1])}`;
  for (let k = 1; k < nodes.length; k++) {
    const i0 = nodes[k - 1];
    const i1 = nodes[k];
    const theta = phi[i1] - phi[i0];
    const len = (i1 - i0) * ds * scale;
    const handle =
      Math.abs(theta) < 1e-6
        ? len / 3
        : ((4 / 3) * Math.tan(theta / 4) * len) / theta;
    const a0 = phi[i0] + rot;
    const a1 = phi[i1] + rot;
    d +=
      `C${fmt(points[i0][0] + Math.cos(a0) * handle)} ${fmt(points[i0][1] + Math.sin(a0) * handle)}` +
      ` ${fmt(points[i1][0] - Math.cos(a1) * handle)} ${fmt(points[i1][1] - Math.sin(a1) * handle)}` +
      ` ${fmt(points[i1][0])} ${fmt(points[i1][1])}`;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }

  return {
    d,
    points,
    bbox: { minX, minY, maxX, maxY },
    arcLength,
    segments: nodes.length - 1,
  };
}

function fmt(v: number) {
  return Math.round(v * 100) / 100;
}
