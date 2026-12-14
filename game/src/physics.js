// Physics, driftboat wave motion, underwater current drift, thermocline mapping, and reel battle.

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
  boatCenterX: 162,
  boatRightX: 254,
};

export function getBoatPose(time) {
  const bob = Math.sin(time * 1.9) * 3.2;
  const tilt = Math.sin(time * 1.45 + 0.6) * 0.025;
  return {
    x: WORLD.boatCenterX,
    y: WORLD.waterlineY - 8 + bob,
    tilt,
  };
}

export function computeRodTip(rodBend, time = 0) {
  const boat = getBoatPose(time);
  const baseX = boat.x + 34;
  const baseY = boat.y - 34;
  const tipX = baseX + 94 - rodBend * 16;
  const tipY = baseY - 70 + rodBend * 46;
  return { baseX, baseY, x: tipX, y: tipY };
}

export function depthToY(depthMeters, spotMaxDepth) {
  const usableHeight = WORLD.height - WORLD.waterlineY - 54;
  const ratio = Math.min(1, Math.max(0, depthMeters / Math.max(12, spotMaxDepth)));
  return WORLD.waterlineY + 18 + ratio * usableHeight;
}

export function createAmbientSchool(rng, spot, phase) {
  const list = [];
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    const depth = rng.range(2.0, spot.maxDepth * 0.9);
    const dummyLure = { id: 'feather' };
    const spec = rng.pickWeighted(SPECIES, (s) => computeSpawnWeight(s, spot.id, phase.id, depth, dummyLure));
    const facing = rng.next() < 0.5 ? 1 : -1;
    const x = rng.range(WORLD.boatRightX + 90, WORLD.width - 140);
    const y = depthToY(Math.min(Math.max(depth, spec.minDepth), Math.min(spec.maxDepth, spot.maxDepth - 1)), spot.maxDepth);
    list.push({
      id: i + 1,
      species: spec,
      x,
      y,
      baseY: y,
      vx: facing * rng.range(18, 42),
      facing,
      phaseOffset: rng.range(0, Math.PI * 2),
      scale: 0.78 + Math.min(0.62, spec.baseWeight * 0.042),
    });
  }
  return list;
}

export function updateAmbientSchool(school, dt, time) {
  for (const fish of school) {
    fish.x += fish.vx * dt;
    fish.y = fish.baseY + Math.sin(time * 2.0 + fish.phaseOffset) * 5;
    if (fish.x < WORLD.boatRightX + 70) {
      fish.x = WORLD.boatRightX + 70;
      fish.vx = Math.abs(fish.vx);
      fish.facing = 1;
    } else if (fish.x > WORLD.width - 135) {
      fish.x = WORLD.width - 135;
      fish.vx = -Math.abs(fish.vx);
      fish.facing = -1;
    }
    if (fish.baseY > WORLD.height - 58) fish.baseY = WORLD.height - 58;
  }
}

export function startCast(sim, gear, time) {
  const power = Math.max(0.2, Math.min(1, sim.charge));
  const tip = computeRodTip(0, time);
  const reachX = WORLD.boatRightX + 145 + power * 635 * Math.min(1.22, gear.rod.castPower);
  sim.state = STATE.FLYING;
  sim.castStartX = tip.x;
  sim.castStartY = tip.y;
  sim.castTargetX = Math.min(WORLD.width - 105, reachX);
  sim.castFlightT = 0;
  sim.castFlightDuration = 0.52 + power * 0.34;
  sim.lure.x = tip.x;
  sim.lure.y = tip.y;
  sim.lure.depth = 0;
  sim.tension = 0;
  sim.rodBend = 0.08;
  sim.biteTimer = 0;
  sim.nibbleTimer = 0;
  sim.hooked = null;
}

export function pickTargetFish(sim, spot, phase, gear, rng) {
  const chosenSpecies = rng.pickWeighted(SPECIES, (s) =>
    computeSpawnWeight(s, spot.id, phase.id, sim.lure.depth, gear.lure)
  );
  const sample = rollFishSample(rng, chosenSpecies);
  const dist = Math.hypot(sim.lure.x - WORLD.boatRightX, sim.lure.y - WORLD.waterlineY);
  return {
    ...sample,
    x: sim.lure.x,
    y: sim.lure.y,
    facing: -1,
    distance: dist,
    maxDistance: dist,
    surgeMode: 'glide',
    modeTimer: 1.5,
  };
}
