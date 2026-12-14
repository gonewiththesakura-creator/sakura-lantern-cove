// Sunlit reef spots, time-of-day sky/water moods, and 10 anatomical pelagic/reef species.

export const SPOTS = [
  {
    id: 'shoals',
    name: 'Sunglass Shoals',
    subtitle: 'Lighthouse headland & bright coral shelf',
    maxDepth: 16,
    thermoclineDepth: 9,
    currentKnots: 0.6,
    defaultPhase: 'noon',
    headlandType: 'lighthouse',
    sandColor: '#dcc796',
    sandShade: '#b89f6d',
    kelpDensity: 0.9,
  },
  {
    id: 'dropoff',
    name: 'Cerulean Drop-Off',
    subtitle: 'Basalt sea-arch cliff & thermocline wall',
    maxDepth: 25,
    thermoclineDepth: 14,
    currentKnots: 1.4,
    defaultPhase: 'sunset',
    headlandType: 'arch',
    sandColor: '#8eb1b8',
    sandShade: '#5b8291',
    kelpDensity: 0.65,
  },
  {
    id: 'trench',
    name: 'Azure Trench',
    subtitle: 'Volcanic spire & deep bioluminescent abyss',
    maxDepth: 34,
    thermoclineDepth: 16,
    currentKnots: -1.1,
    defaultPhase: 'twilight',
    headlandType: 'spire',
    sandColor: '#456880',
    sandShade: '#284259',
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
    sunGlow: 'rgba(255, 240, 175, 0.44)',
    sunY: 118,
    shimmerColor: '255, 248, 205',
    waterSurface: '#2dc2d4',
    waterMid: '#1378a6',
    waterDeep: '#093861',
    beamAlpha: 0.22,
    cloudAlpha: 0.92,
    starAlpha: 0,
    currentMult: 0.9,
    biteBonus: 1.08,
  },
  {
    id: 'sunset',
    name: 'Golden Sunset',
    skyTop: '#2b3b75',
    skyMid: '#c4635c',
    skyHorizon: '#ffd285',
    sunColor: '#ffe694',
    sunGlow: 'rgba(255, 178, 86, 0.56)',
    sunY: 184,
    shimmerColor: '255, 206, 118',
    waterSurface: '#1f99ad',
    waterMid: '#0f5d87',
    waterDeep: '#06264a',
    beamAlpha: 0.18,
    cloudAlpha: 0.78,
    starAlpha: 0.12,
    currentMult: 1.4,
    biteBonus: 1.18,
  },
  {
    id: 'twilight',
    name: 'Starlit Twilight',
    skyTop: '#0d1b3d',
    skyMid: '#1c4070',
    skyHorizon: '#3c7196',
    sunColor: '#edf5ff',
    sunGlow: 'rgba(182, 224, 255, 0.36)',
    sunY: 114,
    shimmerColor: '214, 238, 255',
    waterSurface: '#1c7d9e',
    waterMid: '#0d4a73',
    waterDeep: '#041c38',
    beamAlpha: 0.14,
    cloudAlpha: 0.42,
    starAlpha: 0.85,
    currentMult: 0.85,
    biteBonus: 1.14,
  },
];

export const SPECIES = [
  {
    id: 'parrotfish',
    name: 'Reef Parrotfish',
    rarity: 'Common',
    spots: ['shoals', 'dropoff'],
    phases: ['noon', 'sunset'],
    minDepth: 2,
    maxDepth: 11,
    baseWeight: 1.8,
    weightSpan: 2.1,
    baseValue: 26,
    strength: 0.82,
    palette: { body: '#27b8b0', belly: '#b5f5ec', fin: '#f27298', accent: '#ffd366' },
    shape: 'parrot',
    blurb: 'Vibrant turquoise-and-rose reef grazer with a curved coral beak.',
  },
  {
    id: 'snapper',
    name: 'Sunburst Snapper',
    rarity: 'Common',
    spots: ['shoals', 'dropoff', 'trench'],
    phases: ['noon', 'sunset', 'twilight'],
    minDepth: 3,
    maxDepth: 15,
    baseWeight: 2.4,
    weightSpan: 2.8,
    baseValue: 32,
    strength: 0.94,
    palette: { body: '#f06449', belly: '#ffe7c7', fin: '#f7b74d', accent: '#ffda75' },
    shape: 'snapper',
    blurb: 'Sloped-snout crimson snapper striped with bright gold lateral bands.',
  },
  {
    id: 'lionfish',
    name: 'Crown Lionfish',
    rarity: 'Common',
    spots: ['shoals', 'dropoff'],
    phases: ['noon', 'twilight'],
    minDepth: 5,
    maxDepth: 16,
    baseWeight: 1.3,
    weightSpan: 1.4,
    baseValue: 38,
    strength: 0.9,
    palette: { body: '#d93d3d', belly: '#fff1e0', fin: '#f7c5b4', accent: '#7a1919' },
    shape: 'lionfish',
    blurb: 'Zebra-banded reef hunter fanning ornate venomous dorsal & pectoral plumes.',
  },
  {
    id: 'grouper',
    name: 'Coral Grouper',
    rarity: 'Uncommon',
    spots: ['shoals', 'dropoff'],
    phases: ['noon', 'sunset', 'twilight'],
    minDepth: 7,
    maxDepth: 20,
    baseWeight: 4.5,
    weightSpan: 4.8,
    baseValue: 64,
    strength: 1.24,
    palette: { body: '#2d8a68', belly: '#d7f2dc', fin: '#1d5e47', accent: '#ff8e5e' },
    shape: 'grouper',
    blurb: 'Stout broad-jawed ambush predator with tangerine spots & paddle tail.',
  },
  {
    id: 'trevally',
    name: 'Bluefin Trevally',
    rarity: 'Uncommon',
    spots: ['dropoff', 'shoals', 'trench'],
    phases: ['sunset', 'noon'],
    minDepth: 5,
    maxDepth: 19,
    baseWeight: 5.2,
    weightSpan: 5.6,
    baseValue: 78,
    strength: 1.38,
    palette: { body: '#7fb3d5', belly: '#f2f9ff', fin: '#1c7ed6', accent: '#56e3ff' },
    shape: 'trevally',
    blurb: 'High-shouldered silver jack with electric-cobalt fins & forked tail.',
  },
  {
    id: 'mahimahi',
    name: 'Golden Mahi-Mahi',
    rarity: 'Rare',
    spots: ['dropoff', 'shoals', 'trench'],
    phases: ['noon', 'sunset'],
    minDepth: 4,
    maxDepth: 18,
    baseWeight: 7.4,
    weightSpan: 8.4,
    baseValue: 138,
    strength: 1.56,
    palette: { body: '#2bb88a', belly: '#ffe366', fin: '#2176d2', accent: '#f9d423' },
    shape: 'mahimahi',
    blurb: 'Steep blunt-headed emerald-gold jumper with flowing turquoise dorsal crest.',
  },
  {
    id: 'eagleray',
    name: 'Spotted Eagle Ray',
    rarity: 'Rare',
    spots: ['dropoff', 'trench'],
    phases: ['sunset', 'twilight'],
    minDepth: 11,
    maxDepth: 25,
    baseWeight: 9.8,
    weightSpan: 9.2,
    baseValue: 155,
    strength: 1.5,
    palette: { body: '#1f4478', belly: '#edf6ff', fin: '#142c52', accent: '#ffffff' },
    shape: 'eagleray',
    blurb: 'Broad diamond-winged indigo glider dappled with white rings & whip tail.',
  },
  {
    id: 'manta',
    name: 'Giant Manta',
    rarity: 'Rare',
    spots: ['trench', 'dropoff'],
    phases: ['twilight', 'sunset'],
    minDepth: 14,
    maxDepth: 30,
    baseWeight: 15.2,
    weightSpan: 14.0,
    baseValue: 195,
    strength: 1.72,
    palette: { body: '#163252', belly: '#eef7ff', fin: '#0e2238', accent: '#7ce2ff' },
    shape: 'manta',
    blurb: 'Soaring triangular oceanic ray with distinctive forward cephalic lobes.',
  },
  {
    id: 'swordfish',
    name: 'Regal Swordfish',
    rarity: 'Mythic',
    spots: ['dropoff', 'trench'],
    phases: ['sunset', 'noon', 'twilight'],
    minDepth: 13,
    maxDepth: 32,
    baseWeight: 19.6,
    weightSpan: 18.0,
    baseValue: 310,
    strength: 1.98,
    palette: { body: '#275796', belly: '#f4faff', fin: '#163663', accent: '#75d5ff' },
    shape: 'swordfish',
    blurb: 'Mythic cobalt billfish with sharp rostrum & towering sickle dorsal sail.',
  },
  {
    id: 'coelacanth',
    name: 'Abyssal Coelacanth',
    rarity: 'Mythic',
    spots: ['trench'],
    phases: ['twilight', 'sunset'],
    minDepth: 21,
    maxDepth: 34,
    baseWeight: 16.4,
    weightSpan: 12.5,
    baseValue: 340,
    strength: 2.05,
    palette: { body: '#1e426e', belly: '#9ec4e6', fin: '#122a47', accent: '#ffd978' },
    shape: 'coelacanth',
    blurb: 'Armored deep-trench relic with fleshy lobed fins & glowing ivory spots.',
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
