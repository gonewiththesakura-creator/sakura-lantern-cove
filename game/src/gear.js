// Fishing gear catalog: rods, lines, and lures that change cast reach, max depth, and tension tolerance.

export const RODS = [
  {
    id: 'bamboo',
    name: 'Bamboo Pole',
    cost: 0,
    castPower: 1.0,
    tensionSweetBonus: 0,
    reelPower: 1.0,
    desc: 'Light coastal bamboo rod. Nimble for surface and mid-shelf fish.',
    color: '#c89b54',
  },
  {
    id: 'ashwood',
    name: 'Ashwood Rod',
    cost: 120,
    castPower: 1.24,
    tensionSweetBonus: 0.14,
    reelPower: 1.22,
    desc: 'Seasoned ash blank (+24% cast range, +22% reel power, calmer tension).',
    color: '#d97e4a',
  },
  {
    id: 'sovereign',
    name: 'Sovereign Rod',
    cost: 340,
    castPower: 1.48,
    tensionSweetBonus: 0.28,
    reelPower: 1.48,
    desc: 'Masterwork lacquered rod built to subdue Abyssal Oarfish.',
    color: '#f2c14e',
  },
];

export const LINES = [
  {
    id: 'silk',
    name: 'Silk Line',
    cost: 0,
    maxDepth: 14,
    breakStrength: 1.0,
    desc: 'Supple twisted silk (up to 14m depth).',
    color: 'rgba(245, 240, 224, 0.75)',
  },
  {
    id: 'braided',
    name: 'Braided Tide Line',
    cost: 95,
    maxDepth: 23,
    breakStrength: 1.38,
    desc: 'Salt-cured braided line (up to 23m depth, +38% snap threshold).',
    color: 'rgba(138, 226, 255, 0.85)',
  },
  {
    id: 'abyssal',
    name: 'Abyssal Fluorocarbon',
    cost: 280,
    maxDepth: 34,
    breakStrength: 1.85,
    desc: 'Deep-sea line reaching 34m trench floors with high snap resistance.',
    color: 'rgba(255, 219, 128, 0.9)',
  },
];

export const LURES = [
  {
    id: 'bobber',
    name: 'Lantern Bobber',
    cost: 0,
    sinkRate: 2.2,
    biteSpeed: 1.05,
    rareBoost: 1.0,
    desc: 'Warm glowing float that attracts dusk & shallow cove feeders.',
    color: '#ff964f',
  },
  {
    id: 'sinker',
    name: 'Weighted Sinker',
    cost: 85,
    sinkRate: 4.5,
    biteSpeed: 1.15,
    rareBoost: 1.18,
    desc: 'Brass drop-weight sinking fast to deep catfish & sturgeon bands.',
    color: '#d9a441',
  },
  {
    id: 'spoon',
    name: 'Moonlit Spoon',
    cost: 220,
    sinkRate: 3.4,
    biteSpeed: 1.3,
    rareBoost: 1.6,
    desc: 'Silver-indigo flasher that entices Rare & Mythic species.',
    color: '#93e1ff',
  },
];

export function getGearSet(equipped) {
  const rod = RODS.find((r) => r.id === equipped.rod) || RODS[0];
  const line = LINES.find((l) => l.id === equipped.line) || LINES[0];
  const lure = LURES.find((l) => l.id === equipped.lure) || LURES[0];
  return { rod, line, lure };
}
