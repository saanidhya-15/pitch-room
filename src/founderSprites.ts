import {
  AccessoryStyle,
  FounderAppearance,
  FounderProfile,
  OutfitStyle,
} from './types';

export type MouthFrame = 'closed' | 'slight' | 'open' | 'round';

export type FounderAnimFrame =
  | 'idle'
  | 'idle_2'
  | 'blink_1'
  | 'blink_2'
  | 'talk_slight'
  | 'talk_open'
  | 'talk_round'
  | 'nod_closed'
  | 'nod_slight'
  | 'nod_open'
  | 'nod_round'
  | 'gesture_closed'
  | 'gesture_slight'
  | 'gesture_open'
  | 'gesture_round'
  | 'celebrate';

export const ALL_FOUNDER_FRAMES: FounderAnimFrame[] = [
  'idle',
  'idle_2',
  'blink_1',
  'blink_2',
  'talk_slight',
  'talk_open',
  'talk_round',
  'nod_closed',
  'nod_slight',
  'nod_open',
  'nod_round',
  'gesture_closed',
  'gesture_slight',
  'gesture_open',
  'gesture_round',
  'celebrate',
];

export function resolveTalkingFrame(
  pose: 'talk' | 'nod' | 'gesture',
  mouth: MouthFrame,
): FounderAnimFrame {
  if (pose === 'nod') {
    if (mouth === 'slight') return 'nod_slight';
    if (mouth === 'open') return 'nod_open';
    if (mouth === 'round') return 'nod_round';
    return 'nod_closed';
  }
  if (pose === 'gesture') {
    if (mouth === 'slight') return 'gesture_slight';
    if (mouth === 'open') return 'gesture_open';
    if (mouth === 'round') return 'gesture_round';
    return 'gesture_closed';
  }
  if (mouth === 'slight') return 'talk_slight';
  if (mouth === 'open') return 'talk_open';
  if (mouth === 'round') return 'talk_round';
  return 'idle';
}

interface ColorRamp {
  hi: string;
  base: string;
  mid: string;
  dark: string;
}

interface SkinRamp {
  hi: string;
  light: string;
  base: string;
  mid: string;
  dark: string;
  lipHi: string;
  lip: string;
  lipDark: string;
}

interface IrisRamp {
  hi: string;
  base: string;
}

// Warm 1-pixel dark outline, slightly softer than pure black to sit cleanly in the office
const OUTLINE = '#211916';
const EYE_WHITE = '#f6f0e2';
const EYE_PUPIL = '#1c1512';
const MOUTH_OPEN = '#59201e';
const MOUTH_DEEP = '#381312';
const TEETH_COL = '#f6f0e2';

// 5-tone stepped skin ramps + 3-tone natural lip ramps (limited palette, zero smooth gradients)
const SKIN_RAMPS: SkinRamp[] = [
  // 0: Fair warm
  {
    hi: '#ffead4',
    light: '#f7d2b4',
    base: '#e5b28e',
    mid: '#c48966',
    dark: '#965d40',
    lipHi: '#d9887e',
    lip: '#ba685e',
    lipDark: '#8c453e',
  },
  // 1: Light olive
  {
    hi: '#f7d9b6',
    light: '#eac094',
    base: '#d49d70',
    mid: '#b0774c',
    dark: '#82502e',
    lipHi: '#cc7c6e',
    lip: '#a85a4e',
    lipDark: '#7d3b32',
  },
  // 2: Warm wheatish (South Asian / Mediterranean)
  {
    hi: '#ebc095',
    light: '#dba575',
    base: '#c28454',
    mid: '#9c6238',
    dark: '#704122',
    lipHi: '#ba6c5e',
    lip: '#964e43',
    lipDark: '#6b322a',
  },
  // 3: Warm brown
  {
    hi: '#d9a478',
    light: '#c4895b',
    base: '#a86a40',
    mid: '#824c29',
    dark: '#593017',
    lipHi: '#a85e50',
    lip: '#854338',
    lipDark: '#5c2a22',
  },
  // 4: Rich brown
  {
    hi: '#ba815a',
    light: '#a16944',
    base: '#844e2e',
    mid: '#61361d',
    dark: '#40200f',
    lipHi: '#8f4d42',
    lip: '#6e362e',
    lipDark: '#4a211b',
  },
  // 5: Deep brown
  {
    hi: '#946246',
    light: '#7a4b32',
    base: '#5e3620',
    mid: '#422313',
    dark: '#2b1409',
    lipHi: '#753f36',
    lip: '#572b24',
    lipDark: '#3b1b16',
  },
];

// Coloured iris ramps for expressive human eyes
const IRIS_RAMPS: IrisRamp[] = [
  { hi: '#593b29', base: '#362116' }, // 0: Deep espresso brown
  { hi: '#825434', base: '#54331d' }, // 1: Warm chestnut brown
  { hi: '#8c723e', base: '#5e4b24' }, // 2: Hazel amber
  { hi: '#54788c', base: '#345263' }, // 3: Slate blue
  { hi: '#567852', base: '#355232' }, // 4: Forest green
  { hi: '#6b645c', base: '#45403b' }, // 5: Cool grey-brown
];

const HAIR_RAMPS: ColorRamp[] = [
  // 0: Warm jet black
  { hi: '#4e423f', base: '#2c2322', mid: '#1f1817', dark: '#14100f' },
  // 1: Dark espresso brown
  { hi: '#704d38', base: '#4a3021', mid: '#331f14', dark: '#21130c' },
  // 2: Warm chestnut
  { hi: '#99603c', base: '#6e3f23', mid: '#4f2b16', dark: '#361b0d' },
  // 3: Golden brown / dark blonde
  { hi: '#d4a563', base: '#a6763a', mid: '#805524', dark: '#593916' },
  // 4: Auburn
  { hi: '#b35539', base: '#843721', mid: '#612414', dark: '#42170c' },
  // 5: Salt and pepper
  { hi: '#b8b0a7', base: '#6f6760', mid: '#4b4540', dark: '#2e2a27' },
  // 6: Silver / warm grey
  { hi: '#e8e1d8', base: '#bfb6aa', mid: '#948b80', dark: '#696159' },
];

const OUTFIT_RAMPS: ColorRamp[] = [
  // 0: Deep Teal
  { hi: '#50948e', base: '#306966', mid: '#204d4b', dark: '#143332' },
  // 1: Warm Charcoal Slate
  { hi: '#6a6d75', base: '#474a52', mid: '#32353b', dark: '#212328' },
  // 2: Navy Blue
  { hi: '#4c6c94', base: '#2d4769', mid: '#1f334d', dark: '#142133' },
  // 3: Burgundy / Maroon
  { hi: '#a65058', base: '#7a3039', mid: '#571f27', dark: '#3b1319' },
  // 4: Olive Green
  { hi: '#7c945a', base: '#576c3c', mid: '#3d4f29', dark: '#27341a' },
  // 5: Warm Ochre / Saffron
  { hi: '#e6b152', base: '#c2882b', mid: '#99661a', dark: '#6b450f' },
  // 6: Terracotta / Rust
  { hi: '#d6795a', base: '#ad5338', mid: '#853a24', dark: '#5c2515' },
  // 7: Crisp Warm Ivory / Cream
  { hi: '#fcf6e8', base: '#ebe0cc', mid: '#ccbfa7', dark: '#9e917a' },
  // 8: Indigo / Royal Blue
  { hi: '#6374bd', base: '#3f4f94', mid: '#2b376e', dark: '#1c244a' },
  // 9: Plum / Aubergine
  { hi: '#8a5981', base: '#61395a', mid: '#452640', dark: '#2c1629' },
];

const OUTFIT_POOL: OutfitStyle[] = [
  'hoodie',
  'blazer',
  'kurta',
  'labcoat',
  'tee',
  'oxford',
  'turtleneck',
  'jacket',
];

const ACCESSORY_POOL: AccessoryStyle[] = [
  'none',
  'none',
  'glasses_rect',
  'glasses_round',
  'headphones',
  'laptop_bag',
  'glasses_headphones',
  'glasses_bag',
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministically derives a rich, distinct layered appearance for a founder
 * based on their deal, country, age, gender, role, and styleHint.
 */
export function buildFounderAppearance(
  dealId: string,
  countryCode: string,
  founder: FounderProfile,
  founderIdx: number,
): FounderAppearance {
  const seed = hashString(`${dealId}:${founder.name}:${founderIdx}`);
  const pick = (offset: number, mod: number) => ((seed >>> offset) + offset * 7) % mod;

  const ageGroup: 'young' | 'mid' | 'senior' =
    founder.age >= 42 ? 'senior' : founder.age >= 32 ? 'mid' : 'young';

  let skinIndex: number;
  if (countryCode === 'IN') {
    skinIndex = [1, 2, 2, 3, 3, 4][pick(0, 6)];
  } else if (countryCode === 'NG' || countryCode === 'GH' || countryCode === 'KE') {
    skinIndex = [4, 4, 5, 5][pick(0, 4)];
  } else if (countryCode === 'CN' || countryCode === 'SG' || countryCode === 'ID') {
    skinIndex = [0, 1, 1, 2][pick(0, 4)];
  } else if (countryCode === 'BR' || countryCode === 'AR') {
    skinIndex = [0, 1, 2, 3][pick(0, 4)];
  } else {
    skinIndex = pick(0, SKIN_RAMPS.length);
  }

  let eyeColorIndex: number;
  if (
    countryCode === 'IN' ||
    countryCode === 'CN' ||
    countryCode === 'NG' ||
    countryCode === 'SG' ||
    countryCode === 'ID'
  ) {
    eyeColorIndex = [0, 0, 1, 1, 2][pick(2, 5)];
  } else {
    eyeColorIndex = [0, 1, 2, 3, 4, 5][pick(2, 6)];
  }

  let hairColorIndex: number;
  if (ageGroup === 'senior') {
    hairColorIndex = [5, 5, 6, 1][pick(3, 4)];
  } else if (
    countryCode === 'IN' ||
    countryCode === 'CN' ||
    countryCode === 'NG' ||
    countryCode === 'SG' ||
    countryCode === 'ID'
  ) {
    hairColorIndex = [0, 0, 0, 1][pick(3, 4)];
  } else {
    hairColorIndex = pick(3, 5);
  }

  // 7 male hair styles (0..6), 7 female hair styles (7..13)
  const hairStyle =
    founder.gender === 'female' ? 7 + pick(6, 7) : pick(6, 7);

  let outfit: OutfitStyle;
  if (founder.styleHint) {
    outfit = founder.styleHint;
  } else if (countryCode === 'IN' && pick(10, 5) === 0) {
    outfit = 'kurta';
  } else if (/CTO|Eng|Tech|Architect/i.test(founder.role)) {
    outfit = (['hoodie', 'tee', 'jacket', 'turtleneck'] as OutfitStyle[])[pick(10, 4)];
  } else if (
    /MD|Dr|Bio|Sci|Med/i.test(founder.education) ||
    /Bio|Health/i.test(founder.sectorsWorked)
  ) {
    outfit = 'labcoat';
  } else if (ageGroup === 'senior') {
    outfit = (['blazer', 'oxford', 'turtleneck', 'kurta'] as OutfitStyle[])[pick(10, 4)];
  } else {
    outfit = OUTFIT_POOL[pick(10, OUTFIT_POOL.length)];
  }

  let outfitColorIndex =
    (pick(14, OUTFIT_RAMPS.length) + founderIdx * 3) % OUTFIT_RAMPS.length;
  if (outfit === 'labcoat') {
    outfitColorIndex = 7;
  } else if (outfit === 'kurta') {
    outfitColorIndex = [5, 7, 8, 3, 0, 6][(pick(14, 6) + founderIdx * 2) % 6];
  } else if (outfit === 'blazer') {
    outfitColorIndex = [1, 2, 3, 4, 9][(pick(14, 5) + founderIdx * 2) % 5];
  }

  const accessory =
    ACCESSORY_POOL[
      (pick(18, ACCESSORY_POOL.length) + founderIdx * 3) % ACCESSORY_POOL.length
    ];

  let facialHair: 'none' | 'stubble' | 'beard' | 'mustache' = 'none';
  if (founder.gender === 'male') {
    const fhRoll = pick(22, 6);
    if (fhRoll === 1) facialHair = 'stubble';
    else if (fhRoll === 2) facialHair = 'beard';
    else if (fhRoll === 3 && (countryCode === 'IN' || ageGroup !== 'young')) {
      facialHair = 'mustache';
    }
  }

  const poseStyle: 'standing' | 'seated' = pick(25, 3) === 0 ? 'seated' : 'standing';

  return {
    id: `founder_px96_${seed.toString(36)}`,
    gender: founder.gender,
    ageGroup,
    skinIndex,
    eyeColorIndex,
    hairStyle,
    hairColorIndex,
    outfit,
    outfitColorIndex,
    accessory,
    facialHair,
    poseStyle,
  };
}

// Upgraded 96x144 pixel-art base resolution (scaled with nearest-neighbour)
export const BASE_W = 96;
export const BASE_H = 144;

type RGBA = [number, number, number, number];
const colorCache = new Map<string, RGBA>();

function parseHex(hex: string): RGBA {
  const cached = colorCache.get(hex);
  if (cached) return cached;
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const res: RGBA = [r, g, b, 255];
  colorCache.set(hex, res);
  return res;
}

/**
 * 2x2 Bayer checkerboard helper for light stepped pixel dithering.
 */
function bayer2(x: number, y: number): boolean {
  return ((x & 1) ^ (y & 1)) === 0;
}

/**
 * Picks a colour from a 4-tone stepped ramp with light 1px Bayer dithering.
 */
function shadeStep(x: number, y: number, light: number, ramp: ColorRamp): string {
  if (light >= 0.78) return ramp.hi;
  if (light >= 0.70) return bayer2(x, y) ? ramp.hi : ramp.base;
  if (light >= 0.44) return ramp.base;
  if (light >= 0.36) return bayer2(x, y) ? ramp.base : ramp.mid;
  if (light >= 0.18) return ramp.mid;
  if (light >= 0.11) return bayer2(x, y) ? ramp.mid : ramp.dark;
  return ramp.dark;
}

/**
 * Picks a colour from a 5-tone stepped skin ramp with light 1px Bayer dithering.
 */
function shadeSkin(x: number, y: number, light: number, ramp: SkinRamp): string {
  if (light >= 0.84) return ramp.hi;
  if (light >= 0.78) return bayer2(x, y) ? ramp.hi : ramp.light;
  if (light >= 0.62) return ramp.light;
  if (light >= 0.56) return bayer2(x, y) ? ramp.light : ramp.base;
  if (light >= 0.38) return ramp.base;
  if (light >= 0.31) return bayer2(x, y) ? ramp.base : ramp.mid;
  if (light >= 0.16) return ramp.mid;
  if (light >= 0.10) return bayer2(x, y) ? ramp.mid : ramp.dark;
  return ramp.dark;
}

/**
 * Direct integer pixel buffer (96x144) guaranteeing zero anti-aliasing or blur.
 */
class PixelBuffer {
  public readonly w: number;
  public readonly h: number;
  public readonly data: Uint8ClampedArray;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  public set(x: number, y: number, hex: string): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const [r, g, b, a] = parseHex(hex);
    const idx = (iy * this.w + ix) * 4;
    this.data[idx] = r;
    this.data[idx + 1] = g;
    this.data[idx + 2] = b;
    this.data[idx + 3] = a;
  }

  public isOpaque(x: number, y: number): boolean {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return false;
    return this.data[(iy * this.w + ix) * 4 + 3] > 0;
  }

  public hLine(x0: number, x1: number, y: number, hex: string): void {
    const a = Math.min(x0, x1) | 0;
    const b = Math.max(x0, x1) | 0;
    for (let x = a; x <= b; x++) this.set(x, y | 0, hex);
  }

  public vLine(x: number, y0: number, y1: number, hex: string): void {
    const a = Math.min(y0, y1) | 0;
    const b = Math.max(y0, y1) | 0;
    for (let y = a; y <= b; y++) this.set(x | 0, y, hex);
  }

  public line(x0: number, y0: number, x1: number, y1: number, hex: string): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.set(ix0, iy0, hex);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  public fillEllipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    colorFn: string | ((px: number, py: number, nx: number, ny: number) => string | null),
  ): void {
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    for (let py = y0; py <= y1; py++) {
      const ny = (py - cy) / ry;
      for (let px = x0; px <= x1; px++) {
        const nx = (px - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const col = typeof colorFn === 'string' ? colorFn : colorFn(px, py, nx, ny);
          if (col) this.set(px, py, col);
        }
      }
    }
  }

  /**
   * Adds a crisp 1-pixel 4-connected exterior outline around all opaque pixels.
   */
  public applyOuterOutline(outlineHex: string): void {
    const toOutline: number[] = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.isOpaque(x, y)) continue;
        if (
          this.isOpaque(x - 1, y) ||
          this.isOpaque(x + 1, y) ||
          this.isOpaque(x, y - 1) ||
          this.isOpaque(x, y + 1)
        ) {
          toOutline.push(x, y);
        }
      }
    }
    for (let i = 0; i < toOutline.length; i += 2) {
      this.set(toOutline[i], toOutline[i + 1], outlineHex);
    }
  }

  public toCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.w;
    canvas.height = this.h;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const imgData = new ImageData(new Uint8ClampedArray(this.data), this.w, this.h);
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }
}

/**
 * Evaluates whether a pixel (x, y) lies inside the sculpted natural torso + arms silhouette.
 */
function insideTorso(
  x: number,
  y: number,
  cx: number,
  torsoTopY: number,
  sh: number,
  neckW: number,
): boolean {
  if (y < torsoTopY || y >= BASE_H) return false;
  const dy = y - torsoTopY;
  let halfW: number;
  if (dy <= 14) {
    // Natural trapezius & deltoid shoulder slope
    const t = dy / 14;
    const eased = 1 - Math.pow(1 - t, 2.2);
    halfW = neckW + 3 + (sh - (neckW + 3)) * eased;
  } else {
    // Natural upper-arm swell + slight torso waist taper
    const t = Math.min(1, (dy - 14) / (BASE_H - torsoTopY - 14));
    halfW = sh + Math.sin(t * Math.PI) * 2.2 - t * 1.4;
  }
  return Math.abs(x - cx) <= halfW;
}

/**
 * Evaluates whether a pixel (x, y) lies inside the sculpted human head & jawline.
 */
function insideHead(
  x: number,
  y: number,
  cx: number,
  headCy: number,
  rx: number,
  ry: number,
  isFemale: boolean,
): boolean {
  const ny = (y - headCy) / ry;
  if (ny < -1 || ny > 1) return false;
  let widthFactor = 1.0;
  if (ny < -0.55) {
    // Natural cranium rounding
    const topT = (-ny - 0.55) / 0.45;
    widthFactor = 1.0 - 0.08 * topT * topT;
  } else if (ny > 0.12) {
    // Cheekbone taper to natural human jaw & chin
    const jawT = (ny - 0.12) / 0.88;
    widthFactor = 1.0 - (isFemale ? 0.28 : 0.19) * Math.pow(jawT, 1.75);
  }
  const nx = (x - cx) / (rx * widthFactor);
  return nx * nx + ny * ny <= 1.0;
}

function getMouthForFrame(frame: FounderAnimFrame): MouthFrame {
  if (frame === 'talk_slight' || frame === 'nod_slight' || frame === 'gesture_slight') return 'slight';
  if (frame === 'talk_open' || frame === 'nod_open' || frame === 'gesture_open' || frame === 'celebrate') {
    return 'open';
  }
  if (frame === 'talk_round' || frame === 'nod_round' || frame === 'gesture_round') return 'round';
  return 'closed';
}

function isNodFrame(frame: FounderAnimFrame): boolean {
  return (
    frame === 'nod_closed' ||
    frame === 'nod_slight' ||
    frame === 'nod_open' ||
    frame === 'nod_round'
  );
}

function isGestureFrame(frame: FounderAnimFrame): boolean {
  return (
    frame === 'gesture_closed' ||
    frame === 'gesture_slight' ||
    frame === 'gesture_open' ||
    frame === 'gesture_round' ||
    frame === 'celebrate'
  );
}

/**
 * Renders one crisp 96x144 human pixel-art founder frame with 5-tone skin shading,
 * coloured irises, shaded nose, 4-frame lip-sync mouth, textured hairline, natural
 * shoulders/arms/hands, clothing folds, light dithering, and 1px dark outline.
 */
export function renderFounderCanvas(
  app: FounderAppearance,
  frame: FounderAnimFrame = 'idle',
): HTMLCanvasElement {
  const pb = new PixelBuffer(BASE_W, BASE_H);

  const skin = SKIN_RAMPS[app.skinIndex % SKIN_RAMPS.length];
  const iris = IRIS_RAMPS[app.eyeColorIndex % IRIS_RAMPS.length];
  const hair = HAIR_RAMPS[app.hairColorIndex % HAIR_RAMPS.length];
  const outfit = OUTFIT_RAMPS[app.outfitColorIndex % OUTFIT_RAMPS.length];
  const inner = OUTFIT_RAMPS[(app.outfitColorIndex + 3) % OUTFIT_RAMPS.length];

  const cx = 48;
  const isFemale = app.gender === 'female';

  const breathDy = frame === 'idle_2' ? 1 : 0;
  const nodDy = isNodFrame(frame) ? 2 : 0;
  const headDy = nodDy + breathDy;

  const shoulderHalf = isFemale ? 25 : 29;
  const neckW = isFemale ? 6 : 7;
  const headRx = isFemale ? 14 : 15;
  const headRy = isFemale ? 19 : 20;
  const headCy = 41 + headDy;
  const torsoTopY = 63 + breathDy;
  const mouth = getMouthForFrame(frame);

  // =========================================================================
  // 1. BACK HAIR LAYER (long female styles, buns, ponytails)
  // =========================================================================
  drawBackHairPx(pb, cx, headCy, headRx, headRy, app.hairStyle, hair, isFemale);

  // =========================================================================
  // 2. TORSO, SHOULDERS, ARMS & CLOTHING FOLDS
  // =========================================================================
  const armSeamOffset = shoulderHalf - 8;
  for (let y = torsoTopY; y < BASE_H; y++) {
    for (let x = cx - shoulderHalf - 4; x <= cx + shoulderHalf + 4; x++) {
      if (!insideTorso(x, y, cx, torsoTopY, shoulderHalf, neckW)) continue;
      const nx = (x - cx) / shoulderHalf; // -1..1
      const ny = (y - torsoTopY) / (BASE_H - torsoTopY); // 0..1
      // Warm directional key light from top-right office window
      let light = 0.48 + nx * 0.34 - ny * 0.14;
      // Shoulder rim light on right deltoid
      if (nx > 0.58 && ny < 0.36) light += 0.16;
      // Soft ribcage volume shading
      if (Math.abs(nx) < 0.45 && ny > 0.18 && ny < 0.72) {
        light += 0.06 * Math.cos(nx * Math.PI);
      }

      // Natural arm-to-torso separation crease & armpit fold shadow
      const distLeftSeam = Math.abs(x - (cx - armSeamOffset));
      const distRightSeam = Math.abs(x - (cx + armSeamOffset));
      if (y > torsoTopY + 18) {
        if (distLeftSeam <= 1) {
          light -= distLeftSeam === 0 ? 0.34 : 0.16;
        } else if (distRightSeam <= 1) {
          light -= distRightSeam === 0 ? 0.30 : 0.14;
        }
        // Outer sleeve highlight on sunlit right arm
        if (x > cx + armSeamOffset + 2 && x < cx + shoulderHalf - 1) {
          light += 0.1;
        }
      }

      // Diagonal clothing tension folds radiating from armpits & chest
      const dy = y - torsoTopY;
      if (dy >= 20 && dy <= 52) {
        const fold1 = Math.abs((dy - 24) - Math.abs(x - (cx - armSeamOffset)) * 0.55);
        const fold2 = Math.abs((dy - 26) - Math.abs(x - (cx + armSeamOffset)) * 0.55);
        if ((x < cx - 3 && fold1 < 1.1) || (x > cx + 3 && fold2 < 1.1)) {
          light -= 0.18;
        }
        // Subtle lighter fabric ridge just above fold
        if ((x < cx - 3 && fold1 >= 1.1 && fold1 < 2.2) || (x > cx + 3 && fold2 >= 1.1 && fold2 < 2.2)) {
          light += 0.08;
        }
      }
      // Subtle lower waist/hem drape folds
      if (dy > 54 && Math.abs(x - cx) < armSeamOffset - 2) {
        const wave = Math.sin((x - cx) * 0.45 + dy * 0.08);
        if (wave > 0.72) light += 0.08;
        else if (wave < -0.72) light -= 0.12;
      }

      pb.set(x, y, shadeStep(x, y, light, outfit));
    }
  }

  // Outfit tailoring & details (clipped to torso)
  drawOutfitDetailsPx(pb, cx, torsoTopY, shoulderHalf, neckW, app.outfit, outfit, inner, isFemale);

  // Messenger / laptop bag strap
  if (app.accessory === 'laptop_bag' || app.accessory === 'glasses_bag') {
    drawLaptopBagStrapPx(pb, cx, torsoTopY, shoulderHalf, neckW);
  }

  // Natural resting hands near lower desk line (left hand always, right hand unless gesturing)
  drawRestingHandPx(pb, cx - armSeamOffset - 2, BASE_H - 12, -1, skin, outfit);
  if (!isGestureFrame(frame)) {
    drawRestingHandPx(pb, cx + armSeamOffset + 2, BASE_H - 12, 1, skin, outfit);
  }

  // =========================================================================
  // 3. NECK & COLLARBONE SHADING
  // =========================================================================
  if (app.outfit !== 'turtleneck') {
    const neckTop = headCy + headRy - 4;
    const neckBot = torsoTopY + 10;
    for (let y = neckTop; y <= neckBot; y++) {
      const t = (y - neckTop) / Math.max(1, neckBot - neckTop);
      const half = Math.round(neckW + t * 2.5);
      for (let x = cx - half; x <= cx + half; x++) {
        // Curved collar opening dip at bottom of neck
        if (y >= neckBot - 2 && Math.abs(x - cx) > half - 3) continue;
        const nx = (x - cx) / Math.max(1, half);
        let light = 0.48 + nx * 0.30;
        // Crisp chin cast shadow
        if (y <= neckTop + 6) light -= 0.36;
        else if (y <= neckTop + 8) light -= 0.18;
        // Subtle collarbone hollow highlight
        if (y >= neckBot - 4 && Math.abs(x - cx) <= 2) light -= 0.08;
        pb.set(x, y, shadeSkin(x, y, light, skin));
      }
    }
    // Crisp 1px neck side contour
    pb.vLine(cx - neckW - 1, headCy + headRy - 2, torsoTopY + 3, OUTLINE);
    pb.vLine(cx + neckW + 1, headCy + headRy - 2, torsoTopY + 3, OUTLINE);
  } else {
    // Ribbed turtleneck collar
    const tnTop = headCy + headRy - 3;
    const tnBot = torsoTopY + 11;
    for (let y = tnTop; y <= tnBot; y++) {
      for (let x = cx - neckW - 3; x <= cx + neckW + 3; x++) {
        const nx = (x - cx) / (neckW + 3);
        const rib = (x & 1) === 0 ? 0.07 : -0.07;
        const light = 0.46 + nx * 0.32 + rib;
        pb.set(x, y, shadeStep(x, y, light, outfit));
      }
    }
    pb.hLine(cx - neckW - 3, cx + neckW + 3, tnTop, OUTLINE);
    pb.hLine(cx - neckW - 3, cx + neckW + 3, tnBot + 1, outfit.dark);
  }

  // Over-ear headphones resting around neck
  if (app.accessory === 'headphones' || app.accessory === 'glasses_headphones') {
    drawNeckHeadphonesPx(pb, cx, torsoTopY + 5, neckW);
  }

  // =========================================================================
  // 4. SCULPTED HUMAN EARS
  // =========================================================================
  for (const side of [-1, 1]) {
    const ex = cx + side * headRx;
    const ey = headCy + 1;
    for (let dy = -4; dy <= 4; dy++) {
      const earW = Math.abs(dy) >= 3 ? 2 : 3;
      for (let k = 0; k < earW; k++) {
        const px = ex + side * k;
        const isInner = k === 0 && dy >= -2 && dy <= 2;
        const isLobe = dy >= 2;
        let col: string;
        if (isInner) col = skin.dark;
        else if (side === 1) col = isLobe ? skin.light : skin.base;
        else col = isLobe ? skin.base : skin.mid;
        pb.set(px, ey + dy, col);
      }
    }
    // Outer helix rim
    pb.set(ex + side * 3, ey - 2, OUTLINE);
    pb.set(ex + side * 3, ey - 1, OUTLINE);
    pb.set(ex + side * 3, ey, OUTLINE);
    pb.set(ex + side * 3, ey + 1, OUTLINE);
    pb.set(ex + side * 2, ey + 3, OUTLINE);
    // Subtle stud earring on some female founders
    if (isFemale && (app.outfitColorIndex % 2 === 0)) {
      pb.set(ex + side * 1, ey + 3, '#f5d77f');
    }
  }

  // =========================================================================
  // 5. HEAD & 5-TONE SCULPTED HUMAN FACE
  // =========================================================================
  for (let y = headCy - headRy; y <= headCy + headRy; y++) {
    for (let x = cx - headRx; x <= cx + headRx; x++) {
      if (!insideHead(x, y, cx, headCy, headRx, headRy, isFemale)) continue;
      const nx = (x - cx) / headRx;
      const ny = (y - headCy) / headRy;
      // Top-right warm office window lighting
      let light = 0.56 + nx * 0.27 - ny * 0.16;
      // Forehead & right cheekbone highlight
      if (nx > 0.08 && ny > -0.45 && ny < 0.22 && nx * nx + ny * ny < 0.72) {
        light += 0.14;
      }
      // Subtle left cheekbone warm plane
      if (nx < -0.15 && nx > -0.62 && ny > 0.05 && ny < 0.35) {
        light += 0.06;
      }
      // Left jaw & temple shadow
      if (nx < -0.58) light -= 0.16;
      // Subtle under-cheek / chin plane shadow
      if (ny > 0.72) light -= 0.10;
      // Subtle eye-socket ambient shadow
      const eyeDistL = Math.hypot(x - (cx - 6), y - (headCy - 1));
      const eyeDistR = Math.hypot(x - (cx + 6), y - (headCy - 1));
      if (eyeDistL < 4.5 || eyeDistR < 4.5) light -= 0.09;

      pb.set(x, y, shadeSkin(x, y, light, skin));
    }
  }

  // Crisp 1px chin/jawline interior contour separating head from neck
  for (let x = cx - headRx + 1; x <= cx + headRx - 1; x++) {
    for (let y = headCy + 6; y <= headCy + headRy; y++) {
      if (
        insideHead(x, y, cx, headCy, headRx, headRy, isFemale) &&
        !insideHead(x, y + 1, cx, headCy, headRx, headRy, isFemale)
      ) {
        pb.set(x, y + 1, OUTLINE);
        break;
      }
    }
  }

  // Subtle senior age lines (forehead + nasolabial creases)
  if (app.ageGroup === 'senior') {
    pb.hLine(cx - 5, cx + 5, headCy - 10, skin.mid);
    pb.hLine(cx - 4, cx + 4, headCy - 8, skin.mid);
    pb.vLine(cx - 6, headCy + 7, headCy + 10, skin.mid);
    pb.vLine(cx + 6, headCy + 7, headCy + 10, skin.mid);
  }

  // Facial hair (male)
  if (app.facialHair !== 'none') {
    drawFacialHairPx(pb, cx, headCy, headRx, headRy, app.facialHair, hair, skin, isFemale);
  }

  // =========================================================================
  // 6. DETAILED HUMAN FACIAL FEATURES (Brows, Coloured Eyes, Nose, 4-Frame Lips)
  // =========================================================================
  const eyeY = headCy - 1;
  const eyeOffsetX = 6;

  // Eyebrows (2-tone arched brows)
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffsetX;
    const browY = eyeY - 4;
    if (isFemale) {
      pb.set(ex - side * 2, browY, hair.mid);
      pb.set(ex - side * 1, browY - 1, hair.dark);
      pb.set(ex, browY - 1, hair.dark);
      pb.set(ex + side * 1, browY - 1, hair.dark);
      pb.set(ex + side * 2, browY, hair.mid);
    } else {
      pb.hLine(ex - 2, ex + 2, browY, hair.dark);
      pb.hLine(ex - 1, ex + 2 * side, browY - 1, hair.mid);
      pb.set(ex + side * 3, browY, hair.mid);
    }
  }

  // Expressive human eyes (whites + coloured irises + pupil + catchlight, or 2-frame blink)
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffsetX;
    if (frame === 'blink_2') {
      // Closed eyelid curve
      pb.hLine(ex - 2, ex + 2, eyeY, skin.mid);
      pb.hLine(ex - 2, ex + 2, eyeY + 1, OUTLINE);
      pb.set(ex + side * 3, eyeY, OUTLINE);
    } else if (frame === 'blink_1') {
      // Half-closed eyelid frame
      pb.hLine(ex - 2, ex + 2, eyeY - 1, skin.mid);
      pb.hLine(ex - 2, ex + 2, eyeY, OUTLINE);
      pb.set(ex - 1, eyeY + 1, EYE_WHITE);
      pb.set(ex, eyeY + 1, iris.base);
      pb.set(ex + 1, eyeY + 1, EYE_WHITE);
    } else {
      // Upper eyelid crease
      pb.hLine(ex - 2, ex + 2, eyeY - 2, skin.mid);
      // Dark upper lash line
      pb.hLine(ex - 2, ex + 2, eyeY - 1, OUTLINE);
      if (isFemale) {
        pb.set(ex + side * 3, eyeY - 1, OUTLINE);
      }
      // Sclera (eye whites) 5x2
      pb.hLine(ex - 2, ex + 2, eyeY, EYE_WHITE);
      pb.hLine(ex - 2, ex + 2, eyeY + 1, EYE_WHITE);
      // Subtle lower lash/lid shadow
      pb.hLine(ex - 1, ex + 1, eyeY + 2, skin.mid);
      // Coloured iris (2x2) + dark pupil + 1px catchlight
      const ix = side === -1 ? ex : ex - 1;
      pb.set(ix, eyeY, EYE_PUPIL);
      pb.set(ix + 1, eyeY, iris.hi);
      pb.set(ix, eyeY + 1, iris.base);
      pb.set(ix + 1, eyeY + 1, iris.base);
      // Crisp 1px top-right specular catchlight
      pb.set(ix + 1, eyeY, EYE_WHITE);
      pb.set(ix, eyeY + 1, iris.hi);
      pb.set(ix + 1, eyeY + 1, iris.base);
      // Outer corner shadow
      pb.set(ex + side * 2, eyeY, skin.mid);
    }
  }

  // Shaded 3D Pixel Nose (bridge highlight, side plane, tip, nostrils, underside shadow)
  pb.vLine(cx - 1, eyeY + 1, eyeY + 5, skin.mid); // left bridge shadow
  pb.vLine(cx, eyeY + 1, eyeY + 5, skin.light); // bridge plane
  pb.set(cx, eyeY + 4, skin.hi); // nose tip highlight
  pb.set(cx + 1, eyeY + 4, skin.hi);
  pb.set(cx - 2, eyeY + 5, skin.mid); // left wing
  pb.set(cx + 2, eyeY + 5, skin.base); // right wing
  pb.set(cx - 1, eyeY + 6, skin.dark); // left nostril
  pb.set(cx, eyeY + 6, skin.mid); // septum
  pb.set(cx + 1, eyeY + 6, skin.dark); // right nostril
  pb.hLine(cx - 1, cx + 1, eyeY + 7, skin.mid); // soft philtrum shadow

  // 4-Frame Lip-Sync Mouth (closed, slight, open, round "O")
  drawMouthPx(pb, cx, headCy + 11, mouth, skin, isFemale);

  // =========================================================================
  // 7. FRONT HAIR LAYER (14 textured human hairstyles with natural hairlines)
  // =========================================================================
  drawFrontHairPx(pb, cx, headCy, headRx, headRy, app.hairStyle, hair);

  // =========================================================================
  // 8. GLASSES LAYER (crisp 1px frames + lens glint)
  // =========================================================================
  const hasRectGlasses =
    app.accessory === 'glasses_rect' ||
    app.accessory === 'glasses_headphones' ||
    app.accessory === 'glasses_bag';
  const hasRoundGlasses = app.accessory === 'glasses_round';

  if (hasRectGlasses || hasRoundGlasses) {
    drawGlassesPx(pb, cx, eyeY, eyeOffsetX, hasRoundGlasses);
  }

  // =========================================================================
  // 9. GESTURING HAND LAYER (speaking gesture or celebration)
  // =========================================================================
  if (isGestureFrame(frame)) {
    const raise = frame === 'celebrate' ? -10 : -4;
    drawGestureHandPx(pb, cx + 19, torsoTopY + 34 + raise, skin, outfit);
  }

  // =========================================================================
  // 10. CRISP 1-PIXEL DARK OUTER OUTLINE (#211916)
  // =========================================================================
  pb.applyOuterOutline(OUTLINE);

  return pb.toCanvas();
}

function drawMouthPx(
  pb: PixelBuffer,
  cx: number,
  mouthY: number,
  mouth: MouthFrame,
  skin: SkinRamp,
  isFemale: boolean,
): void {
  const upperLip = isFemale ? skin.lip : skin.lipDark;
  const lowerLip = skin.lip;

  if (mouth === 'closed') {
    // Natural Cupid's bow upper lip
    pb.set(cx - 2, mouthY - 1, upperLip);
    pb.set(cx - 1, mouthY - 1, upperLip);
    pb.set(cx, mouthY, skin.lipDark);
    pb.set(cx + 1, mouthY - 1, upperLip);
    pb.set(cx + 2, mouthY - 1, upperLip);
    // Mouth line + soft corners
    pb.hLine(cx - 3, cx + 3, mouthY, skin.lipDark);
    pb.set(cx - 4, mouthY, skin.mid);
    pb.set(cx + 4, mouthY, skin.mid);
    // Fuller lower lip + highlight + chin dimple shadow
    pb.hLine(cx - 2, cx + 2, mouthY + 1, lowerLip);
    pb.hLine(cx - 1, cx + 1, mouthY + 1, skin.lipHi);
    pb.hLine(cx - 1, cx + 1, mouthY + 2, skin.mid);
  } else if (mouth === 'slight') {
    // Slightly parted lips (consonant / soft syllable)
    pb.hLine(cx - 3, cx + 3, mouthY - 1, upperLip);
    pb.set(cx - 4, mouthY, skin.lipDark);
    pb.set(cx + 4, mouthY, skin.lipDark);
    pb.hLine(cx - 3, cx + 3, mouthY, MOUTH_OPEN);
    pb.hLine(cx - 1, cx + 1, mouthY, TEETH_COL);
    pb.hLine(cx - 3, cx + 3, mouthY + 1, lowerLip);
    pb.hLine(cx - 1, cx + 1, mouthY + 1, skin.lipHi);
    pb.hLine(cx - 1, cx + 1, mouthY + 2, skin.mid);
  } else if (mouth === 'open') {
    // Open talking mouth (vowels a / e / i)
    pb.hLine(cx - 3, cx + 3, mouthY - 1, upperLip);
    pb.set(cx - 4, mouthY, skin.lipDark);
    pb.set(cx + 4, mouthY, skin.lipDark);
    pb.hLine(cx - 3, cx + 3, mouthY, TEETH_COL);
    pb.hLine(cx - 3, cx + 3, mouthY + 1, MOUTH_DEEP);
    pb.hLine(cx - 2, cx + 2, mouthY + 2, MOUTH_OPEN);
    pb.hLine(cx - 2, cx + 2, mouthY + 3, lowerLip);
    pb.hLine(cx - 1, cx + 1, mouthY + 3, skin.lipHi);
  } else {
    // Rounded "O" mouth (vowels o / u / w)
    pb.hLine(cx - 1, cx + 1, mouthY - 1, upperLip);
    pb.set(cx - 2, mouthY, upperLip);
    pb.set(cx + 2, mouthY, upperLip);
    pb.set(cx - 2, mouthY + 1, lowerLip);
    pb.set(cx + 2, mouthY + 1, lowerLip);
    pb.hLine(cx - 1, cx + 1, mouthY, MOUTH_DEEP);
    pb.hLine(cx - 1, cx + 1, mouthY + 1, MOUTH_OPEN);
    pb.hLine(cx - 1, cx + 1, mouthY + 2, lowerLip);
    pb.set(cx, mouthY + 2, skin.lipHi);
  }
}

function drawBackHairPx(
  pb: PixelBuffer,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  style: number,
  hair: ColorRamp,
  isFemale: boolean,
): void {
  if (!isFemale) return;

  if (style === 7 || style === 8 || style === 11 || style === 13) {
    const len = style === 8 ? 38 : style === 13 ? 34 : 50;
    const spread = style === 13 ? rx + 8 : rx + 6;
    for (let y = cy - 6; y <= Math.min(BASE_H - 1, cy + len); y++) {
      const t = (y - (cy - 6)) / Math.max(1, len + 6);
      const half = Math.round(spread - (t > 0.72 ? (t - 0.72) * 12 : 0));
      for (let x = cx - half; x <= cx + half; x++) {
        const nx = (x - cx) / Math.max(1, half);
        const strand = ((x + Math.floor(y * 0.25)) % 3 === 0) ? 0.06 : -0.04;
        const light = 0.26 + nx * 0.22 - t * 0.12 + strand;
        pb.set(x, y, shadeStep(x, y, light, hair));
      }
    }
  } else if (style === 9) {
    // High bun on top of head
    pb.fillEllipse(cx, cy - ry - 5, 9, 7, (px, py, nx, ny) => {
      const light = 0.52 + nx * 0.30 - ny * 0.25;
      return shadeStep(px, py, light, hair);
    });
  } else if (style === 12) {
    // Low side ponytail behind right shoulder
    pb.fillEllipse(cx + rx + 5, cy + 18, 6, 17, (px, py, nx, ny) => {
      const light = 0.36 + nx * 0.26 - ny * 0.14;
      return shadeStep(px, py, light, hair);
    });
  }
}

function drawFrontHairPx(
  pb: PixelBuffer,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  style: number,
  hair: ColorRamp,
): void {
  const topY = cy - ry;

  const paintHair = (x: number, y: number, extraLight = 0) => {
    const nx = (x - cx) / (rx + 3);
    const ny = (y - (topY + 6)) / 14;
    // Vertical hair strand micro-texture
    const strand = ((x * 2 + (y >> 2)) % 4 === 0) ? 0.07 : ((x + (y >> 2)) % 3 === 0) ? -0.05 : 0;
    let light = 0.48 + nx * 0.28 - ny * 0.16 + strand + extraLight;
    // Natural curved specular sheen on crown
    if (y >= topY - 1 && y <= topY + 3 && x >= cx - 4 && x <= cx + 9) {
      light += 0.28;
    }
    pb.set(x, y, shadeStep(x, y, light, hair));
  };

  for (let y = topY - 8; y <= cy + 10; y++) {
    for (let x = cx - rx - 5; x <= cx + rx + 5; x++) {
      const dx = x - cx;
      const absDx = Math.abs(dx);
      const dyTop = y - topY;
      let draw = false;

      switch (style) {
        case 0: // Classic side-parted male
          if (dyTop >= -5 && dyTop <= 9 && absDx <= rx + 2) {
            const topArc = -5 + (absDx * absDx) / (rx * 3.3);
            const browEdge = dx > 4 ? 6 : 8.5 - Math.max(0, dx + 3) * 0.22 + ((x & 1) ? 0.6 : 0);
            if (dyTop >= topArc && dyTop <= browEdge) draw = true;
          }
          // Tapered sideburns
          if (absDx >= rx - 2 && absDx <= rx + 1 && y >= topY + 6 && y <= cy + 2) draw = true;
          break;

        case 1: // Messy textured startup waves
          if (dyTop >= -6 && dyTop <= 11 && absDx <= rx + 3) {
            const topArc = -6 + (absDx * absDx) / (rx * 3.1) + ((x * 3) & 1);
            const fringe = 7.5 + ((x % 3 === 0) ? 2.5 : (x % 2 === 0 ? 1 : 0)) - (dx > 5 ? 1.5 : 0);
            if (dyTop >= topArc && dyTop <= fringe) draw = true;
          }
          if (absDx >= rx - 2 && absDx <= rx + 1 && y >= topY + 6 && y <= cy + 2) draw = true;
          break;

        case 2: // Clean fade / short crop
          if (dyTop >= -3 && dyTop <= 8 && absDx <= rx + 1) {
            const topArc = -3 + (absDx * absDx) / (rx * 3.5);
            const hairline = 5.5 + (absDx > 8 ? 1.5 : 0);
            if (dyTop >= topArc && dyTop <= hairline) draw = true;
          }
          if (absDx >= rx - 1 && absDx <= rx && y >= topY + 5 && y <= cy - 2) draw = true;
          break;

        case 3: // Textured natural curls
          if (dyTop >= -6 && dyTop <= 9 && absDx <= rx + 3) {
            const topArc = -6 + (absDx * absDx) / (rx * 2.8) + ((x & 1) ? 0 : 1.5);
            const fringe = 6 + ((x % 2 === 0) ? 1.5 : 0) + (absDx > 9 ? 1.5 : 0);
            if (dyTop >= topArc && dyTop <= fringe) draw = true;
          }
          if (absDx >= rx - 2 && absDx <= rx + 2 && y >= topY + 5 && y <= cy + 1) draw = true;
          break;

        case 4: // Swept-back executive
          if (dyTop >= -6 && dyTop <= 8 && absDx <= rx + 2) {
            const topArc = -6 + (absDx * absDx) / (rx * 3.1);
            const hairline = 4.5 + (absDx > 7 ? 3 : 0);
            if (dyTop >= topArc && dyTop <= hairline) draw = true;
          }
          if (absDx >= rx - 2 && absDx <= rx + 1 && y >= topY + 5 && y <= cy + 1) draw = true;
          break;

        case 5: // Distinguished receding hairline
          if (dyTop >= 0 && dyTop <= 6 && absDx >= 6 && absDx <= rx + 1) draw = true;
          if (dyTop >= -2 && dyTop <= 3 && absDx <= 7) draw = true;
          if (absDx >= rx - 2 && absDx <= rx + 1 && y >= topY + 3 && y <= cy + 2) draw = true;
          break;

        case 6: // Medium layered male
          if (dyTop >= -6 && dyTop <= 10 && absDx <= rx + 3) {
            const topArc = -6 + (absDx * absDx) / (rx * 3.1);
            const fringe = (dx < 0 ? 8.5 : 7) + ((x % 3 === 0) ? 1 : 0);
            if (dyTop >= topArc && dyTop <= fringe) draw = true;
          }
          if (absDx >= rx - 2 && absDx <= rx + 3 && y >= topY + 6 && y <= cy + 5) draw = true;
          break;

        case 7: // Long wavy side-swept (female)
        case 8: // Sleek shoulder bob (female)
        case 11: // Center-parted long straight (female)
          if (dyTop >= -6 && dyTop <= 11 && absDx <= rx + 3) {
            const topArc = -6 + (absDx * absDx) / (rx * 3.0);
            const partX = style === 11 ? 0 : 3;
            const fringe = 5.5 + Math.min(4.5, Math.floor(Math.abs(dx - partX) * 0.45));
            if (dyTop >= topArc && dyTop <= fringe) draw = true;
          }
          // Face-framing side locks
          if (absDx >= rx - 2 && absDx <= rx + 3 && y >= topY + 5 && y <= cy + 10) draw = true;
          break;

        case 9: // High bun front (female)
        case 12: // Ponytail front sweep (female)
          if (dyTop >= -5 && dyTop <= 8 && absDx <= rx + 2) {
            const topArc = -5 + (absDx * absDx) / (rx * 3.2);
            const fringe = 4.5 + (absDx > 7 ? 3 : 0);
            if (dyTop >= topArc && dyTop <= fringe) draw = true;
          }
          if (absDx >= rx - 2 && absDx <= rx + 2 && y >= topY + 5 && y <= cy + 2) draw = true;
          break;

        case 10: // Textured short pixie (female)
          if (dyTop >= -6 && dyTop <= 10 && absDx <= rx + 2) {
            const topArc = -6 + (absDx * absDx) / (rx * 3.2);
            const fringe = 9 - Math.floor((dx + rx) * 0.22);
            if (dyTop >= topArc && dyTop <= fringe) draw = true;
          }
          if (absDx >= rx - 2 && absDx <= rx + 2 && y >= topY + 5 && y <= cy + 2) draw = true;
          break;

        default: // 13: Curly bob (female)
          if (dyTop >= -6 && dyTop <= 11 && absDx <= rx + 4) {
            const topArc = -6 + (absDx * absDx) / (rx * 2.9) + ((x & 1) ? 0 : 1.5);
            const fringe = 7 + (absDx > 7 ? 3 : 0);
            if (dyTop >= topArc && dyTop <= fringe) draw = true;
          }
          if (absDx >= rx - 2 && absDx <= rx + 4 && y >= topY + 5 && y <= cy + 8) draw = true;
          break;
      }

      if (draw) {
        paintHair(x, y);
      }
    }
  }
}

function drawFacialHairPx(
  pb: PixelBuffer,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  type: 'stubble' | 'beard' | 'mustache',
  hair: ColorRamp,
  skin: SkinRamp,
  isFemale: boolean,
): void {
  if (type === 'stubble') {
    for (let y = cy + 9; y <= cy + ry; y++) {
      for (let x = cx - rx + 1; x <= cx + rx - 1; x++) {
        if (!insideHead(x, y, cx, cy, rx, ry, isFemale)) continue;
        if (y < cy + 12 && Math.abs(x - cx) < rx - 5) continue;
        if (bayer2(x, y)) {
          pb.set(x, y, skin.mid);
        }
      }
    }
  } else if (type === 'beard') {
    for (let y = cy + 6; y <= cy + ry; y++) {
      for (let x = cx - rx + 1; x <= cx + rx - 1; x++) {
        if (!insideHead(x, y, cx, cy, rx, ry, isFemale)) continue;
        if (y < cy + 11 && Math.abs(x - cx) < rx - 4) continue;
        const nx = (x - cx) / rx;
        const light = 0.42 + nx * 0.28;
        pb.set(x, y, shadeStep(x, y, light, hair));
      }
    }
  } else if (type === 'mustache') {
    pb.hLine(cx - 5, cx + 5, cy + 8, hair.base);
    pb.hLine(cx - 6, cx + 6, cy + 9, hair.dark);
  }
}

function drawOutfitDetailsPx(
  pb: PixelBuffer,
  cx: number,
  topY: number,
  sh: number,
  neckW: number,
  style: OutfitStyle,
  col: ColorRamp,
  inner: ColorRamp,
  isFemale: boolean,
): void {
  const clipSet = (x: number, y: number, hex: string) => {
    if (insideTorso(x, y, cx, topY, sh, neckW)) pb.set(x, y, hex);
  };

  if (style === 'hoodie') {
    // Hood collar ring
    pb.fillEllipse(cx, topY + 10, neckW + 9, 7, (px, py) => {
      if (!insideTorso(px, py, cx, topY, sh, neckW)) return null;
      return py > topY + 13 ? col.dark : col.mid;
    });
    // Crisp drawstrings + shadows
    pb.vLine(cx - 5, topY + 14, topY + 35, '#efe6d5');
    pb.vLine(cx - 4, topY + 14, topY + 35, '#d6ccb8');
    pb.vLine(cx + 4, topY + 14, topY + 35, '#efe6d5');
    pb.vLine(cx + 5, topY + 14, topY + 35, '#d6ccb8');
    pb.vLine(cx - 6, topY + 15, topY + 34, col.dark);
    pb.vLine(cx + 3, topY + 15, topY + 34, col.dark);
    // Metallic aglets
    pb.hLine(cx - 5, cx - 4, topY + 36, '#9e9588');
    pb.hLine(cx - 5, cx - 4, topY + 37, OUTLINE);
    pb.hLine(cx + 4, cx + 5, topY + 36, '#9e9588');
    pb.hLine(cx + 4, cx + 5, topY + 37, OUTLINE);
  } else if (style === 'blazer') {
    // Inner crisp ivory shirt V
    for (let y = topY + 4; y <= topY + 40; y++) {
      const half = Math.max(0, Math.round((neckW + 2) * (1 - (y - topY - 4) / 36)));
      for (let x = cx - half; x <= cx + half; x++) {
        clipSet(x, y, x > cx ? '#faf4e6' : '#e6dcc8');
      }
    }
    // Tailored tie for male blazers
    if (!isFemale) {
      for (let y = topY + 12; y <= topY + 39; y++) {
        const w = y < topY + 17 ? 2 : y > topY + 35 ? 1 : 2;
        for (let x = cx - w; x <= cx + w; x++) {
          clipSet(x, y, x >= cx + w - 1 ? inner.hi : x === cx - w ? inner.dark : inner.base);
        }
      }
    }
    // Structured notched lapels
    for (const side of [-1, 1]) {
      for (let y = topY + 5; y <= topY + 40; y++) {
        const t = (y - topY - 5) / 35;
        const innerX = Math.round(cx + side * (neckW + 2) * (1 - t));
        const lapelW = t < 0.45 ? 5 : t < 0.62 ? 3 : 2;
        for (let k = 1; k <= lapelW; k++) {
          clipSet(innerX + side * k, y, k === lapelW ? col.dark : k === 1 ? col.hi : col.base);
        }
      }
    }
    // Pocket square
    const px0 = cx + Math.round(sh * 0.34);
    for (let x = px0; x <= px0 + 6; x++) {
      clipSet(x, topY + 27, inner.hi);
      clipSet(x, topY + 28, inner.base);
      clipSet(x, topY + 29, col.dark);
    }
  } else if (style === 'kurta') {
    // Mandarin collar
    for (let y = topY + 3; y <= topY + 10; y++) {
      for (let x = cx - neckW - 2; x <= cx + neckW + 2; x++) {
        clipSet(x, y, y === topY + 10 ? col.dark : y <= topY + 5 ? col.hi : col.base);
      }
    }
    // Embroidered gold-trimmed placket
    for (let y = topY + 11; y <= topY + 44; y++) {
      clipSet(cx - 5, y, '#e5a93c');
      for (let x = cx - 4; x <= cx + 4; x++) clipSet(x, y, col.mid);
      clipSet(cx + 5, y, '#e5a93c');
    }
    for (let x = cx - 5; x <= cx + 5; x++) clipSet(x, topY + 44, '#e5a93c');
    for (let i = 0; i < 4; i++) {
      clipSet(cx, topY + 15 + i * 7, '#fcf6e8');
      clipSet(cx + 1, topY + 15 + i * 7, '#d9ceb8');
    }
  } else if (style === 'labcoat') {
    // Inner coloured shirt V
    for (let y = topY + 4; y <= topY + 38; y++) {
      const half = Math.max(0, Math.round((neckW + 2) * (1 - (y - topY - 4) / 34)));
      for (let x = cx - half; x <= cx + half; x++) {
        clipSet(x, y, x > cx ? inner.hi : inner.base);
      }
    }
    for (const side of [-1, 1]) {
      pb.line(cx + side * (neckW + 3), topY + 5, cx + side * 11, topY + 23, '#aba08e');
      pb.line(cx + side * 11, topY + 23, cx, topY + 38, '#aba08e');
    }
    // Breast pocket + pens
    for (let y = topY + 29; y <= topY + 39; y++) {
      for (let x = cx + 9; x <= cx + 18; x++) {
        const edge = x === cx + 9 || x === cx + 18 || y === topY + 29 || y === topY + 39;
        clipSet(x, y, edge ? '#aba08e' : '#e6dcc8');
      }
    }
    for (let y = topY + 24; y <= topY + 28; y++) {
      clipSet(cx + 12, y, '#2d8a8a');
      clipSet(cx + 15, y, '#c9403e');
    }
  } else if (style === 'oxford') {
    // Pointed shirt collar
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 8; k++) {
        const y0 = topY + 9 + Math.floor(k * 0.45);
        clipSet(cx + side * (k + 1), y0, col.hi);
        clipSet(cx + side * (k + 1), y0 + 1, col.hi);
        clipSet(cx + side * (k + 1), y0 + 2, col.base);
        clipSet(cx + side * (k + 1), y0 + 3, col.dark);
      }
    }
    // Center placket & buttons
    for (let y = topY + 12; y < BASE_H; y++) {
      clipSet(cx - 2, y, col.dark);
      clipSet(cx - 1, y, col.mid);
      clipSet(cx, y, col.mid);
      clipSet(cx + 1, y, col.hi);
    }
    for (let i = 0; i < 5; i++) {
      clipSet(cx, topY + 19 + i * 12, '#fcf6e8');
    }
  } else if (style === 'jacket') {
    // Inner tee strip + zipper teeth
    for (let y = topY + 6; y < BASE_H; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        clipSet(x, y, x > cx ? inner.hi : inner.base);
      }
      clipSet(cx - 8, y, (y & 1) === 0 ? '#d8d0c2' : '#7a7268');
      clipSet(cx - 9, y, col.dark);
      clipSet(cx + 8, y, (y & 1) === 0 ? '#d8d0c2' : '#7a7268');
      clipSet(cx + 9, y, col.dark);
    }
  } else if (style === 'tee') {
    // Ribbed crewneck
    for (let x = cx - neckW - 3; x <= cx + neckW + 3; x++) {
      const dx = x - cx;
      const y = topY + 9 + Math.round((1 - (dx * dx) / ((neckW + 3) * (neckW + 3))) * 3);
      clipSet(x, y, col.dark);
      clipSet(x, y + 1, col.mid);
    }
    // Minimalist chest print bars
    for (let x = cx - 9; x <= cx + 9; x++) {
      clipSet(x, topY + 27, col.hi);
      clipSet(x, topY + 28, col.hi);
    }
    for (let x = cx - 6; x <= cx + 6; x++) {
      clipSet(x, topY + 31, col.hi);
    }
  }
}

function drawLaptopBagStrapPx(
  pb: PixelBuffer,
  cx: number,
  topY: number,
  sh: number,
  neckW: number,
): void {
  for (let y = topY + 3; y < BASE_H; y++) {
    const t = (y - topY) / (BASE_H - topY);
    const sx = Math.round(cx - sh + 8 + t * (sh * 1.65));
    for (let w = -3; w <= 3; w++) {
      const px = sx + w;
      if (!insideTorso(px, y, cx, topY, sh, neckW)) continue;
      if (w === -3 || w === 3) pb.set(px, y, '#291a12');
      else if (w >= 1) pb.set(px, y, '#6e4c34');
      else pb.set(px, y, '#4f3524');
    }
  }
  // Brass pixel buckle
  const bx = cx - 5;
  const by = topY + 28;
  for (let y = by; y <= by + 5; y++) {
    for (let x = bx; x <= bx + 6; x++) {
      const edge = x === bx || x === bx + 6 || y === by || y === by + 5;
      pb.set(x, y, edge ? '#e5a93c' : '#6e4c34');
    }
  }
}

function drawNeckHeadphonesPx(
  pb: PixelBuffer,
  cx: number,
  y: number,
  neckW: number,
): void {
  for (let x = cx - neckW - 3; x <= cx + neckW + 3; x++) {
    const t = (x - cx) / (neckW + 3);
    const by = y + 5 + Math.round((1 - t * t) * 3);
    pb.set(x, by, '#2e2a2c');
    pb.set(x, by + 1, '#4a4548');
    pb.set(x, by + 2, OUTLINE);
  }
  for (const side of [-1, 1]) {
    const ex = cx + side * (neckW + 5);
    for (let dy = -3; dy <= 5; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && (dy === -3 || dy === 5)) continue;
        const edge = Math.abs(dx) === 3 || dy === -3 || dy === 5;
        const hi = dx === 1 && dy >= -1 && dy <= 2;
        pb.set(ex + dx, y + dy, edge ? OUTLINE : hi ? '#eb6b67' : '#c9403e');
      }
    }
  }
}

function drawGlassesPx(
  pb: PixelBuffer,
  cx: number,
  eyeY: number,
  eyeOffsetX: number,
  isRound: boolean,
): void {
  const frameCol = isRound ? '#452816' : '#241d1b';
  const lensGlint = '#e6f4ff';

  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffsetX;
    if (isRound) {
      pb.hLine(ex - 2, ex + 2, eyeY - 3, frameCol);
      pb.hLine(ex - 2, ex + 2, eyeY + 3, frameCol);
      pb.vLine(ex - 3, eyeY - 2, eyeY + 2, frameCol);
      pb.vLine(ex + 3, eyeY - 2, eyeY + 2, frameCol);
    } else {
      pb.hLine(ex - 3, ex + 3, eyeY - 3, frameCol);
      pb.hLine(ex - 3, ex + 3, eyeY + 3, frameCol);
      pb.vLine(ex - 3, eyeY - 2, eyeY + 2, frameCol);
      pb.vLine(ex + 3, eyeY - 2, eyeY + 2, frameCol);
    }
    pb.set(ex + 2, eyeY - 2, lensGlint);
  }
  // Bridge & temples
  pb.hLine(cx - 2, cx + 2, eyeY - 1, frameCol);
  pb.hLine(cx - eyeOffsetX - 7, cx - eyeOffsetX - 4, eyeY - 1, frameCol);
  pb.hLine(cx + eyeOffsetX + 4, cx + eyeOffsetX + 7, eyeY - 1, frameCol);
}

function drawRestingHandPx(
  pb: PixelBuffer,
  hx: number,
  hy: number,
  side: -1 | 1,
  skin: SkinRamp,
  outfit: ColorRamp,
): void {
  // Sleeve cuff just above wrist
  for (let x = hx - 4; x <= hx + 4; x++) {
    pb.set(x, hy - 2, outfit.dark);
    pb.set(x, hy - 1, outfit.hi);
  }
  // Natural relaxed hand & fingers resting at desk edge
  pb.fillEllipse(hx, hy + 4, 4, 5, (px, py, nx, ny) => {
    const light = 0.52 + nx * 0.28 - ny * 0.16;
    return shadeSkin(px, py, light, skin);
  });
  // Finger separation pixels
  pb.vLine(hx - side, hy + 5, hy + 8, skin.dark);
  pb.vLine(hx + side, hy + 5, hy + 8, skin.dark);
}

function drawGestureHandPx(
  pb: PixelBuffer,
  hx: number,
  hy: number,
  skin: SkinRamp,
  outfit: ColorRamp,
): void {
  // Raised forearm sleeve with fabric fold
  for (let y = hy + 9; y < BASE_H; y++) {
    const shift = Math.floor((y - (hy + 9)) * 0.16);
    for (let x = hx - 5 + shift; x <= hx + 6 + shift; x++) {
      const edge = x === hx - 5 + shift || x === hx + 6 + shift;
      const col = edge
        ? OUTLINE
        : x > hx + 2 + shift
          ? outfit.hi
          : x < hx - 2 + shift
            ? outfit.mid
            : outfit.base;
      pb.set(x, y, col);
    }
  }
  // Wrist cuff
  pb.hLine(hx - 4, hx + 5, hy + 8, outfit.dark);
  // Expressive open palm
  pb.fillEllipse(hx, hy + 3, 5, 5, (px, py, nx, ny) => {
    const light = 0.56 + nx * 0.30 - ny * 0.18;
    return shadeSkin(px, py, light, skin);
  });
  // Articulated fingers extending upward
  for (let f = -3; f <= 3; f += 2) {
    const fh = f === -3 ? 4 : f === 3 ? 5 : 6;
    for (let dy = 0; dy < fh; dy++) {
      pb.set(hx + f, hy - 1 - dy, f >= 1 ? skin.light : skin.base);
      pb.set(hx + f + 1, hy - 1 - dy, dy === fh - 1 ? skin.mid : skin.dark);
    }
  }
  // Thumb on left side of palm
  pb.fillEllipse(hx - 6, hy + 2, 2, 3, (px, py, nx) =>
    shadeSkin(px, py, 0.5 + nx * 0.25, skin),
  );
  // Crisp interior hand outline
  pb.vLine(hx - 8, hy + 1, hy + 4, OUTLINE);
  pb.vLine(hx + 6, hy - 1, hy + 7, OUTLINE);
}

const portraitDataUrlCache = new Map<string, string>();

/**
 * Returns a cached crisp 96x144 pixel-art PNG data URL of the founder's idle
 * portrait for display inside Founder Profile cards (with image-rendering: pixelated).
 */
export function getFounderPortraitDataUrl(
  dealId: string,
  countryCode: string,
  founder: FounderProfile,
  founderIdx: number,
): string {
  const app = buildFounderAppearance(dealId, countryCode, founder, founderIdx);
  const cached = portraitDataUrlCache.get(app.id);
  if (cached) return cached;
  const canvas = renderFounderCanvas(app, 'idle');
  const url = canvas.toDataURL('image/png');
  portraitDataUrlCache.set(app.id, url);
  return url;
}
