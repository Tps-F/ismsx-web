import { loopCurve, type LoopCurve, type Vec } from "./curve";

export type HeaderCurveKey = "works" | "about" | "contact";

export const HEADER_BOX = { width: 655, height: 226 };

type Rect = { x0: number; y0: number; x1: number; y1: number };

const NAV_ROWS: Record<HeaderCurveKey, Rect> = {
  works: { x0: 562, y0: 46, x1: 655, y1: 96 },
  about: { x0: 565, y0: 96, x1: 655, y1: 146 },
  contact: { x0: 539, y0: 146, x1: 655, y1: 196 },
};

const ANCHORS: Record<HeaderCurveKey, { from: Vec; to: Vec }> = {
  works: { from: [548, 67.5], to: [180, 124.5] },
  about: { from: [550, 117.5], to: [177, 124.5] },
  contact: { from: [524, 167.5], to: [226, 124.5] },
};

const KEEP_OUT: Record<HeaderCurveKey, Rect[]> = {
  works: [
    { x0: -40, y0: 96, x1: 166, y1: 156 },
    { x0: -40, y0: 154, x1: 190, y1: 193 },
    NAV_ROWS.works,
    NAV_ROWS.about,
    NAV_ROWS.contact,
  ],
  about: [
    { x0: -40, y0: 96, x1: 163, y1: 156 },
    NAV_ROWS.works,
    NAV_ROWS.about,
    NAV_ROWS.contact,
  ],
  contact: [
    { x0: -40, y0: 96, x1: 212, y1: 156 },
    NAV_ROWS.works,
    NAV_ROWS.about,
    NAV_ROWS.contact,
  ],
};

const SAFE_TOP = 14;
const SAFE_BOTTOM = 212;
const DOUBLE_LOOP_CHANCE = 0;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function span(rng: () => number, lo: number, hi: number) {
  return lo + rng() * (hi - lo);
}

function clears(curve: LoopCurve, key: HeaderCurveKey) {
  if (curve.bbox.minY < SAFE_TOP || curve.bbox.maxY > SAFE_BOTTOM) return false;
  const rects = KEEP_OUT[key];
  const pts = curve.points;
  for (let i = 0; i < pts.length; i += 4) {
    const [x, y] = pts[i];
    for (const r of rects) {
      if (x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1) return false;
    }
  }
  return true;
}

function draw(rng: () => number, key: HeaderCurveKey) {
  const magnitude = rng() < DOUBLE_LOOP_CHANCE ? 2 : 1;
  return {
    ...ANCHORS[key],
    turns: (rng() < 0.5 ? -1 : 1) * magnitude,
    loopAt: span(rng, 0.32, 0.64),
    loopSize: span(rng, 8, 13),
    spectrum: [
      0,
      span(rng, -2.7, -1.3),
      span(rng, 0.3, 1.1),
      span(rng, 1.9, 3.3),
      0.48,
    ],
    jitter: span(rng, 0, 0.025),
    seed: Math.floor(rng() * 1e6),
    samples: 1200,
  };
}

export function headerCurve(key: HeaderCurveKey, seed: number): string {
  const rng = mulberry32(seed);
  for (let attempt = 0; attempt < 60; attempt++) {
    const curve = loopCurve(draw(rng, key));
    if (clears(curve, key)) return curve.d;
  }
  return loopCurve(ANCHORS[key]).d;
}

export function newHeaderSeed() {
  return Math.floor(Math.random() * 1e9);
}

export function headerCurveAnchors(key: HeaderCurveKey) {
  return ANCHORS[key];
}

export function headerKeepOut(key: HeaderCurveKey) {
  return KEEP_OUT[key];
}
