import { DifficultyTier, LayoutBlueprint, StagePlanId, TileSlot } from './types.ts';

export const MAX_BOARD_COLS = 8;
export const MAX_BOARD_ROWS = 14;

/**
 * Computes horizontal and vertical span in full tile units (1 tile = 2 coordinate units).
 */
export function getLayoutDimensions(slots: TileSlot[]): {
  cols: number;
  rows: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  if (slots.length === 0) {
    return { cols: 0, rows: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const s of slots) {
    if (s.x < minX) minX = s.x;
    if (s.x + 2 > maxX) maxX = s.x + 2;
    if (s.y < minY) minY = s.y;
    if (s.y + 2 > maxY) maxY = s.y + 2;
  }
  return {
    cols: (maxX - minX) / 2,
    rows: (maxY - minY) / 2,
    minX,
    maxX,
    minY,
    maxY,
  };
}

/**
 * Validates that no two slots overlap on the same z-layer and total count is even.
 */
export function validateLayoutSlots(slots: TileSlot[]): {
  valid: boolean;
  reason?: string;
} {
  if (slots.length === 0 || slots.length % 2 !== 0) {
    return { valid: false, reason: 'Slot count must be positive and even.' };
  }

  for (let i = 0; i < slots.length; i++) {
    const a = slots[i];
    if (!Number.isFinite(a.x) || !Number.isFinite(a.y) || !Number.isInteger(a.z) || a.z < 0) {
      return { valid: false, reason: 'Invalid coordinate values.' };
    }
    for (let j = i + 1; j < slots.length; j++) {
      const b = slots[j];
      if (a.z === b.z && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2) {
        return {
          valid: false,
          reason: `Same-layer overlap at z=${a.z} between (${a.x},${a.y}) and (${b.x},${b.y}).`,
        };
      }
    }
  }
  return { valid: true };
}

/**
 * Validates that a layout forms a 3-floor pyramid (max 3 floors: z = 0, 1, 2)
 * where every tile on floor z >= 1 sits on top of at least 2 tiles on floor z - 1.
 */
export function validatePyramidLayout(slots: TileSlot[]): {
  valid: boolean;
  layerCount: number;
  reason?: string;
} {
  if (slots.length === 0) {
    return { valid: false, layerCount: 0, reason: 'Empty layout.' };
  }
  let maxZ = 0;
  for (const s of slots) {
    if (s.z > maxZ) maxZ = s.z;
  }
  const layerCount = maxZ + 1;
  if (layerCount < 3 || layerCount > 3) {
    return {
      valid: false,
      layerCount,
      reason: `Expected strictly 3 floors (z=0..2), found ${layerCount}.`,
    };
  }
  for (let i = 0; i < slots.length; i++) {
    const t = slots[i];
    if (t.z === 0) continue;
    let supportingBelow = 0;
    for (let j = 0; j < slots.length; j++) {
      const below = slots[j];
      if (
        below.z === t.z - 1 &&
        Math.abs(below.x - t.x) < 2 &&
        Math.abs(below.y - t.y) < 2
      ) {
        supportingBelow++;
      }
    }
    if (supportingBelow < 2) {
      return {
        valid: false,
        layerCount,
        reason: `Tile at (${t.x},${t.y},z=${t.z}) rests on ${supportingBelow} tile(s) below instead of >= 2.`,
      };
    }
  }
  return { valid: true, layerCount };
}

/**
 * Builds a horizontal stepped pyramid row starting at (xStart, y, baseZ)
 * where each tile on floor z+1 sits centered on top of two tiles at floor z.
 */
function bridgeRow(
  xStart: number,
  y: number,
  baseCols: number,
  floors = 3,
  baseZ = 0
): TileSlot[] {
  const cappedFloors = Math.min(3 - baseZ, Math.max(1, floors));
  const out: TileSlot[] = [];
  for (let f = 0; f < cappedFloors; f++) {
    const count = baseCols - f;
    if (count <= 0) break;
    const x0 = xStart + f;
    for (let c = 0; c < count; c++) {
      out.push({ x: x0 + c * 2, y, z: baseZ + f });
    }
  }
  return out;
}

/**
 * Builds a vertical stepped pyramid column starting at (x, yStart, baseZ)
 * where each tile on floor z+1 sits centered on top of two vertical tiles at floor z.
 */
function bridgeCol(
  x: number,
  yStart: number,
  baseRows: number,
  floors = 3,
  baseZ = 0
): TileSlot[] {
  const cappedFloors = Math.min(3 - baseZ, Math.max(1, floors));
  const out: TileSlot[] = [];
  for (let f = 0; f < cappedFloors; f++) {
    const count = baseRows - f;
    if (count <= 0) break;
    const y0 = yStart + f;
    for (let r = 0; r < count; r++) {
      out.push({ x, y: y0 + r * 2, z: baseZ + f });
    }
  }
  return out;
}

// 1. Heart & Crown Pyramid (42 tiles, 3 floors — arched crown above twin-lobed heart pyramid)
const courtyardSlots: TileSlot[] = [
  ...bridgeRow(2, 2, 5, 3), // 12
  ...bridgeRow(1, 6, 3, 3), // 6 (left heart lobe)
  ...bridgeRow(7, 6, 3, 3), // 6 (right heart lobe)
  ...bridgeRow(2, 8, 5, 3), // 12 (heart waist)
  ...bridgeRow(4, 10, 3, 3), // 6 (heart tip)
]; // 42 tiles, z=0..2

// 2. Twin Pillar Pyramids (48 tiles, 3 floors — dual vertical pillars bridged by arched shrine)
const bambooArchwaySlots: TileSlot[] = [
  ...bridgeCol(2, 2, 4, 3), // 9 (left pillar)
  ...bridgeCol(10, 2, 4, 3), // 9 (right pillar)
  ...bridgeRow(4, 2, 3, 3), // 6 (top lintel pyramid)
  ...bridgeRow(4, 6, 3, 3), // 6 (inner shrine pyramid)
  ...bridgeRow(2, 10, 5, 3), // 12 (courtyard base pyramid)
  { x: 0, y: 4, z: 0 },
  { x: 12, y: 4, z: 0 },
  { x: 0, y: 6, z: 0 },
  { x: 12, y: 6, z: 0 },
  { x: 0, y: 8, z: 0 },
  { x: 12, y: 8, z: 0 }, // 6 outer base steps
]; // 48 tiles, z=0..2

// 3. Lotus Heart Pyramid (56 tiles, 3 floors — stepped blossom heart tapering to peak)
const lotusTerracesSlots: TileSlot[] = [
  ...bridgeRow(5, 2, 3, 3), // 6
  ...bridgeRow(2, 4, 6, 3), // 15
  ...bridgeRow(2, 6, 6, 3), // 15
  ...bridgeRow(3, 8, 5, 3), // 12
  ...bridgeRow(5, 10, 3, 3), // 6
  { x: 0, y: 4, z: 0 },
  { x: 14, y: 4, z: 0 }, // 2 side petals
]; // 56 tiles, z=0..2

// 4. Diamond Octagram Pyramid (64 tiles, 3 floors — symmetric faceted diamond steps)
const arabesquePortraitSlots: TileSlot[] = [
  ...bridgeRow(5, 0, 3, 2), // 5
  ...bridgeRow(5, 2, 3, 3), // 6
  ...bridgeRow(3, 4, 5, 3), // 12
  ...bridgeRow(1, 6, 7, 3), // 18
  ...bridgeRow(3, 8, 5, 3), // 12
  ...bridgeRow(5, 10, 3, 3), // 6
  ...bridgeRow(5, 12, 3, 2), // 5
]; // 64 tiles, z=0..2

// 5. Twin Spire Pyramids (68 tiles, 3 floors — dual vertical pyramid towers & central span)
const twinMinaretsSlots: TileSlot[] = [
  ...bridgeCol(2, 2, 6, 3), // 15
  ...bridgeCol(4, 3, 5, 3), // 12
  ...bridgeCol(12, 3, 5, 3), // 12
  ...bridgeCol(14, 2, 6, 3), // 15
  ...bridgeRow(6, 6, 3, 3), // 6
  ...bridgeRow(6, 8, 3, 3), // 6
  { x: 7, y: 4, z: 0 },
  { x: 9, y: 4, z: 0 }, // 2 center bridge keystones
]; // 68 tiles, z=0..2

// 6. Crescent Arch Pyramid (72 tiles, 3 floors, W=8, H=6 — curved horns cradling a courtyard)
const crescentSanctuarySlots: TileSlot[] = [
  ...bridgeRow(2, 0, 6, 3), // 15
  ...bridgeRow(0, 2, 3, 3), // 6
  ...bridgeRow(10, 2, 3, 3), // 6
  ...bridgeRow(0, 4, 3, 3), // 6
  ...bridgeRow(10, 4, 3, 3), // 6
  ...bridgeRow(0, 6, 3, 3), // 6
  ...bridgeRow(10, 6, 3, 3), // 6
  ...bridgeRow(2, 8, 6, 3), // 15
  ...bridgeRow(5, 10, 3, 3), // 6
]; // 72 tiles, z=0..2, W=8, H=6

// 7. Lantern Bridge Pyramids (76 tiles, 3 floors — twin pavilion pyramids linked by central arch)
const lanternBridgeClean: TileSlot[] = [
  ...bridgeRow(2, 2, 7, 3), // 18
  ...bridgeRow(4, 4, 5, 3), // 12
  ...bridgeRow(6, 6, 3, 3), // 6
  ...bridgeRow(6, 8, 3, 3), // 6
  ...bridgeRow(4, 10, 5, 3), // 12
  ...bridgeRow(2, 12, 7, 3), // 18
  { x: 2, y: 6, z: 0 },
  { x: 14, y: 6, z: 0 },
  { x: 2, y: 8, z: 0 },
  { x: 14, y: 8, z: 0 }, // 4 outer lantern piers
]; // 76 tiles, z=0..2

// 8. Hourglass Cascade Pyramid (84 tiles, 3 floors — pinched waist between twin wide tiers)
const hourglassCascadeSlots: TileSlot[] = [
  ...bridgeRow(2, 2, 7, 3), // 18
  ...bridgeRow(4, 4, 5, 3), // 12
  ...bridgeRow(6, 6, 3, 3), // 6
  ...bridgeRow(5, 8, 4, 3), // 9
  ...bridgeRow(5, 10, 4, 3), // 9
  ...bridgeRow(4, 12, 5, 3), // 12
  ...bridgeRow(2, 14, 7, 3), // 18
]; // 84 tiles, z=0..2

// 9. Celestial Pinwheel Pyramid (88 tiles, 3 floors — rotating terrace ridges)
const celestialSpiralSlots: TileSlot[] = [
  ...bridgeRow(5, 2, 5, 3), // 12
  ...bridgeRow(3, 4, 6, 3), // 15
  ...bridgeRow(3, 6, 6, 3), // 15
  ...bridgeRow(3, 8, 6, 3), // 15
  ...bridgeRow(3, 10, 6, 3), // 15
  ...bridgeRow(3, 12, 5, 3), // 12
  { x: 1, y: 4, z: 0 },
  { x: 1, y: 6, z: 0 },
  { x: 15, y: 8, z: 0 },
  { x: 15, y: 10, z: 0 }, // 4 pinwheel tips
]; // 88 tiles, z=0..2

// 10. Jade Butterfly Pyramids (96 tiles, 3 floors, W=8, H=7 — tall symmetric winged sanctuary)
const jadeButterflySlots: TileSlot[] = [
  ...bridgeRow(0, 0, 3, 3), // 6 (left upper wing)
  ...bridgeRow(10, 0, 3, 3), // 6 (right upper wing)
  ...bridgeRow(0, 2, 4, 3), // 9
  ...bridgeRow(8, 2, 4, 3), // 9
  ...bridgeRow(0, 4, 4, 3), // 9
  ...bridgeRow(8, 4, 4, 3), // 9
  ...bridgeRow(0, 6, 4, 3), // 9
  ...bridgeRow(8, 6, 4, 3), // 9
  ...bridgeRow(0, 8, 3, 3), // 6
  ...bridgeRow(10, 8, 3, 3), // 6
  ...bridgeRow(1, 10, 3, 3), // 6
  ...bridgeRow(9, 10, 3, 3), // 6
  ...bridgeRow(5, 12, 3, 3), // 6 (tail clasp)
]; // 96 tiles, z=0..2, W=8, H=7

// 11. Hinoki Pagoda Pyramid (104 tiles, 3 floors, W=8, H=8 — stately vertical sanctuary)
const pagodaSlots: TileSlot[] = [
  ...bridgeRow(5, 0, 3, 3), // 6
  ...bridgeRow(3, 2, 5, 3), // 12
  ...bridgeRow(2, 4, 6, 3), // 15
  ...bridgeRow(0, 6, 8, 3), // 21
  ...bridgeRow(1, 8, 7, 3), // 18
  ...bridgeRow(2, 10, 6, 3), // 15
  ...bridgeRow(4, 12, 4, 3), // 9
  ...bridgeRow(5, 14, 3, 3), // 6
  { x: 0, y: 4, z: 0 },
  { x: 14, y: 4, z: 0 }, // 2 outer eaves
]; // 104 tiles, z=0..2, W=8, H=8

// 12. MarMar Citadel Pyramid (120 tiles, 3 floors, W=8, H=7 — terraced octagonal citadel)
const naqshCitadelSlots: TileSlot[] = [
  ...bridgeRow(2, 0, 6, 3), // 15
  ...bridgeRow(1, 2, 7, 3), // 18
  ...bridgeRow(0, 4, 8, 3), // 21
  ...bridgeRow(0, 6, 8, 3), // 21
  ...bridgeRow(1, 8, 7, 3), // 18
  ...bridgeRow(2, 10, 6, 3), // 15
  ...bridgeRow(3, 12, 5, 3), // 12
]; // 120 tiles, z=0..2, W=8, H=7

// 13. Grand Labyrinth Fortress (128 tiles, 3 floors, W=8, H=7 — fortified vertical ramparts)
const grandLabyrinthSlots: TileSlot[] = [
  ...bridgeRow(0, 0, 8, 3), // 21
  ...bridgeRow(2, 2, 6, 3), // 15
  ...bridgeRow(1, 4, 7, 3), // 18
  ...bridgeRow(1, 6, 7, 3), // 18
  ...bridgeRow(1, 8, 7, 3), // 18
  ...bridgeRow(2, 10, 6, 3), // 15
  ...bridgeRow(0, 12, 8, 3), // 21
  { x: 0, y: 2, z: 0 },
  { x: 14, y: 2, z: 0 }, // 2 gatehouses
]; // 128 tiles, z=0..2, W=8, H=7

// 14. Imperial Turtle Grand Pyramid (144 tiles, 3 floors, W=8, H=9 — tall royal pyramid finale)
function buildImperialTurtleSlots(): TileSlot[] {
  return [
    ...bridgeRow(5, 0, 3, 3), // 6 (head)
    ...bridgeRow(2, 2, 6, 3), // 15
    ...bridgeRow(0, 4, 8, 3), // 21
    ...bridgeRow(0, 6, 8, 3), // 21
    ...bridgeRow(0, 8, 8, 3), // 21
    ...bridgeRow(0, 10, 8, 3), // 21
    ...bridgeRow(2, 12, 6, 3), // 15
    ...bridgeRow(2, 14, 6, 3), // 15
    ...bridgeRow(4, 16, 4, 3), // 9 (tail base)
  ]; // 144 tiles, z=0..2, W=8, H=9
}

export const STAGE_PLAN_UNLOCK_LEVELS: Record<StagePlanId, number> = {
  CLASSIC_SANCTUARY: 1,
  KEYSTONE_VAULT: 3,
  VEILED_MYSTERY: 5,
  SOLAR_LUNAR: 7,
  FROST_SHATTER: 9,
  ROYAL_GAUNTLET: 11,
  CROWN_GUARD: 15,
  TWIN_CHAINS: 17,
  EMBER_COUNTDOWN: 19,
};

export function getStagePlanUnlockLevel(plan: StagePlanId): number {
  return STAGE_PLAN_UNLOCK_LEVELS[plan];
}

export const CURATED_BLUEPRINTS: LayoutBlueprint[] = [
  {
    id: 'courtyard',
    nameEn: 'Crown & Heart Pyramid',
    nameAr: 'هرم التاج والقلب',
    subtitleEn: 'Three-floor arched crown over a stepped heart pyramid',
    subtitleAr: 'قوس متوّج فوق هرم القلب ذي الثلاث طبقات',
    targetDifficulty: 'SERENE',
    stagePlan: 'CLASSIC_SANCTUARY',
    slots: courtyardSlots,
  },
  {
    id: 'bamboo_archway',
    nameEn: 'Bamboo Archway',
    nameAr: 'قوس الخيزران',
    subtitleEn: 'Three-tier twin pillar pyramids linked by raised lintels',
    subtitleAr: 'برجا خيزران متدرجان من ثلاث طبقات يربطهما قوس',
    targetDifficulty: 'SERENE',
    stagePlan: 'CLASSIC_SANCTUARY',
    slots: bambooArchwaySlots,
  },
  {
    id: 'lotus_terraces',
    nameEn: 'Lotus Heart Pyramid',
    nameAr: 'هرم زهرة اللوتس',
    subtitleEn: 'Stepped three-floor blossom pyramid guarding sealed vaults',
    subtitleAr: 'هرم لوتس متدرج من ثلاث طبقات يحرس أختام الخزينة',
    targetDifficulty: 'SERENE',
    stagePlan: 'KEYSTONE_VAULT',
    slots: lotusTerracesSlots,
  },
  {
    id: 'arabesque_star',
    nameEn: 'Arabesque Octagram',
    nameAr: 'النجمة الهندسية',
    subtitleEn: 'Eightfold three-floor diamond pyramid with sealed cores',
    subtitleAr: 'هرم ماسي ثماني من ثلاث طبقات بأزواج مختومة',
    targetDifficulty: 'BALANCED',
    stagePlan: 'KEYSTONE_VAULT',
    slots: arabesquePortraitSlots,
  },
  {
    id: 'twin_minarets',
    nameEn: 'Twin Spire Pyramids',
    nameAr: 'الهرمان التوأم',
    subtitleEn: 'Paired three-floor spires concealing veiled mystery tiles',
    subtitleAr: 'مئذنتان هرميتان من ثلاث طبقات تخفيان بلاطات مقلوبة',
    targetDifficulty: 'BALANCED',
    stagePlan: 'VEILED_MYSTERY',
    slots: twinMinaretsSlots,
  },
  {
    id: 'crescent_sanctuary',
    nameEn: 'Crescent Pyramid',
    nameAr: 'هرم الهلال',
    subtitleEn: 'Curved three-tier crescent cradling hidden mystery pairs',
    subtitleAr: 'تشكيل هلالي من ثلاث طبقات يضم بلاطات مخفية',
    targetDifficulty: 'BALANCED',
    stagePlan: 'VEILED_MYSTERY',
    slots: crescentSanctuarySlots,
  },
  {
    id: 'lantern_bridge',
    nameEn: 'Lantern Bridge',
    nameAr: 'جسر الفوانيس',
    subtitleEn: 'Three-floor twin pavilion pyramids on Sun & Moon turns',
    subtitleAr: 'هرمان متقابلان من ثلاث طبقات بتناوب الشمس والقمر',
    targetDifficulty: 'BALANCED',
    stagePlan: 'SOLAR_LUNAR',
    slots: lanternBridgeClean,
  },
  {
    id: 'hourglass_cascade',
    nameEn: 'Hourglass Cascade',
    nameAr: 'ساعة الرمل',
    subtitleEn: 'Narrow waist funneling three-floor Sun & Moon waves',
    subtitleAr: 'خصر ضيق بتدرج هرمي من ثلاث طبقات وتناوب سماوي',
    targetDifficulty: 'BALANCED',
    stagePlan: 'SOLAR_LUNAR',
    slots: hourglassCascadeSlots,
  },
  {
    id: 'celestial_spiral',
    nameEn: 'Celestial Pinwheel',
    nameAr: 'الحلزون السماوي',
    subtitleEn: 'Three-tier spiral pyramid ridges encased in crystal frost',
    subtitleAr: 'أهرامات حلزونية من ثلاث طبقات يذوب جليدها بالمطابقة',
    targetDifficulty: 'STRATEGIC',
    stagePlan: 'FROST_SHATTER',
    slots: celestialSpiralSlots,
  },
  {
    id: 'jade_butterfly',
    nameEn: 'Jade Butterfly',
    nameAr: 'فراشة اليشم',
    subtitleEn: 'Twin three-floor winged pyramids thawing from edges inward',
    subtitleAr: 'أجنحة يشمية هرمية من ثلاث طبقات تنفتح من الأطراف',
    targetDifficulty: 'STRATEGIC',
    stagePlan: 'FROST_SHATTER',
    slots: jadeButterflySlots,
  },
  {
    id: 'pagoda',
    nameEn: 'Hinoki Pagoda',
    nameAr: 'معبد الهينوكي',
    subtitleEn: 'Three staggered pyramid tiers uniting all royal laws',
    subtitleAr: 'معبد هرمي من ثلاث طبقات يجمع قوانين التحدي الملكي',
    targetDifficulty: 'STRATEGIC',
    stagePlan: 'ROYAL_GAUNTLET',
    slots: pagodaSlots,
  },
  {
    id: 'naqsh_citadel',
    nameEn: 'MarMar Citadel',
    nameAr: 'قلعة مرمر',
    subtitleEn: 'Terraced three-floor citadel with celestial phase locks',
    subtitleAr: 'قلعة هرمية من ثلاث طبقات بأقفال المراحل السماوية',
    targetDifficulty: 'STRATEGIC',
    stagePlan: 'SOLAR_LUNAR',
    slots: naqshCitadelSlots,
  },
  {
    id: 'grand_labyrinth',
    nameEn: 'Grand Labyrinth',
    nameAr: 'المتاهة الكبرى',
    subtitleEn: 'Three-floor fortress ramparts guarding frosted vaults',
    subtitleAr: 'أسوار هرمية من ثلاث طبقات تحرس حجرات متجمدة',
    targetDifficulty: 'MASTER',
    stagePlan: 'FROST_SHATTER',
    slots: grandLabyrinthSlots,
  },
  {
    id: 'imperial_turtle',
    nameEn: 'Imperial Turtle',
    nameAr: 'السلحفاة الإمبراطورية',
    subtitleEn: '144-tile three-floor grand pyramid royal gauntlet finale',
    subtitleAr: 'الهرم الإمبراطوري الكامل من 144 بلاطة وثلاث طبقات',
    targetDifficulty: 'MASTER',
    stagePlan: 'ROYAL_GAUNTLET',
    slots: buildImperialTurtleSlots(),
  },
];

const ENDLESS_STAGE_PLANS: StagePlanId[] = [
  'CROWN_GUARD',
  'KEYSTONE_VAULT',
  'TWIN_CHAINS',
  'SOLAR_LUNAR',
  'EMBER_COUNTDOWN',
  'FROST_SHATTER',
  'VEILED_MYSTERY',
  'ROYAL_GAUNTLET',
];

export function getStagePlanForLevel(
  levelNumber: number,
  explicitPlan?: StagePlanId
): StagePlanId {
  if (explicitPlan) return explicitPlan;
  if (levelNumber >= 1 && levelNumber <= CURATED_BLUEPRINTS.length) {
    return CURATED_BLUEPRINTS[levelNumber - 1].stagePlan ?? 'CLASSIC_SANCTUARY';
  }
  // Introduce each new researched strategy step-by-step across stages 15-20 before full rotation
  if (levelNumber === 15) return 'CROWN_GUARD';
  if (levelNumber === 16) return 'SOLAR_LUNAR';
  if (levelNumber === 17) return 'TWIN_CHAINS';
  if (levelNumber === 18) return 'CROWN_GUARD';
  if (levelNumber === 19) return 'EMBER_COUNTDOWN';
  if (levelNumber === 20) return 'ROYAL_GAUNTLET';

  const offset = Math.max(0, levelNumber - 21);
  return ENDLESS_STAGE_PLANS[offset % ENDLESS_STAGE_PLANS.length];
}

type ProceduralArchetype =
  | 'RING_SANCTUARY'
  | 'TERRACED_DIAMOND'
  | 'TWIN_BASTIONS'
  | 'BUTTERFLY_WINGS'
  | 'STEPPED_SPIRAL'
  | 'GRAND_ZIGGURAT';

const PROCEDURAL_ARCHETYPE_META: Record<
  ProceduralArchetype,
  { nameEn: string; nameAr: string; subtitleEn: string; subtitleAr: string }
> = {
  RING_SANCTUARY: {
    nameEn: 'Atrium Ring',
    nameAr: 'رواق الحديقة',
    subtitleEn: 'Open courtyard ring surrounding a raised inner shrine',
    subtitleAr: 'محيط فناء مفتوح يحيط بمقصورة داخلية مرتفعة',
  },
  TERRACED_DIAMOND: {
    nameEn: 'Diamond Steppe',
    nameAr: 'المدرّج الماسي',
    subtitleEn: 'Faceted diamond steps narrowing smoothly toward the crown',
    subtitleAr: 'مدرّجات ماسية متدرجة تضيق نحو القمة',
  },
  TWIN_BASTIONS: {
    nameEn: 'Twin Bastions',
    nameAr: 'الحصنان التوأم',
    subtitleEn: 'Paired guard towers flanking a bridged central span',
    subtitleAr: 'برجان متقابلان يربطهما ممر وسطي مرتفع',
  },
  BUTTERFLY_WINGS: {
    nameEn: 'Winged Pavilion',
    nameAr: 'جناح الفراشة',
    subtitleEn: 'Flared outer wings converging into a crisp timber spine',
    subtitleAr: 'أجنحة ممتدة تتلاقى عند محور مركزي رشيق',
  },
  STEPPED_SPIRAL: {
    nameEn: 'Vortex Terraces',
    nameAr: 'مدرّجات الدوّامة',
    subtitleEn: 'Offset spiral ridges weaving cross-layer puzzles',
    subtitleAr: 'تشكيل حلزوني متدرج يصنع تحديات متشابكة',
  },
  GRAND_ZIGGURAT: {
    nameEn: 'Royal Ziggurat',
    nameAr: 'الزقورة الملكية',
    subtitleEn: 'Monumental three-floor pyramid built for endurance mastery',
    subtitleAr: 'هرم ملكي من ثلاث طبقات لاختبار الإتقان التام',
  },
};

const ARCHETYPE_ORDER: ProceduralArchetype[] = [
  'RING_SANCTUARY',
  'TERRACED_DIAMOND',
  'TWIN_BASTIONS',
  'BUTTERFLY_WINGS',
  'STEPPED_SPIRAL',
  'GRAND_ZIGGURAT',
];

/**
 * Generates an original symmetric 3-floor pyramid layout for endless levels
 * beyond curated blueprints, cycling across 6 distinct pyramid silhouettes.
 * Every stage has strictly 3 floors (z=0..2), and every upper tile rests on 2 tiles below it.
 */
export function synthesizeProceduralBlueprint(
  levelNumber: number,
  rand: () => number
): LayoutBlueprint {
  const tier: DifficultyTier =
    levelNumber <= 3
      ? 'SERENE'
      : levelNumber <= 8
        ? 'BALANCED'
        : levelNumber <= 16
          ? 'STRATEGIC'
          : 'MASTER';

  const archetype =
    ARCHETYPE_ORDER[Math.max(0, levelNumber - 1) % ARCHETYPE_ORDER.length];
  const meta = PROCEDURAL_ARCHETYPE_META[archetype];
  const stagePlan = getStagePlanForLevel(levelNumber);

  // Constrained strictly to <= 8 tiles horizontally (x in 0..16) and <= 14 tiles vertically (y in 0..28)
  const centerX = 8;
  const maxWidthUnits = MAX_BOARD_COLS * 2;
  const slots: TileSlot[] = [];

  const addCenteredRow = (y: number, cols: number, floors = 3) => {
    const safeCols = Math.min(MAX_BOARD_COLS, Math.max(1, cols));
    const xStart = centerX - safeCols;
    slots.push(...bridgeRow(xStart, y, safeCols, floors));
  };

  if (archetype === 'RING_SANCTUARY') {
    const coreCols = tier === 'SERENE' ? 5 : tier === 'BALANCED' ? 6 : 7;
    addCenteredRow(0, Math.max(4, coreCols - 2), 3);
    addCenteredRow(2, coreCols, 3);
    slots.push(...bridgeRow(0, 4, 3, 3), ...bridgeRow(10, 4, 3, 3));
    slots.push(...bridgeRow(0, 6, 3, 3), ...bridgeRow(10, 6, 3, 3));
    if (tier !== 'SERENE') {
      slots.push(...bridgeRow(0, 8, 3, 3), ...bridgeRow(10, 8, 3, 3));
      addCenteredRow(10, coreCols, 3);
      addCenteredRow(12, Math.max(4, coreCols - 2), 3);
    } else {
      addCenteredRow(8, coreCols, 3);
      addCenteredRow(10, Math.max(4, coreCols - 2), 3);
    }
  } else if (archetype === 'TERRACED_DIAMOND') {
    const midCols = tier === 'SERENE' ? 5 : tier === 'BALANCED' ? 7 : 8;
    addCenteredRow(0, Math.max(3, midCols - 4), 3);
    addCenteredRow(2, Math.max(4, midCols - 2), 3);
    addCenteredRow(4, Math.min(MAX_BOARD_COLS, midCols - 1), 3);
    addCenteredRow(6, midCols, 3);
    addCenteredRow(8, Math.min(MAX_BOARD_COLS, midCols - 1), 3);
    addCenteredRow(10, Math.max(4, midCols - 2), 3);
    addCenteredRow(12, Math.max(3, midCols - 4), 3);
  } else if (archetype === 'TWIN_BASTIONS') {
    const towerCols = 3;
    const rows = tier === 'SERENE' ? 5 : tier === 'BALANCED' ? 6 : tier === 'STRATEGIC' ? 7 : 8;
    for (let r = 0; r < rows; r++) {
      const y = r * 2;
      slots.push(...bridgeRow(0, y, towerCols, 3));
      slots.push(...bridgeRow(maxWidthUnits - towerCols * 2, y, towerCols, 3));
    }
    addCenteredRow(0, 6, 3);
    addCenteredRow(Math.floor(rows / 2) * 2, 6, 3);
    addCenteredRow((rows - 1) * 2, 6, 3);
  } else if (archetype === 'BUTTERFLY_WINGS') {
    const rowCount = tier === 'SERENE' ? 5 : tier === 'BALANCED' ? 6 : 7;
    for (let r = 0; r < rowCount; r++) {
      const y = r * 2;
      const isMid = r >= 1 && r <= rowCount - 2;
      const wCols = isMid ? 4 : 3;
      slots.push(...bridgeRow(0, y, wCols, 3));
      slots.push(...bridgeRow(maxWidthUnits - wCols * 2, y, wCols, 3));
    }
  } else if (archetype === 'STEPPED_SPIRAL') {
    const baseCols = Math.min(7, tier === 'SERENE' ? 5 : tier === 'BALANCED' ? 6 : 7);
    const rowCount = tier === 'SERENE' ? 5 : tier === 'BALANCED' ? 6 : 7;
    const shiftRight = rand() < 0.5;
    for (let r = 0; r < rowCount; r++) {
      const y = r * 2;
      const cols = r === 0 || r === rowCount - 1 ? Math.max(3, baseCols - 2) : baseCols;
      const maxXStart = maxWidthUnits - cols * 2;
      const useRight = (r % 2 === 0) !== shiftRight;
      const xStart =
        cols < baseCols ? centerX - cols : useRight ? maxXStart : 0;
      slots.push(...bridgeRow(xStart, y, cols, 3));
    }
  } else {
    // GRAND_ZIGGURAT (tall portrait pyramid <= 8 wide)
    const rowCount = tier === 'SERENE' ? 5 : tier === 'BALANCED' ? 6 : tier === 'STRATEGIC' ? 7 : 8;
    const maxCols = tier === 'SERENE' ? 6 : tier === 'BALANCED' ? 7 : 8;
    const mid = (rowCount - 1) / 2;
    for (let r = 0; r < rowCount; r++) {
      const dist = Math.round(Math.abs(r - mid));
      const cols = Math.max(3, Math.min(MAX_BOARD_COLS, maxCols - dist));
      addCenteredRow(r * 2, cols, 3);
    }
  }

  // Deduplicate exact coordinates if any two strips met
  const seen = new Set<string>();
  const uniqueSlots: TileSlot[] = [];
  for (const s of slots) {
    const k = `${s.x}:${s.y}:${s.z}`;
    if (!seen.has(k)) {
      seen.add(k);
      uniqueSlots.push(s);
    }
  }

  // Guarantee even tile count <= 144 by trimming or adding a non-supporting z=0 pair
  while (uniqueSlots.length > 144) {
    // Prefer trimming outer z=0 tiles with no tile above them
    let removedIdx = -1;
    for (let i = uniqueSlots.length - 1; i >= 0; i--) {
      const cand = uniqueSlots[i];
      if (cand.z !== 0) continue;
      const hasAbove = uniqueSlots.some(
        (u) =>
          u.z > cand.z &&
          Math.abs(u.x - cand.x) < 2 &&
          Math.abs(u.y - cand.y) < 2
      );
      if (!hasAbove) {
        removedIdx = i;
        break;
      }
    }
    if (removedIdx >= 0) {
      uniqueSlots.splice(removedIdx, 1);
    } else {
      uniqueSlots.pop();
    }
  }

  if (uniqueSlots.length % 2 !== 0) {
    // Prefer removing a leaf tile with no tile above it (lowest z first so z=2 crown stays intact)
    let leafIdx = -1;
    for (let targetZ = 0; targetZ <= 2 && leafIdx < 0; targetZ++) {
      for (let i = uniqueSlots.length - 1; i >= 0; i--) {
        const cand = uniqueSlots[i];
        if (cand.z !== targetZ) continue;
        const hasAbove = uniqueSlots.some(
          (u) =>
            u.z > cand.z &&
            Math.abs(u.x - cand.x) < 2 &&
            Math.abs(u.y - cand.y) < 2
        );
        if (!hasAbove) {
          leafIdx = i;
          break;
        }
      }
    }
    if (leafIdx >= 0) {
      uniqueSlots.splice(leafIdx, 1);
    } else if (uniqueSlots.length + 1 <= 144) {
      uniqueSlots.push({ x: 0, y: 12, z: 0 });
    }
  }

  return {
    id: `procedural_${archetype.toLowerCase()}_lv_${levelNumber}`,
    nameEn: `${meta.nameEn} ${levelNumber}`,
    nameAr: `${meta.nameAr} ${levelNumber}`,
    subtitleEn: meta.subtitleEn,
    subtitleAr: meta.subtitleAr,
    targetDifficulty: tier,
    stagePlan,
    slots: uniqueSlots,
  };
}

