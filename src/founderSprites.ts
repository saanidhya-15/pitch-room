import {
  AccessoryStyle,
  FounderAppearance,
  FounderProfile,
  OutfitStyle,
} from './types';

export type FounderAnimFrame = 'idle' | 'blink' | 'nod' | 'gesture';

interface ColorRamp {
  hi: string;
  base: string;
  mid: string;
  dark: string;
}

const OUTLINE = '#231917';

const SKIN_RAMPS: ColorRamp[] = [
  // 0: Fair warm
  { hi: '#ffe3cc', base: '#f5c7a3', mid: '#dba37d', dark: '#b37a58' },
  // 1: Light olive
  { hi: '#f6d5b2', base: '#e5b88a', mid: '#c99567', dark: '#9e6c45' },
  // 2: Warm wheatish (South Asian / Mediterranean)
  { hi: '#eab98c', base: '#d69d6c', mid: '#b87d4e', dark: '#8c5933' },
  // 3: Warm brown
  { hi: '#d69d72', base: '#be8055', mid: '#9c623b', dark: '#734224' },
  // 4: Rich brown
  { hi: '#b57b52', base: '#965e39', mid: '#754424', dark: '#522c15' },
  // 5: Deep brown
  { hi: '#8c5a3c', base: '#6e4228', mid: '#522e19', dark: '#381d0f' },
];

const HAIR_RAMPS: ColorRamp[] = [
  // 0: Jet black
  { hi: '#453c3d', base: '#2a2324', mid: '#1d1718', dark: '#120e0f' },
  // 1: Dark brown
  { hi: '#664836', base: '#4a3123', mid: '#362217', dark: '#24150d' },
  // 2: Warm chestnut
  { hi: '#8c5736', base: '#6e3f23', mid: '#522d17', dark: '#381d0d' },
  // 3: Golden brown / dark blonde
  { hi: '#c99c5d', base: '#a87b3e', mid: '#855c28', dark: '#5e3f18' },
  // 4: Auburn
  { hi: '#a84b31', base: '#853520', mid: '#632414', dark: '#45170b' },
  // 5: Salt and pepper
  { hi: '#a6a19c', base: '#6b6561', mid: '#474240', dark: '#2b2726' },
  // 6: Silver / grey
  { hi: '#e3dfd8', base: '#bfb9b0', mid: '#969087', dark: '#6b655e' },
];

const OUTFIT_RAMPS: ColorRamp[] = [
  // 0: Deep Teal (classic startup hoodie)
  { hi: '#468c8c', base: '#2f6b6b', mid: '#214f4f', dark: '#153636' },
  // 1: Charcoal Slate
  { hi: '#626873', base: '#464b54', mid: '#32363d', dark: '#202329' },
  // 2: Navy Blue
  { hi: '#44638c', base: '#2c4669', mid: '#1e324d', dark: '#122033' },
  // 3: Burgundy / Maroon
  { hi: '#9e4752', base: '#7a2e38', mid: '#591e26', dark: '#3b1117' },
  // 4: Olive Green
  { hi: '#738c56', base: '#556b3d', mid: '#3d4f2a', dark: '#27331a' },
  // 5: Warm Mustard / Saffron (great for kurta / tees)
  { hi: '#e8b34d', base: '#cc912b', mid: '#a36e1a', dark: '#734b0e' },
  // 6: Terracotta / Coral
  { hi: '#d67456', base: '#b55538', mid: '#8c3c24', dark: '#612615' },
  // 7: Crisp Ivory / Cream (lab coat / kurta / oxford)
  { hi: '#ffffff', base: '#f0eadc', mid: '#d4cbb8', dark: '#a89f8c' },
  // 8: Indigo / Royal Blue
  { hi: '#5a6cb8', base: '#3d4d94', mid: '#2a366e', dark: '#1a234a' },
  // 9: Plum / Aubergine
  { hi: '#82527d', base: '#61385c', mid: '#452541', dark: '#2c1529' },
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

  // Region-appropriate diverse skin tone distribution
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

  // Hair color based on region & age
  let hairColorIndex: number;
  if (ageGroup === 'senior') {
    hairColorIndex = [5, 5, 6, 1][pick(3, 4)];
  } else if (countryCode === 'IN' || countryCode === 'CN' || countryCode === 'NG' || countryCode === 'SG' || countryCode === 'ID') {
    hairColorIndex = [0, 0, 0, 1][pick(3, 4)];
  } else {
    hairColorIndex = pick(3, 5);
  }

  // Hair style (0..5 male, 6..11 female)
  const hairStyle =
    founder.gender === 'female' ? 6 + pick(6, 6) : pick(6, 6);

  // Outfit selection respecting styleHint or role/country
  let outfit: OutfitStyle;
  if (founder.styleHint) {
    outfit = founder.styleHint;
  } else if (countryCode === 'IN' && pick(10, 5) === 0) {
    outfit = 'kurta';
  } else if (/CTO|Eng|Tech|Architect/i.test(founder.role)) {
    outfit = (['hoodie', 'tee', 'jacket', 'turtleneck'] as OutfitStyle[])[pick(10, 4)];
  } else if (/MD|Dr|Bio|Sci|Med/i.test(founder.education) || /Bio|Health/i.test(founder.sectorsWorked)) {
    outfit = 'labcoat';
  } else if (ageGroup === 'senior') {
    outfit = (['blazer', 'oxford', 'turtleneck', 'kurta'] as OutfitStyle[])[pick(10, 4)];
  } else {
    outfit = OUTFIT_POOL[pick(10, OUTFIT_POOL.length)];
  }

  let outfitColorIndex = (pick(14, OUTFIT_RAMPS.length) + founderIdx * 3) % OUTFIT_RAMPS.length;
  if (outfit === 'labcoat') {
    outfitColorIndex = 7; // Crisp white lab coat
  } else if (outfit === 'kurta') {
    outfitColorIndex = [5, 7, 8, 3, 0, 6][(pick(14, 6) + founderIdx * 2) % 6];
  } else if (outfit === 'blazer') {
    outfitColorIndex = [1, 2, 3, 4, 9][(pick(14, 5) + founderIdx * 2) % 5];
  }

  const accessory =
    ACCESSORY_POOL[(pick(18, ACCESSORY_POOL.length) + founderIdx * 3) % ACCESSORY_POOL.length];

  let facialHair: 'none' | 'stubble' | 'beard' | 'mustache' = 'none';
  if (founder.gender === 'male') {
    const fhRoll = pick(22, 6);
    if (fhRoll === 1) facialHair = 'stubble';
    else if (fhRoll === 2) facialHair = 'beard';
    else if (fhRoll === 3 && (countryCode === 'IN' || ageGroup !== 'young')) facialHair = 'mustache';
  }

  return {
    id: `founder_${seed.toString(36)}`,
    gender: founder.gender,
    ageGroup,
    skinIndex,
    hairStyle,
    hairColorIndex,
    outfit,
    outfitColorIndex,
    accessory,
    facialHair,
  };
}

// Pixel grid dimensions: 48x64 scaled 4x -> 192x256
const GRID_W = 48;
const GRID_H = 64;
const PIXEL_SCALE = 4;

/**
 * Renders one crisp 16-bit pixel-art founder frame onto an offscreen canvas.
 */
export function renderFounderCanvas(
  app: FounderAppearance,
  frame: FounderAnimFrame = 'idle',
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = GRID_W * PIXEL_SCALE;
  canvas.height = GRID_H * PIXEL_SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(x) * PIXEL_SCALE,
      Math.round(y) * PIXEL_SCALE,
      Math.round(w) * PIXEL_SCALE,
      Math.round(h) * PIXEL_SCALE,
    );
  };

  const skin = SKIN_RAMPS[app.skinIndex % SKIN_RAMPS.length];
  const hair = HAIR_RAMPS[app.hairColorIndex % HAIR_RAMPS.length];
  const outfitCol = OUTFIT_RAMPS[app.outfitColorIndex % OUTFIT_RAMPS.length];
  const innerCol = OUTFIT_RAMPS[(app.outfitColorIndex + 3) % OUTFIT_RAMPS.length];

  const nodDy = frame === 'nod' ? 1 : 0;
  const isBlink = frame === 'blink';
  const isGesture = frame === 'gesture';

  const isFemale = app.gender === 'female';
  const shoulderHalf = isFemale ? 12 : 14;
  const torsoLeft = 24 - shoulderHalf;
  const torsoW = shoulderHalf * 2;

  // =========================================================================
  // 1. BACK HAIR LAYER (for long female hairstyles behind shoulders/neck)
  // =========================================================================
  if (isFemale && (app.hairStyle === 6 || app.hairStyle === 7 || app.hairStyle === 10)) {
    const backLen = app.hairStyle === 6 ? 34 : app.hairStyle === 7 ? 29 : 36;
    px(13, 12 + nodDy, 22, backLen - 10, OUTLINE);
    px(14, 13 + nodDy, 20, backLen - 12, hair.dark);
    px(15, 14 + nodDy, 18, backLen - 14, hair.mid);
  }
  if (isFemale && app.hairStyle === 8) {
    // High bun behind top of head
    px(19, 3 + nodDy, 10, 6, OUTLINE);
    px(20, 4 + nodDy, 8, 5, hair.base);
    px(21, 4 + nodDy, 5, 2, hair.hi);
  }

  // =========================================================================
  // 2. TORSO & OUTFIT LAYER (y: 33..64)
  // =========================================================================
  // Outer silhouette
  px(torsoLeft - 1, 36, torsoW + 2, 28, OUTLINE);
  px(torsoLeft + 1, 34, torsoW - 2, 30, OUTLINE);
  px(torsoLeft + 3, 33, torsoW - 6, 31, OUTLINE);

  // Base torso fill
  px(torsoLeft, 36, torsoW, 28, outfitCol.base);
  px(torsoLeft + 2, 34, torsoW - 4, 30, outfitCol.base);

  // Subtle side shading
  px(torsoLeft, 37, 3, 27, outfitCol.mid);
  px(torsoLeft + torsoW - 3, 37, 3, 27, outfitCol.mid);
  px(torsoLeft, 48, 2, 16, outfitCol.dark);
  px(torsoLeft + torsoW - 2, 48, 2, 16, outfitCol.dark);
  // Top shoulder highlight
  px(torsoLeft + 3, 35, torsoW - 6, 2, outfitCol.hi);

  // Arms outline separation lines
  px(torsoLeft + 4, 44, 1, 20, outfitCol.dark);
  px(torsoLeft + torsoW - 5, 44, 1, 20, outfitCol.dark);

  // Outfit-specific details
  if (app.outfit === 'hoodie') {
    // Hood collar around neck
    px(16, 33, 16, 5, OUTLINE);
    px(17, 34, 14, 4, outfitCol.mid);
    px(18, 35, 12, 2, outfitCol.hi);
    // Drawstrings
    px(21, 38, 1, 10, '#e8e0d0');
    px(26, 38, 1, 10, '#e8e0d0');
    px(21, 47, 1, 2, '#9c9284');
    px(26, 47, 1, 2, '#9c9284');
    // Kangaroo pocket
    px(17, 54, 14, 1, outfitCol.dark);
    px(16, 55, 1, 9, outfitCol.dark);
    px(31, 55, 1, 9, outfitCol.dark);
    px(17, 55, 14, 9, outfitCol.mid);
  } else if (app.outfit === 'blazer') {
    // Inner crisp shirt V
    px(20, 34, 8, 15, '#f5f0e6');
    px(21, 35, 6, 13, '#ffffff');
    // Optional tie / collared lapel
    if (!isFemale) {
      px(23, 37, 2, 11, innerCol.base);
      px(23, 37, 2, 2, innerCol.dark);
    }
    // Blazer lapels
    px(18, 34, 2, 12, outfitCol.hi);
    px(28, 34, 2, 12, outfitCol.hi);
    px(19, 44, 2, 6, outfitCol.hi);
    px(27, 44, 2, 6, outfitCol.hi);
    // Center seam + buttons
    px(23, 49, 1, 15, outfitCol.dark);
    px(24, 52, 2, 2, '#d4b26a');
    px(24, 58, 2, 2, '#d4b26a');
    // Pocket square
    px(28, 46, 3, 1, innerCol.hi);
  } else if (app.outfit === 'kurta') {
    // Mandarin collar
    px(19, 32, 10, 4, OUTLINE);
    px(20, 33, 8, 3, outfitCol.hi);
    // Placket with embroidery buttons
    px(22, 36, 4, 15, outfitCol.mid);
    px(23, 36, 2, 14, outfitCol.hi);
    px(23, 38, 2, 1, '#f6eedb');
    px(23, 41, 2, 1, '#f6eedb');
    px(23, 44, 2, 1, '#f6eedb');
    px(23, 47, 2, 1, '#f6eedb');
    // Subtle gold trim
    px(21, 36, 1, 14, '#e5a93c');
    px(26, 36, 1, 14, '#e5a93c');
  } else if (app.outfit === 'labcoat') {
    // Colored inner shirt
    px(19, 34, 10, 16, innerCol.base);
    px(20, 35, 8, 14, innerCol.hi);
    // White lab coat lapels
    px(17, 34, 2, 16, '#d4cbb8');
    px(29, 34, 2, 16, '#d4cbb8');
    // Breast pocket + pens
    px(27, 45, 5, 5, '#d4cbb8');
    px(28, 46, 3, 3, '#f0eadc');
    px(28, 43, 1, 3, '#2d8a8a');
    px(30, 44, 1, 2, '#c9403e');
    // Center coat split
    px(23, 50, 2, 14, '#c4baa8');
  } else if (app.outfit === 'tee') {
    // Crewneck rib
    px(19, 34, 10, 3, outfitCol.dark);
    px(20, 35, 8, 2, outfitCol.mid);
    // Minimal startup graphic stripe on chest
    px(19, 44, 10, 2, outfitCol.hi);
    px(21, 47, 6, 1, '#f6eedb');
  } else if (app.outfit === 'oxford') {
    // Pointed collar
    px(19, 33, 4, 4, outfitCol.hi);
    px(25, 33, 4, 4, outfitCol.hi);
    px(23, 36, 2, 28, outfitCol.mid);
    px(23, 40, 2, 1, '#fffaf0');
    px(23, 46, 2, 1, '#fffaf0');
    px(23, 52, 2, 1, '#fffaf0');
    px(23, 58, 2, 1, '#fffaf0');
  } else if (app.outfit === 'turtleneck') {
    // High rolled neck
    px(19, 30, 10, 6, OUTLINE);
    px(20, 31, 8, 5, outfitCol.base);
    px(20, 32, 8, 1, outfitCol.hi);
    px(20, 34, 8, 1, outfitCol.mid);
  } else if (app.outfit === 'jacket') {
    // Inner tee
    px(20, 35, 8, 29, innerCol.base);
    px(21, 36, 6, 28, innerCol.hi);
    // Jacket zipper trim
    px(19, 35, 1, 29, '#c8c2b8');
    px(28, 35, 1, 29, '#c8c2b8');
    // Collar
    px(17, 33, 3, 4, outfitCol.dark);
    px(28, 33, 3, 4, outfitCol.dark);
  }

  // =========================================================================
  // 3. NECK LAYER
  // =========================================================================
  if (app.outfit !== 'turtleneck') {
    px(20, 29 + nodDy, 8, 6, OUTLINE);
    px(21, 29 + nodDy, 6, 6, skin.base);
    px(21, 29 + nodDy, 6, 2, skin.mid); // chin shadow
  }

  // =========================================================================
  // 4. HEAD & FACE LAYER (y: 10..30 + nodDy)
  // =========================================================================
  // Ears
  px(14, 19 + nodDy, 3, 5, OUTLINE);
  px(15, 20 + nodDy, 2, 3, skin.mid);
  px(31, 19 + nodDy, 3, 5, OUTLINE);
  px(31, 20 + nodDy, 2, 3, skin.mid);

  // Head outline
  px(16, 11 + nodDy, 16, 19, OUTLINE);
  px(15, 13 + nodDy, 18, 15, OUTLINE);
  px(18, 29 + nodDy, 12, 2, OUTLINE);

  // Head skin fill
  px(17, 12 + nodDy, 14, 17, skin.base);
  px(16, 14 + nodDy, 16, 13, skin.base);
  px(19, 28 + nodDy, 10, 2, skin.base);

  // Face shading & highlights
  px(18, 13 + nodDy, 12, 3, skin.hi); // forehead highlight
  px(16, 23 + nodDy, 2, 4, skin.mid); // left jaw shadow
  px(30, 23 + nodDy, 2, 4, skin.mid); // right jaw shadow
  px(19, 29 + nodDy, 10, 1, skin.mid); // chin shadow

  // Subtle rosy cheeks
  px(17, 22 + nodDy, 2, 2, skin.mid);
  px(29, 22 + nodDy, 2, 2, skin.mid);

  // Age details for senior founders (subtle forehead / laugh lines)
  if (app.ageGroup === 'senior') {
    px(20, 15 + nodDy, 8, 1, skin.mid);
    px(18, 23 + nodDy, 1, 2, skin.dark);
    px(29, 23 + nodDy, 1, 2, skin.dark);
  }

  // Eyebrows
  px(18, 17 + nodDy, 4, 1, hair.dark);
  px(26, 17 + nodDy, 4, 1, hair.dark);

  // Eyes (open vs blink)
  if (isBlink) {
    px(18, 20 + nodDy, 4, 1, OUTLINE);
    px(26, 20 + nodDy, 4, 1, OUTLINE);
  } else {
    // Eye whites + dark pupils + tiny catchlight
    px(18, 19 + nodDy, 4, 2, '#ffffff');
    px(19, 19 + nodDy, 2, 2, '#1c1412');
    px(19, 19 + nodDy, 1, 1, '#ffffff');

    px(26, 19 + nodDy, 4, 2, '#ffffff');
    px(27, 19 + nodDy, 2, 2, '#1c1412');
    px(27, 19 + nodDy, 1, 1, '#ffffff');
  }

  // Nose
  px(23, 21 + nodDy, 2, 2, skin.mid);
  px(23, 23 + nodDy, 2, 1, skin.dark);

  // Facial Hair (male)
  if (app.facialHair === 'stubble') {
    px(17, 25 + nodDy, 14, 4, skin.dark);
    px(19, 28 + nodDy, 10, 2, skin.dark);
  } else if (app.facialHair === 'beard') {
    px(16, 24 + nodDy, 16, 5, hair.base);
    px(18, 28 + nodDy, 12, 3, hair.base);
    px(17, 25 + nodDy, 14, 3, hair.mid);
    px(20, 29 + nodDy, 8, 1, hair.dark);
  } else if (app.facialHair === 'mustache') {
    px(20, 24 + nodDy, 8, 2, hair.base);
    px(21, 24 + nodDy, 6, 1, hair.dark);
  }

  // Mouth (smile / talking open slightly on gesture)
  if (isGesture) {
    px(21, 25 + nodDy, 6, 2, '#7d3430');
    px(22, 25 + nodDy, 4, 1, '#fff6e8');
  } else if (frame === 'nod') {
    px(20, 25 + nodDy, 8, 1, '#6e342e');
    px(21, 26 + nodDy, 6, 1, '#8c453e');
  } else {
    px(21, 25 + nodDy, 6, 1, '#6e342e');
    px(22, 26 + nodDy, 4, 1, skin.mid);
  }

  // =========================================================================
  // 5. FRONT HAIR LAYER
  // =========================================================================
  drawHairFront(px, app.hairStyle, hair, nodDy);

  // =========================================================================
  // 6. ACCESSORIES LAYER (Glasses, Headphones, Laptop Bag Strap)
  // =========================================================================
  const hasRectGlasses =
    app.accessory === 'glasses_rect' ||
    app.accessory === 'glasses_headphones' ||
    app.accessory === 'glasses_bag';
  const hasRoundGlasses = app.accessory === 'glasses_round';
  const hasHeadphones =
    app.accessory === 'headphones' || app.accessory === 'glasses_headphones';
  const hasBag =
    app.accessory === 'laptop_bag' || app.accessory === 'glasses_bag';

  if (hasRectGlasses) {
    // Dark rectangular frames
    px(17, 18 + nodDy, 6, 1, '#261e1d');
    px(17, 21 + nodDy, 6, 1, '#261e1d');
    px(17, 18 + nodDy, 1, 4, '#261e1d');
    px(22, 18 + nodDy, 1, 4, '#261e1d');

    px(25, 18 + nodDy, 6, 1, '#261e1d');
    px(25, 21 + nodDy, 6, 1, '#261e1d');
    px(25, 18 + nodDy, 1, 4, '#261e1d');
    px(30, 18 + nodDy, 1, 4, '#261e1d');

    px(23, 19 + nodDy, 2, 1, '#261e1d'); // bridge
    px(15, 19 + nodDy, 2, 1, '#261e1d'); // temples
    px(31, 19 + nodDy, 2, 1, '#261e1d');
  } else if (hasRoundGlasses) {
    // Warm tortoiseshell / gold round frames
    const frameCol = '#6e4726';
    px(18, 18 + nodDy, 4, 1, frameCol);
    px(18, 22 + nodDy, 4, 1, frameCol);
    px(17, 19 + nodDy, 1, 3, frameCol);
    px(22, 19 + nodDy, 1, 3, frameCol);

    px(26, 18 + nodDy, 4, 1, frameCol);
    px(26, 22 + nodDy, 4, 1, frameCol);
    px(25, 19 + nodDy, 1, 3, frameCol);
    px(30, 19 + nodDy, 1, 3, frameCol);

    px(23, 19 + nodDy, 2, 1, frameCol);
  }

  if (hasHeadphones) {
    // Over-ear headphones resting around neck
    px(16, 33, 4, 6, OUTLINE);
    px(17, 34, 2, 4, '#d9534f');
    px(17, 34, 1, 2, '#ff8785');
    px(28, 33, 4, 6, OUTLINE);
    px(29, 34, 2, 4, '#d9534f');
    px(29, 34, 1, 2, '#ff8785');
    px(19, 37, 10, 2, '#2c292b');
  }

  if (hasBag) {
    // Diagonal messenger / laptop bag strap across chest
    for (let i = 0; i < 18; i++) {
      const sx = torsoLeft + 4 + Math.floor(i * 1.15);
      const sy = 36 + Math.floor(i * 1.5);
      if (sy < 63 && sx < torsoLeft + torsoW - 2) {
        px(sx, sy, 3, 2, '#3d2b1f');
        px(sx + 1, sy, 1, 2, '#614634');
      }
    }
    // Brass buckle
    px(torsoLeft + 11, 46, 3, 3, '#e5a93c');
  }

  // =========================================================================
  // 7. GESTURE HAND / NOTEPAD LAYER (Frame 'gesture')
  // =========================================================================
  if (isGesture) {
    // Raised gesturing hand near right chest
    px(28, 47, 7, 8, OUTLINE);
    px(29, 48, 5, 6, skin.base);
    px(29, 48, 2, 3, skin.hi);
    px(30, 52, 4, 2, skin.mid);
    // Sleeve cuff
    px(29, 54, 7, 10, OUTLINE);
    px(30, 55, 5, 9, outfitCol.base);
    px(30, 55, 5, 2, outfitCol.hi);
  } else {
    // Subtle resting hands / notebook hint at bottom
    px(15, 57, 5, 7, outfitCol.mid);
    px(28, 57, 5, 7, outfitCol.mid);
  }

  return canvas;
}

function drawHairFront(
  px: (x: number, y: number, w: number, h: number, color: string) => void,
  style: number,
  hair: ColorRamp,
  dy: number,
): void {
  switch (style) {
    case 0: // Classic side-parted male
      px(15, 8 + dy, 18, 6, OUTLINE);
      px(16, 9 + dy, 16, 5, hair.base);
      px(17, 10 + dy, 11, 2, hair.hi);
      px(15, 13 + dy, 2, 6, hair.dark);
      px(31, 13 + dy, 2, 6, hair.dark);
      px(26, 12 + dy, 5, 2, hair.mid);
      break;
    case 1: // Messy startup waves
      px(14, 7 + dy, 20, 7, OUTLINE);
      px(15, 8 + dy, 18, 6, hair.base);
      px(17, 9 + dy, 5, 2, hair.hi);
      px(24, 9 + dy, 6, 2, hair.hi);
      px(16, 13 + dy, 4, 2, hair.base);
      px(22, 13 + dy, 5, 2, hair.mid);
      px(15, 14 + dy, 2, 5, hair.dark);
      px(31, 14 + dy, 2, 5, hair.dark);
      break;
    case 2: // Clean buzz / fade
      px(16, 9 + dy, 16, 5, OUTLINE);
      px(17, 10 + dy, 14, 3, hair.base);
      px(18, 10 + dy, 10, 1, hair.hi);
      px(16, 13 + dy, 1, 4, hair.mid);
      px(31, 13 + dy, 1, 4, hair.mid);
      break;
    case 3: // Curly / Afro top
      px(13, 6 + dy, 22, 9, OUTLINE);
      px(14, 7 + dy, 20, 7, hair.base);
      px(16, 8 + dy, 4, 2, hair.hi);
      px(22, 7 + dy, 5, 2, hair.hi);
      px(28, 9 + dy, 4, 2, hair.hi);
      px(14, 13 + dy, 3, 5, hair.dark);
      px(31, 13 + dy, 3, 5, hair.dark);
      break;
    case 4: // Swept back executive
      px(15, 8 + dy, 18, 5, OUTLINE);
      px(16, 9 + dy, 16, 4, hair.base);
      px(18, 9 + dy, 12, 2, hair.hi);
      px(15, 13 + dy, 2, 6, hair.mid);
      px(31, 13 + dy, 2, 6, hair.mid);
      break;
    case 5: // Receding / distinguished side hair
      px(17, 10 + dy, 14, 2, hair.mid);
      px(15, 13 + dy, 2, 7, hair.base);
      px(31, 13 + dy, 2, 7, hair.base);
      px(16, 12 + dy, 3, 2, hair.base);
      px(29, 12 + dy, 3, 2, hair.base);
      break;
    case 6: // Long wavy (female)
      px(14, 8 + dy, 20, 6, OUTLINE);
      px(15, 9 + dy, 18, 5, hair.base);
      px(17, 10 + dy, 12, 2, hair.hi);
      px(14, 13 + dy, 3, 18, hair.base);
      px(31, 13 + dy, 3, 18, hair.base);
      px(14, 14 + dy, 1, 16, hair.dark);
      px(33, 14 + dy, 1, 16, hair.dark);
      break;
    case 7: // Sleek shoulder bob (female)
      px(14, 8 + dy, 20, 6, OUTLINE);
      px(15, 9 + dy, 18, 5, hair.base);
      px(16, 10 + dy, 14, 2, hair.hi);
      px(14, 13 + dy, 3, 14, hair.base);
      px(31, 13 + dy, 3, 14, hair.base);
      px(16, 13 + dy, 5, 2, hair.mid);
      break;
    case 8: // Tied back high bun (female)
      px(15, 9 + dy, 18, 5, OUTLINE);
      px(16, 10 + dy, 16, 4, hair.base);
      px(18, 10 + dy, 12, 2, hair.hi);
      px(15, 13 + dy, 2, 6, hair.mid);
      px(31, 13 + dy, 2, 6, hair.mid);
      break;
    case 9: // Short pixie / textured crop (female)
      px(15, 8 + dy, 18, 6, OUTLINE);
      px(16, 9 + dy, 16, 5, hair.base);
      px(17, 10 + dy, 9, 2, hair.hi);
      px(16, 13 + dy, 6, 2, hair.mid);
      px(15, 13 + dy, 2, 6, hair.dark);
      px(31, 13 + dy, 2, 5, hair.dark);
      break;
    case 10: // Center-parted long straight (female)
      px(14, 8 + dy, 20, 6, OUTLINE);
      px(15, 9 + dy, 18, 5, hair.base);
      px(23, 9 + dy, 2, 4, hair.dark); // center part
      px(17, 10 + dy, 5, 2, hair.hi);
      px(26, 10 + dy, 5, 2, hair.hi);
      px(14, 13 + dy, 3, 19, hair.base);
      px(31, 13 + dy, 3, 19, hair.base);
      break;
    default: // Curly bob (female)
      px(13, 7 + dy, 22, 8, OUTLINE);
      px(14, 8 + dy, 20, 6, hair.base);
      px(16, 9 + dy, 5, 2, hair.hi);
      px(25, 9 + dy, 6, 2, hair.hi);
      px(13, 13 + dy, 4, 14, hair.base);
      px(31, 13 + dy, 4, 14, hair.base);
      px(13, 15 + dy, 2, 10, hair.mid);
      px(33, 15 + dy, 2, 10, hair.mid);
      break;
  }
}

const portraitDataUrlCache = new Map<string, string>();

/**
 * Returns a cached crisp PNG data URL of the founder's idle portrait
 * for display inside Founder Profile cards.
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
