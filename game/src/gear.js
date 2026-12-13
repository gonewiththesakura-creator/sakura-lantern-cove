// Skiff tackle catalog: rods, depth lines, and current-cutting lures.

export const RODS = [
  {
    id: 'cedar',
    name: 'Cedar Skiff Rod',
    cost: 0,
    castPower: 1.0,
    tensionSweetBonus: 0,
    reelPower: 1.0,
    desc: 'Varnished cedar boat rod tuned for shallow coral shoals.',
    color: '#d99a4e',
  },
  {
    id: 'carbon',
    name: 'Carbon Reef Rod',
    cost: 125,
    castPower: 1.24,
    tensionSweetBonus: 0.14,
    reelPower: 1.24,
    desc: 'High-modulus reef blank (+24% cast reach, +24% reel pull).',
    color: '#e67e35',
  },
  {
    id: 'pelagic',
    name: 'Sovereign Pelagic Rod',
    cost: 340,
    castPower: 1.48,
    tensionSweetBonus: 0.28,
    reelPower: 1.5,
    desc: 'Heavy bluewater rod built to tame Regal Swordfish & Giant Manta.',
    color: '#ffd04d',
  },
];

export const LINES = [
  {
    id: 'mono',
    name: 'Braided Mono Line',
    cost: 0,
    maxDepth: 16,
    breakStrength: 1.0,
    desc: 'Crisp reef monofilament (up to 16m depth).',
    color: 'rgba(255, 250, 232, 0.85)',
  },
  {
    id: 'fluoro',
    name: 'Fluorocarbon Reef',
    cost: 100,
    maxDepth: 25,
    breakStrength: 1.4,
    desc: 'Low-drag line reaching 25m thermocline walls (+40% snap guard).',
    color: 'rgba(130, 235, 255, 0.9)',
  },
  {
    id: 'titanium',
    name: 'Titanium Pelagic',
    cost: 290,
    maxDepth: 35,
    breakStrength: 1.88,
    desc: 'Deep-trench leader rated to 35m with high surge tolerance.',
    color: 'rgba(255, 224, 128, 0.95)',
  },
];

export const LURES = [
  {
    id: 'feather',
    name: 'Sunlit Feather Jig',
    cost: 0,
    sinkRate: 2.3,
    dragResistance: 1.0,
    biteSpeed: 1.08,
    desc: 'Rides the current ribbon to entice upper-reef swimmers.',
    color: '#ff7a45',
  },
  {
    id: 'sinker',
    name: 'Brass Drop Sinker',
    cost: 90,
    sinkRate: 4.8,
    dragResistance: 2.6,
    biteSpeed: 1.16,
    desc: 'Cuts cleanly through fast currents to reach deep below the thermocline.',
    color: '#f2b830',
  },
  {
    id: 'spoon',
    name: 'Prism Trolling Spoon',
    cost: 225,
    sinkRate: 3.5,
    dragResistance: 1.7,
    biteSpeed: 1.32,
    desc: 'Flashing chrome-teal lure boosting Rare & Mythic pelagic strikes.',
    color: '#73ecff',
  },
];

export function getGearSet(equipped) {
  const rod = RODS.find((r) => r.id === equipped.rod) || RODS[0];
  const line = LINES.find((l) => l.id === equipped.line) || LINES[0];
  const lure = LURES.find((l) => l.id === equipped.lure) || LURES[0];
  return { rod, line, lure };
}
