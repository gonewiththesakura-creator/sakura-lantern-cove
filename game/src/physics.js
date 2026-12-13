// Physics & state machine for casting, lure sink, fish inspection/bite, and surge-vs-glide reeling.

import { computeSpawnWeight, rollFishSample, SPECIES } from './species.js';

export const STATE = {
  IDLE: 'idle',
  CHARGING: 'charging',
  FLYING: 'flying',
  SINKING: 'sinking',
  NIBBLING: 'nibbling',
  BITE: 'bite',
  REELING: 'reeling',
  CAUGHT: 'caught',
  SNAPPED: 'snapped',
};

export const WORLD = {
  width: 1280,
  height: 720,
  waterlineY: 256,
  pierRightX: 215,
  pierDeckY: 228,
  rodBaseX: 168,
  rodBaseY: 186,
};

export function depthToY(depthMeters, spotMaxDepth) {
  const usableHeight = WORLD.height - WORLD.waterlineY - 48;
  const ratio = Math.min(1, Math.max(0, depthMeters / Math.max(12, spotMaxDepth)));
  return WORLD.waterlineY + 18 + ratio * usableHeight;
}

export function yToDepth(y, spotMaxDepth) {
  const usableHeight = WORLD.height - WORLD.waterlineY - 48;
  const ratio = Math.min(1, Math.max(0, (y - (WORLD.waterlineY + 18)) / usableHeight));
  return ratio * Math.max(12, spotMaxDepth);
}

export function createAmbientSchool(rng, spot, phase) {
  const list = [];
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    const depth = rng.range(1.8, spot.maxDepth * 0.92);
    const dummyLure = { id: 'bobber' };
    const spec = rng.pickWeighted(SPECIES, (s) => computeSpawnWeight(s, spot.id, phase.id, depth, dummyLure));
    const facing = rng.next() < 0.5 ? 1 : -1;
    const x = rng.range(WORLD.pierRightX + 90, WORLD.width - 70);
    const y = depthToY(Math.min(Math.max(depth, spec.minDepth), Math.min(spec.maxDepth, spot.maxDepth - 1)), spot.maxDepth);
    list.push({
      id: i + 1,
      species: spec,
      x,
      y,
      baseY: y,
      vx: facing * rng.range(16, 38),
      facing,
      phaseOffset: rng.range(0, Math.PI * 2),
      scale: 0.72 + Math.min(0.65, spec.baseWeight * 0.055),
      interested: false,
    });
  }
  return list;
}

export function updateAmbientSchool(school, dt, time, spot) {
  for (const fish of school) {
    fish.x += fish.vx * dt;
    fish.y = fish.baseY + Math.sin(time * 1.8 + fish.phaseOffset) * 5;
    if (fish.x < WORLD.pierRightX + 65) {
      fish.x = WORLD.pierRightX + 65;
      fish.vx = Math.abs(fish.vx);
      fish.facing = 1;
    } else if (fish.x > WORLD.width - 55) {
      fish.x = WORLD.width - 55;
      fish.vx = -Math.abs(fish.vx);
      fish.facing = -1;
    }
    const maxY = WORLD.height - 54;
    if (fish.baseY > maxY) fish.baseY = maxY;
  }
}

export function computeRodTip(rodBend) {
  const tipX = WORLD.rodBaseX + 92 - rodBend * 14;
  const tipY = WORLD.rodBaseY - 72 + rodBend * 44;
  return { x: tipX, y: tipY };
}

export function startCast(sim, gear) {
  const power = Math.max(0.2, Math.min(1, sim.charge));
  const tip = computeRodTip(0);
  const reachX = WORLD.pierRightX + 140 + power * 660 * Math.min(1.22, gear.rod.castPower);
  const clampedTargetX = Math.min(WORLD.width - 95, reachX);
  sim.state = STATE.FLYING;
  sim.castStartX = tip.x;
  sim.castStartY = tip.y;
  sim.castTargetX = clampedTargetX;
  sim.castFlightT = 0;
  sim.castFlightDuration = 0.55 + power * 0.35;
  sim.lure.x = tip.x;
  sim.lure.y = tip.y;
  sim.lure.depth = 0;
  sim.tension = 0;
  sim.rodBend = 0.08;
  sim.biteTimer = 0;
  sim.nibbleTimer = 0;
  sim.hooked = null;
  sim.statusHint = 'Cast soaring over the cove...';
}

export function pickTargetFish(sim, spot, phase, gear, rng) {
  const depth = sim.lure.depth;
  const chosenSpecies = rng.pickWeighted(SPECIES, (s) =>
    computeSpawnWeight(s, spot.id, phase.id, depth, gear.lure)
  );
  const sample = rollFishSample(rng, chosenSpecies);
  return {
    ...sample,
    x: sim.lure.x,
    y: sim.lure.y,
    facing: -1,
    distance: Math.hypot(sim.lure.x - WORLD.pierRightX, sim.lure.y - WORLD.waterlineY),
    maxDistance: Math.hypot(sim.lure.x - WORLD.pierRightX, sim.lure.y - WORLD.waterlineY),
    surgeMode: 'glide', // 'glide' | 'surge'
    modeTimer: 1.5,
    thrashPhase: 0,
  };
}
