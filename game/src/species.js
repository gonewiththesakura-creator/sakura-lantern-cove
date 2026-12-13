// Fishing spots, time-of-day phases, and 10 hand-crafted species with depth & habitat rules.

export const SPOTS = [
  {
    id: 'pier',
    name: 'Lantern Pier',
    subtitle: 'Calm shallows & kelp beds',
    maxDepth: 15,
    defaultPhase: 'dusk',
    floorColor: '#1f2b38',
    kelpDensity: 1.0,
    reefSpire: false,
  },
  {
    id: 'reef',
    name: 'Shrine Reef',
    subtitle: 'Torii shoals & coral shelves',
    maxDepth: 23,
    defaultPhase: 'starlit',
    floorColor: '#1a2736',
    kelpDensity: 0.75,
    reefSpire: true,
  },
  {
    id: 'trench',
    name: 'Abyssal Trench',
    subtitle: 'Deep drop-off & midnight currents',
    maxDepth: 32,
    defaultPhase: 'dawn',
    floorColor: '#0e1726',
    kelpDensity: 0.45,
    reefSpire: false,
  },
];

export const PHASES = [
  {
    id: 'dusk',
    name: 'Golden Dusk',
    skyTop: '#2a2244',
    skyMid: '#9a4a4e',
    skyHorizon: '#f2a45c',
    sunColor: '#ffd47e',
    waterSurface: '#2f6d7d',
    waterMid: '#184259',
    waterDeep: '#091b2c',
    beamAlpha: 0.16,
    starAlpha: 0.18,
    mistAlpha: 0.12,
    biteBonus: 1.05,
  },
  {
    id: 'starlit',
    name: 'Starlit Tide',
    skyTop: '#0b132b',
    skyMid: '#182b4d',
    skyHorizon: '#2c4d6f',
    sunColor: '#e9f2ff',
    waterSurface: '#1d4f68',
    waterMid: '#0f2d47',
    waterDeep: '#051020',
    beamAlpha: 0.1,
    starAlpha: 0.85,
    mistAlpha: 0.08,
    biteBonus: 1.15,
  },
  {
    id: 'dawn',
    name: 'Dawn Mist',
    skyTop: '#24344d',
    skyMid: '#687a96',
    skyHorizon: '#f0b89e',
    sunColor: '#ffe3b8',
    waterSurface: '#34747e',
    waterMid: '#1a495c',
    waterDeep: '#0a1f30',
    beamAlpha: 0.14,
    starAlpha: 0.05,
    mistAlpha: 0.28,
    biteBonus: 1.1,
  },
];

export const SPECIES = [
  {
    id: 'trout',
    name: 'Tidepool Trout',
    rarity: 'Common',
    spots: ['pier', 'reef'],
    phases: ['dusk', 'dawn'],
    minDepth: 2,
    maxDepth: 11,
    baseWeight: 1.4,
    weightSpan: 1.8,
    baseValue: 22,
    strength: 0.85,
    surgeChance: 0.28,
    palette: { body: '#6b948f', belly: '#dce8df', fin: '#4d7370', accent: '#f4b56a' },
    shape: 'trout',
    blurb: 'Speckled coastal trout that darts along sunlit kelp edges.',
  },
  {
    id: 'needlefish',
    name: 'Silver Needlefish',
    rarity: 'Common',
    spots: ['pier', 'reef', 'trench'],
    phases: ['dusk', 'starlit', 'dawn'],
    minDepth: 1.5,
    maxDepth: 9,
    baseWeight: 0.9,
    weightSpan: 1.2,
    baseValue: 26,
    strength: 0.95,
    surgeChance: 0.34,
    palette: { body: '#7fb3d5', belly: '#eff8ff', fin: '#497fa3', accent: '#aef4ff' },
    shape: 'needle',
    blurb: 'Sleek surface sprinter shimmering like a silver dart.',
  },
  {
    id: 'catfish',
    name: 'Copper Catfish',
    rarity: 'Common',
    spots: ['pier', 'trench'],
    phases: ['dusk', 'starlit'],
    minDepth: 8,
    maxDepth: 18,
    baseWeight: 2.8,
    weightSpan: 3.1,
    baseValue: 34,
    strength: 1.05,
    surgeChance: 0.3,
    palette: { body: '#916044', belly: '#dfc09e', fin: '#613f2b', accent: '#f2a55c' },
    shape: 'catfish',
    blurb: 'Whiskered bottom-cruiser drawn to heavy sinkers near dusk.',
  },
  {
    id: 'koi',
    name: 'Golden Koi',
    rarity: 'Uncommon',
    spots: ['pier', 'reef'],
    phases: ['dusk', 'dawn'],
    minDepth: 3,
    maxDepth: 13,
    baseWeight: 3.2,
    weightSpan: 3.6,
    baseValue: 58,
    strength: 1.25,
    surgeChance: 0.38,
    palette: { body: '#f07137', belly: '#fff1d0', fin: '#ffd25a', accent: '#d63322' },
    shape: 'koi',
    blurb: 'Luminous vermilion-and-gold guardian of Lantern Cove.',
  },
  {
    id: 'snapper',
    name: 'Crimson Snapper',
    rarity: 'Uncommon',
    spots: ['reef', 'trench'],
    phases: ['dusk', 'starlit', 'dawn'],
    minDepth: 6,
    maxDepth: 20,
    baseWeight: 3.6,
    weightSpan: 4.0,
    baseValue: 64,
    strength: 1.32,
    surgeChance: 0.4,
    palette: { body: '#d94b4b', belly: '#ffd8cf', fin: '#9e2626', accent: '#ffb266' },
    shape: 'snapper',
    blurb: 'Broad-shouldered reef fighter with fiery scarlet dorsal spines.',
  },
  {
    id: 'bream',
    name: 'Sakura Sea Bream',
    rarity: 'Rare',
    spots: ['reef', 'pier'],
    phases: ['dawn', 'dusk'],
    minDepth: 7,
    maxDepth: 18,
    baseWeight: 4.1,
    weightSpan: 4.5,
    baseValue: 96,
    strength: 1.45,
    surgeChance: 0.44,
    palette: { body: '#e887a3', belly: '#fff2f6', fin: '#ffb3c8', accent: '#ffd978' },
    shape: 'bream',
    blurb: 'Blossom-tinted prize prized by dawn anglers at Shrine Reef.',
  },
  {
    id: 'sturgeon',
    name: 'Jade Sturgeon',
    rarity: 'Rare',
    spots: ['pier', 'reef', 'trench'],
    phases: ['dusk', 'starlit', 'dawn'],
    minDepth: 11,
    maxDepth: 26,
    baseWeight: 7.4,
    weightSpan: 8.2,
    baseValue: 132,
    strength: 1.65,
    surgeChance: 0.46,
    palette: { body: '#2d7b6b', belly: '#cde8df', fin: '#1d5247', accent: '#7fffd4' },
    shape: 'sturgeon',
    blurb: 'Armored river-sea giant with emerald scutes and fierce runs.',
  },
  {
    id: 'jelly',
    name: 'Moon Jellyfish',
    rarity: 'Rare',
    spots: ['reef', 'trench'],
    phases: ['starlit'],
    minDepth: 10,
    maxDepth: 27,
    baseWeight: 2.1,
    weightSpan: 2.4,
    baseValue: 118,
    strength: 1.15,
    surgeChance: 0.25,
    palette: { body: '#6ce2ff', belly: '#d6f7ff', fin: '#a38cff', accent: '#ffffff' },
    shape: 'jelly',
    blurb: 'Translucent starlit drifter pulsing with soft indigo light.',
  },
  {
    id: 'angler',
    name: 'Lantern Angler',
    rarity: 'Rare',
    spots: ['trench'],
    phases: ['starlit', 'dusk'],
    minDepth: 17,
    maxDepth: 31,
    baseWeight: 5.5,
    weightSpan: 5.0,
    baseValue: 165,
    strength: 1.78,
    surgeChance: 0.5,
    palette: { body: '#37315c', belly: '#584e87', fin: '#252042', accent: '#ffe16b' },
    shape: 'angler',
    blurb: 'Deep-trench ambush predator carrying its own golden beacon.',
  },
  {
    id: 'oarfish',
    name: 'Abyssal Oarfish',
    rarity: 'Mythic',
    spots: ['trench', 'reef'],
    phases: ['starlit', 'dawn'],
    minDepth: 19,
    maxDepth: 32,
    baseWeight: 14.5,
    weightSpan: 15.0,
    baseValue: 290,
    strength: 2.05,
    surgeChance: 0.55,
    palette: { body: '#b8d4ee', belly: '#f2f9ff', fin: '#e53e3e', accent: '#ffd369' },
    shape: 'oarfish',
    blurb: 'Mythic silver sea-ribbon crowned with a blazing crimson crest.',
  },
];

export function getSpotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}

export function getPhaseById(id) {
  return PHASES.find((p) => p.id === id) || PHASES[0];
}

export function getSpeciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function computeSpawnWeight(species, spotId, phaseId, lureDepth, lure) {
  let w = 1.0;
  if (species.spots.includes(spotId)) w *= 3.4;
  else w *= 0.25;

  if (species.phases.includes(phaseId)) w *= 2.3;
  else w *= 0.55;

  // Depth band fit
  if (lureDepth >= species.minDepth && lureDepth <= species.maxDepth) {
    w *= 2.8;
  } else {
    const dist = lureDepth < species.minDepth ? species.minDepth - lureDepth : lureDepth - species.maxDepth;
    w *= Math.max(0.08, Math.exp(-dist * 0.25));
  }

  // Lure specialty bonuses
  if (lure.id === 'bobber' && species.minDepth <= 5) w *= 1.45;
  if (lure.id === 'sinker' && species.maxDepth >= 16) w *= 1.65;
  if (lure.id === 'spoon' && (species.rarity === 'Rare' || species.rarity === 'Mythic')) w *= 1.85;

  return w;
}

export function rollFishSample(rng, species) {
  const factor = Math.pow(rng.next(), 0.72);
  const weight = Number((species.baseWeight + factor * species.weightSpan).toFixed(2));
  const length = Math.round(24 + weight * 8.5 + rng.range(-3, 6));
  const value = Math.round(species.baseValue * (0.85 + factor * 0.65));
  return { species, weight, length, value };
}
