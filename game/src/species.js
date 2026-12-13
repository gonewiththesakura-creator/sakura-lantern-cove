// Sunlit reef spots, coastal weather/current conditions, and 10 anatomical pelagic/reef species.

export const SPOTS = [
  {
    id: 'shoals',
    name: 'Sunglass Shoals',
    subtitle: 'Sunlit coral shelf & gentle drift',
    maxDepth: 16,
    thermoclineDepth: 9,
    currentKnots: 0.6,
    defaultPhase: 'noon',
    sandColor: '#d9c392',
    sandShade: '#b89f6d',
    kelpDensity: 0.9,
  },
  {
    id: 'dropoff',
    name: 'Cerulean Drop-Off',
    subtitle: 'Thermocline wall & tradewind current',
    maxDepth: 25,
    thermoclineDepth: 14,
    currentKnots: 1.4,
    defaultPhase: 'tradewind',
    sandColor: '#8eb1b8',
    sandShade: '#5d8391',
    kelpDensity: 0.65,
  },
  {
    id: 'trench',
    name: 'Azure Trench',
    subtitle: 'Deep pelagic abyss & trophy current',
    maxDepth: 34,
    thermoclineDepth: 16,
    currentKnots: -1.1,
    defaultPhase: 'breeze',
    sandColor: '#4c728a',
    sandShade: '#2d4b63',
    kelpDensity: 0.4,
  },
];

export const PHASES = [
  {
    id: 'noon',
    name: 'High Noon Clarity',
    skyTop: '#1d6fb8',
    skyMid: '#5bb4e8',
    skyHorizon: '#d9f2ff',
    sunColor: '#fff6c4',
    waterSurface: '#2dc2d4',
    waterMid: '#1378a6',
    waterDeep: '#093861',
    beamAlpha: 0.22,
    cloudAlpha: 0.92,
    currentMult: 0.9,
    biteBonus: 1.08,
  },
  {
    id: 'tradewind',
    name: 'Tradewind Current',
    skyTop: '#1a5a9e',
    skyMid: '#52a3d9',
    skyHorizon: '#fce2bc',
    sunColor: '#ffea9c',
    waterSurface: '#21a9c4',
    waterMid: '#0e618f',
    waterDeep: '#062b52',
    beamAlpha: 0.18,
    cloudAlpha: 0.85,
    currentMult: 1.45,
    biteBonus: 1.16,
  },
  {
    id: 'breeze',
    name: 'Lagoon Breeze',
    skyTop: '#2a75b5',
    skyMid: '#7bc4e8',
    skyHorizon: '#ffe4c4',
    sunColor: '#fff0b3',
    waterSurface: '#34c4c2',
    waterMid: '#167d96',
    waterDeep: '#093459',
    beamAlpha: 0.2,
    cloudAlpha: 0.88,
    currentMult: 0.7,
    biteBonus: 1.12,
  },
];

export const SPECIES = [
  {
    id: 'parrotfish',
    name: 'Reef Parrotfish',
    rarity: 'Common',
    spots: ['shoals', 'dropoff'],
    phases: ['noon', 'breeze'],
    minDepth: 2,
    maxDepth: 11,
    baseWeight: 1.8,
    weightSpan: 2.1,
    baseValue: 26,
    strength: 0.82,
    palette: { body: '#27b8b0', belly: '#b5f5ec', fin: '#f27298', accent: '#ffd366' },
    shape: 'parrot',
    blurb: 'Vibrant turquoise-and-rose reef grazer common above the thermocline.',
  },
  {
    id: 'snapper',
    name: 'Sunburst Snapper',
    rarity: 'Common',
    spots: ['shoals', 'dropoff', 'trench'],
    phases: ['noon', 'tradewind', 'breeze'],
    minDepth: 3,
    maxDepth: 15,
    baseWeight: 2.4,
    weightSpan: 2.8,
    baseValue: 32,
    strength: 0.94,
    palette: { body: '#f06449', belly: '#ffe7c7', fin: '#f7b74d', accent: '#ffda75' },
    shape: 'snapper',
    blurb: 'Fiery gold-striped snapper schooling along sunny coral ledges.',
  },
  {
    id: 'lionfish',
    name: 'Crown Lionfish',
    rarity: 'Common',
    spots: ['shoals', 'dropoff'],
    phases: ['noon', 'breeze'],
    minDepth: 5,
    maxDepth: 16,
    baseWeight: 1.3,
    weightSpan: 1.4,
    baseValue: 38,
    strength: 0.9,
    palette: { body: '#d93d3d', belly: '#fff1e0', fin: '#f5b7a6', accent: '#7a1919' },
    shape: 'lionfish',
    blurb: 'Ornate zebra-banded reef hunter fanning long plume spines.',
  },
  {
    id: 'grouper',
    name: 'Coral Grouper',
    rarity: 'Uncommon',
    spots: ['shoals', 'dropoff'],
    phases: ['noon', 'tradewind', 'breeze'],
    minDepth: 7,
    maxDepth: 20,
    baseWeight: 4.5,
    weightSpan: 4.8,
    baseValue: 64,
    strength: 1.24,
    palette: { body: '#2d8a68', belly: '#d7f2dc', fin: '#1d5e47', accent: '#ff8e5e' },
    shape: 'grouper',
    blurb: 'Stout coral-head ambush fighter with tangerine spots.',
  },
  {
    id: 'trevally',
    name: 'Bluefin Trevally',
    rarity: 'Uncommon',
    spots: ['dropoff', 'shoals', 'trench'],
    phases: ['tradewind', 'noon'],
    minDepth: 5,
    maxDepth: 19,
    baseWeight: 5.2,
    weightSpan: 5.6,
    baseValue: 78,
    strength: 1.38,
    palette: { body: '#7fb3d5', belly: '#f2f9ff', fin: '#1c7ed6', accent: '#56e3ff' },
    shape: 'trevally',
    blurb: 'Electric-cobalt pelagic sprinter riding strong tradewind currents.',
  },
  {
    id: 'mahimahi',
    name: 'Golden Mahi-Mahi',
    rarity: 'Rare',
    spots: ['dropoff', 'shoals', 'trench'],
    phases: ['noon', 'tradewind'],
    minDepth: 4,
    maxDepth: 18,
    baseWeight: 7.4,
    weightSpan: 8.4,
    baseValue: 138,
    strength: 1.56,
    palette: { body: '#2bb88a', belly: '#ffe366', fin: '#2176d2', accent: '#f9d423' },
    shape: 'mahimahi',
    blurb: 'Blazing emerald-gold pelagic jumper prized for high-speed runs.',
  },
  {
    id: 'eagleray',
    name: 'Spotted Eagle Ray',
    rarity: 'Rare',
    spots: ['dropoff', 'trench'],
    phases: ['tradewind', 'breeze'],
    minDepth: 11,
    maxDepth: 25,
    baseWeight: 9.8,
    weightSpan: 9.2,
    baseValue: 155,
    strength: 1.5,
    palette: { body: '#1f4478', belly: '#edf6ff', fin: '#142c52', accent: '#ffffff' },
    shape: 'eagleray',
    blurb: 'Graceful indigo-winged glider cruising the 14m thermocline wall.',
  },
  {
    id: 'manta',
    name: 'Giant Manta',
    rarity: 'Rare',
    spots: ['trench', 'dropoff'],
    phases: ['breeze', 'tradewind'],
    minDepth: 14,
    maxDepth: 30,
    baseWeight: 15.2,
    weightSpan: 14.0,
    baseValue: 195,
    strength: 1.72,
    palette: { body: '#163252', belly: '#eef7ff', fin: '#0e2238', accent: '#7ce2ff' },
    shape: 'manta',
    blurb: 'Winged ocean titan filtering plankton below the deep thermocline.',
  },
  {
    id: 'swordfish',
    name: 'Regal Swordfish',
    rarity: 'Mythic',
    spots: ['dropoff', 'trench'],
    phases: ['tradewind', 'noon'],
    minDepth: 13,
    maxDepth: 32,
    baseWeight: 19.6,
    weightSpan: 18.0,
    baseValue: 310,
    strength: 1.98,
    palette: { body: '#275796', belly: '#f4faff', fin: '#163663', accent: '#75d5ff' },
    shape: 'swordfish',
    blurb: 'Mythic silver-cobalt billfish with a towering crescent dorsal sail.',
  },
  {
    id: 'coelacanth',
    name: 'Abyssal Coelacanth',
    rarity: 'Mythic',
    spots: ['trench'],
    phases: ['breeze', 'tradewind'],
    minDepth: 21,
    maxDepth: 34,
    baseWeight: 16.4,
    weightSpan: 12.5,
    baseValue: 340,
    strength: 2.05,
    palette: { body: '#1e426e', belly: '#9ec4e6', fin: '#122a47', accent: '#ffd978' },
    shape: 'coelacanth',
    blurb: 'Living fossil of the azure trench gilded with ancient ivory spots.',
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
  w *= species.spots.includes(spotId) ? 3.5 : 0.25;
  w *= species.phases.includes(phaseId) ? 2.2 : 0.6;

  if (lureDepth >= species.minDepth && lureDepth <= species.maxDepth) {
    w *= 2.9;
  } else {
    const dist = lureDepth < species.minDepth ? species.minDepth - lureDepth : lureDepth - species.maxDepth;
    w *= Math.max(0.08, Math.exp(-dist * 0.24));
  }

  if (lure.id === 'feather' && species.minDepth <= 6) w *= 1.5;
  if (lure.id === 'sinker' && species.maxDepth >= 18) w *= 1.75;
  if (lure.id === 'spoon' && (species.rarity === 'Rare' || species.rarity === 'Mythic')) w *= 1.9;

  return w;
}

export function rollFishSample(rng, species) {
  const factor = Math.pow(rng.next(), 0.72);
  const weight = Number((species.baseWeight + factor * species.weightSpan).toFixed(2));
  const length = Math.round(28 + weight * 7.8 + rng.range(-3, 6));
  const value = Math.round(species.baseValue * (0.85 + factor * 0.68));
  return { species, weight, length, value };
}
