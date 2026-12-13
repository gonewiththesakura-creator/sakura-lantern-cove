// Core game simulation, input controller, progression state, and deterministic shot staging.

import { CoveAudio } from './audio.js';
import { getGearSet, LINES, LURES, RODS } from './gear.js';
import {
  computeRodTip,
  createAmbientSchool,
  depthToY,
  pickTargetFish,
  startCast,
  STATE,
  updateAmbientSchool,
  WORLD,
  yToDepth,
} from './physics.js';
import { CoveRenderer } from './renderer.js';
import { SeededRng } from './rng.js';
import { getPhaseById, getSpeciesById, getSpotById, PHASES, rollFishSample, SPOTS } from './species.js';
import { CoveUI } from './ui.js';

export class LanternCoveGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new CoveRenderer(canvas);
    this.audio = new CoveAudio();

    const params = new URLSearchParams(window.location.search);
    const seedParam = Number(params.get('seed')) || 42;
    this.shotParam = params.get('shot');
    this.rng = new SeededRng(seedParam);

    this.spotId = 'pier';
    this.phaseId = 'dusk';
    this.time = 0;
    this.holdingAction = false;
    this.holdingUp = false;
    this.holdingDown = false;
    this.frozenForShot = false;

    this.profile = {
      coins: 95,
      dayWorth: 0,
      catchCount: 0,
      owned: {
        rod: ['bamboo'],
        line: ['silk'],
        lure: ['bobber'],
      },
      equipped: {
        rod: 'bamboo',
        line: 'silk',
        lure: 'bobber',
      },
      bestWeights: {},
      speciesCounts: {},
      recentCatches: [],
    };

    this.sim = {
      state: STATE.IDLE,
      charge: 0,
      chargeDir: 1,
      castStartX: 0,
      castStartY: 0,
      castTargetX: 520,
      castFlightT: 0,
      castFlightDuration: 0.7,
      lure: { x: 400, y: 260, depth: 0, targetDepth: 7 },
      rodBend: 0,
      tension: 0,
      nibbleTimer: 0,
      biteTimer: 0,
      resetTimer: 0,
      hooked: null,
      school: [],
      particles: [],
    };

    this.ui = new CoveUI({
      onSelectSpot: (id) => this.setSpot(id),
      onCyclePhase: () => this.cyclePhase(),
      onGearAction: (cat, id) => this.handleGearAction(cat, id),
      onToggleMute: () => this.audio.toggleMute(),
      getProfile: () => this.profile,
    });

    this.bindInputs();
    this.refreshSchool();

    if (this.shotParam) {
      this.stageScreenshotScene(this.shotParam);
    }

    this.ui.updateHud(this.profile, this.spotId, this.phaseId);
    this.lastFrameAt = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  bindInputs() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || this.ui.activeModal) return;
      this.audio.ensureContext();
      this.onActionPress();
    });

    window.addEventListener('pointerup', () => {
      if (this.holdingAction) this.onActionRelease();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (this.ui.activeModal) {
          this.ui.closeModal();
          return;
        }
      }
      if (e.code === 'KeyB') {
        this.ui.toggleModal('shop', this.profile);
        return;
      }
      if (e.code === 'KeyJ') {
        this.ui.toggleModal('journal', this.profile);
        return;
      }
      if (e.code === 'KeyT') {
        this.cyclePhase();
        return;
      }
      if (e.code === 'Digit1') {
        this.setSpot('pier');
        return;
      }
      if (e.code === 'Digit2') {
        this.setSpot('reef');
        return;
      }
      if (e.code === 'Digit3') {
        this.setSpot('trench');
        return;
      }
      if (e.code === 'KeyM') {
        const muted = this.audio.toggleMute();
        document.getElementById('mute-btn').textContent = muted ? '🔇' : '🔊';
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.holdingDown = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.holdingUp = true;

      if (e.code === 'Space' && !e.repeat && !this.ui.activeModal) {
        e.preventDefault();
        this.audio.ensureContext();
        this.onActionPress();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.holdingDown = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.holdingUp = false;
      if (e.code === 'Space' && this.holdingAction) {
        this.onActionRelease();
      }
    });
  }

  onActionPress() {
    this.frozenForShot = false;
    this.holdingAction = true;
    const gear = getGearSet(this.profile.equipped);

    if (this.sim.state === STATE.IDLE || this.sim.state === STATE.CAUGHT || this.sim.state === STATE.SNAPPED) {
      this.ui.hideCatchToast();
      this.sim.state = STATE.CHARGING;
      this.sim.charge = 0.15;
      this.sim.chargeDir = 1;
    } else if (this.sim.state === STATE.BITE) {
      const spot = getSpotById(this.spotId);
      const phase = getPhaseById(this.phaseId);
      this.sim.hooked = pickTargetFish(this.sim, spot, phase, gear, this.rng);
      this.sim.state = STATE.REELING;
      this.sim.tension = 0.28;
      this.spawnSplash(this.sim.lure.x, WORLD.waterlineY + 2, 12, '#d8f4ff');
      this.audio.playSplash();
    }
  }

  onActionRelease() {
    this.holdingAction = false;
    if (this.sim.state === STATE.CHARGING) {
      const gear = getGearSet(this.profile.equipped);
      startCast(this.sim, gear);
      this.audio.playCast();
    }
  }

  setSpot(spotId) {
    if (this.sim.state === STATE.REELING) return;
    this.spotId = spotId;
    const spot = getSpotById(spotId);
    this.phaseId = spot.defaultPhase;
    this.sim.state = STATE.IDLE;
    this.sim.hooked = null;
    this.sim.rodBend = 0;
    this.refreshSchool();
    this.ui.updateHud(this.profile, this.spotId, this.phaseId);
  }

  cyclePhase() {
    const idx = PHASES.findIndex((p) => p.id === this.phaseId);
    this.phaseId = PHASES[(idx + 1) % PHASES.length].id;
    this.refreshSchool();
    this.ui.updateHud(this.profile, this.spotId, this.phaseId);
  }

  refreshSchool() {
    const spot = getSpotById(this.spotId);
    const phase = getPhaseById(this.phaseId);
    this.sim.school = createAmbientSchool(this.rng, spot, phase);
  }

  handleGearAction(category, itemId) {
    const list = category === 'rod' ? RODS : category === 'line' ? LINES : LURES;
    const item = list.find((entry) => entry.id === itemId);
    if (!item) return;
    if (this.profile.owned[category].includes(itemId)) {
      this.profile.equipped[category] = itemId;
    } else if (this.profile.coins >= item.cost) {
      this.profile.coins -= item.cost;
      this.profile.owned[category].push(itemId);
      this.profile.equipped[category] = itemId;
      this.audio.playBiteBell();
    }
    this.ui.updateHud(this.profile, this.spotId, this.phaseId);
  }

  spawnSplash(x, y, count, color) {
    for (let i = 0; i < count; i += 1) {
      this.sim.particles.push({
        x: x + this.rng.range(-8, 8),
        y,
        vx: this.rng.range(-65, 65),
        vy: this.rng.range(-120, -25),
        size: this.rng.range(2, 4.2),
        life: this.rng.range(0.35, 0.7),
        maxLife: 0.7,
        color,
      });
    }
  }

  update(dt) {
    const spot = getSpotById(this.spotId);
    const phase = getPhaseById(this.phaseId);
    const gear = getGearSet(this.profile.equipped);

    this.time += dt;
    updateAmbientSchool(this.sim.school, dt, this.time, spot);

    // Update particles
    for (let i = this.sim.particles.length - 1; i >= 0; i -= 1) {
      const p = this.sim.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) this.sim.particles.splice(i, 1);
    }

    if (this.frozenForShot) return;

    if (this.sim.state === STATE.CHARGING) {
      this.sim.charge += this.sim.chargeDir * dt * 1.15;
      if (this.sim.charge >= 1) {
        this.sim.charge = 1;
        this.sim.chargeDir = -1;
      } else if (this.sim.charge <= 0.15) {
        this.sim.charge = 0.15;
        this.sim.chargeDir = 1;
      }
    } else if (this.sim.state === STATE.FLYING) {
      this.sim.castFlightT += dt;
      const u = Math.min(1, this.sim.castFlightT / this.sim.castFlightDuration);
      const lift = Math.sin(u * Math.PI) * 115;
      this.sim.lure.x = this.sim.castStartX + (this.sim.castTargetX - this.sim.castStartX) * u;
      this.sim.lure.y = this.sim.castStartY + (WORLD.waterlineY + 8 - this.sim.castStartY) * u - lift;
      if (u >= 1) {
        this.sim.state = STATE.SINKING;
        this.sim.lure.y = WORLD.waterlineY + 8;
        this.sim.lure.depth = 0.5;
        this.sim.nibbleTimer = this.rng.range(1.6, 3.4) / (gear.lure.biteSpeed * phase.biteBonus);
        this.spawnSplash(this.sim.lure.x, WORLD.waterlineY + 2, 10, '#e3f7ff');
        this.audio.playSplash();
      }
    } else if (this.sim.state === STATE.SINKING) {
      const maxAllowedDepth = Math.min(spot.maxDepth - 0.8, gear.line.maxDepth);
      let sinkSpeed = gear.lure.sinkRate;
      if (this.holdingDown) sinkSpeed *= 1.85;
      if (this.holdingUp) sinkSpeed = -3.4;

      this.sim.lure.depth = Math.max(1.2, Math.min(maxAllowedDepth, this.sim.lure.depth + sinkSpeed * dt));
      this.sim.lure.y = depthToY(this.sim.lure.depth, spot.maxDepth);
      this.sim.rodBend = 0.14;

      this.sim.nibbleTimer -= dt;
      if (this.sim.nibbleTimer <= 0) {
        this.sim.state = STATE.NIBBLING;
        this.sim.nibbleTimer = this.rng.range(0.55, 1.1);
      }
    } else if (this.sim.state === STATE.NIBBLING) {
      this.sim.lure.y += Math.sin(this.time * 18) * 0.45;
      this.sim.nibbleTimer -= dt;
      if (this.sim.nibbleTimer <= 0) {
        this.sim.state = STATE.BITE;
        this.sim.biteTimer = 1.45;
        this.sim.rodBend = 0.42;
        this.audio.playBiteBell();
      }
    } else if (this.sim.state === STATE.BITE) {
      this.sim.lure.y += Math.sin(this.time * 28) * 1.1;
      this.sim.biteTimer -= dt;
      if (this.sim.biteTimer <= 0) {
        this.sim.state = STATE.SINKING;
        this.sim.nibbleTimer = this.rng.range(1.5, 3.0);
        this.sim.rodBend = 0.14;
      }
    } else if (this.sim.state === STATE.REELING && this.sim.hooked) {
      this.stepReelBattle(dt, spot, gear);
    } else if (this.sim.state === STATE.CAUGHT || this.sim.state === STATE.SNAPPED) {
      this.sim.resetTimer -= dt;
      if (this.sim.resetTimer <= 0) {
        this.sim.state = STATE.IDLE;
        this.sim.hooked = null;
        this.sim.rodBend = 0;
      }
    }
  }

  stepReelBattle(dt, spot, gear) {
    const fish = this.sim.hooked;
    fish.modeTimer -= dt;
    if (fish.modeTimer <= 0) {
      if (fish.surgeMode === 'glide') {
        fish.surgeMode = 'surge';
        fish.modeTimer = this.rng.range(0.95, 1.65);
      } else {
        fish.surgeMode = 'glide';
        fish.modeTimer = this.rng.range(1.3, 2.3);
      }
    }

    const resistance = fish.species.strength / gear.line.breakStrength;
    const sweet = gear.rod.tensionSweetBonus;

    if (fish.surgeMode === 'surge') {
      fish.facing = 1;
      if (this.holdingAction) {
        this.sim.tension += dt * (0.62 * resistance - sweet * 0.25);
        fish.distance += dt * 16;
        this.audio.playReelTick(this.sim.tension);
      } else {
        this.sim.tension -= dt * (0.42 + sweet * 0.2);
        fish.distance += dt * 32;
      }
      if (this.rng.next() < 0.25) {
        this.spawnSplash(fish.x, Math.max(WORLD.waterlineY + 14, fish.y), 1, 'rgba(205, 244, 255, 0.75)');
      }
    } else {
      fish.facing = -1;
      if (this.holdingAction) {
        this.sim.tension += dt * (0.18 * resistance - sweet * 0.08);
        fish.distance -= dt * 165 * gear.rod.reelPower;
        this.audio.playReelTick(this.sim.tension);
      } else {
        this.sim.tension -= dt * 0.48;
        fish.distance += dt * 8;
      }
    }

    this.sim.tension = Math.max(0.05, this.sim.tension);
    fish.distance = Math.min(fish.maxDistance + 80, fish.distance);
    this.sim.rodBend = 0.22 + this.sim.tension * 0.65;

    // Position hooked fish along pull line toward pier
    const frac = Math.max(0, Math.min(1.15, fish.distance / Math.max(1, fish.maxDistance)));
    const anchorX = WORLD.pierRightX + 36;
    const anchorY = WORLD.waterlineY + 24;
    fish.x = anchorX + (this.sim.lure.x - anchorX) * frac;
    fish.y = Math.min(
      WORLD.height - 62,
      Math.max(WORLD.waterlineY + 22, anchorY + (this.sim.lure.y - anchorY) * frac + Math.sin(this.time * 7) * 6)
    );

    if (this.sim.tension >= 1.0) {
      this.sim.state = STATE.SNAPPED;
      this.sim.resetTimer = 1.6;
      this.sim.hooked = null;
      this.sim.rodBend = 0;
      this.audio.playSnap();
      return;
    }

    if (fish.distance <= 22) {
      this.landCatch(fish, spot);
    }
  }

  landCatch(fish, spot) {
    const phase = getPhaseById(this.phaseId);
    const prevBest = this.profile.bestWeights[fish.species.id] || 0;
    const isRecord = fish.weight > prevBest;
    if (isRecord) this.profile.bestWeights[fish.species.id] = fish.weight;
    this.profile.speciesCounts[fish.species.id] = (this.profile.speciesCounts[fish.species.id] || 0) + 1;
    this.profile.catchCount += 1;
    this.profile.dayWorth += fish.value;
    this.profile.coins += fish.value;

    const record = {
      species: fish.species,
      weight: fish.weight,
      length: fish.length,
      value: fish.value,
      spotName: spot.name,
      phaseName: phase.name,
    };
    this.profile.recentCatches.unshift(record);
    this.ui.showCatchToast(record, isRecord);
    this.ui.updateHud(this.profile, this.spotId, this.phaseId);
    this.spawnSplash(WORLD.pierRightX + 44, WORLD.waterlineY + 4, 16, '#ffe59c');
    this.audio.playCatchFanfare(fish.species.rarity === 'Rare' || fish.species.rarity === 'Mythic');

    this.sim.state = STATE.CAUGHT;
    this.sim.resetTimer = 2.1;
    this.sim.rodBend = 0.1;
  }

  seedCatchHistory(entries) {
    for (const entry of entries) {
      const species = getSpeciesById(entry.speciesId);
      const sample = rollFishSample(this.rng, species);
      const weight = entry.weight ?? sample.weight;
      const value = entry.value ?? sample.value;
      const length = Math.round(24 + weight * 8.5);
      this.profile.catchCount += 1;
      this.profile.dayWorth += value;
      this.profile.coins += value;
      this.profile.speciesCounts[species.id] = (this.profile.speciesCounts[species.id] || 0) + 1;
      if (weight > (this.profile.bestWeights[species.id] || 0)) {
        this.profile.bestWeights[species.id] = weight;
      }
      this.profile.recentCatches.unshift({
        species,
        weight,
        length,
        value,
        spotName: entry.spotName,
        phaseName: entry.phaseName,
      });
    }
  }

  stageScreenshotScene(shotName) {
    this.frozenForShot = true;
    this.time = 3.2;

    if (shotName === 'battle') {
      this.spotId = 'pier';
      this.phaseId = 'dusk';
      this.refreshSchool();
      this.seedCatchHistory([
        { speciesId: 'trout', weight: 2.35, value: 31, spotName: 'Lantern Pier', phaseName: 'Golden Dusk' },
        { speciesId: 'needlefish', weight: 1.48, value: 34, spotName: 'Lantern Pier', phaseName: 'Golden Dusk' },
        { speciesId: 'bream', weight: 6.12, value: 129, spotName: 'Shrine Reef', phaseName: 'Dawn Mist' },
      ]);
      const koi = getSpeciesById('koi');
      this.sim.state = STATE.REELING;
      this.sim.lure.x = 760;
      this.sim.lure.y = 485;
      this.sim.tension = 0.44;
      this.sim.rodBend = 0.62;
      this.sim.hooked = {
        species: koi,
        weight: 5.84,
        length: 74,
        value: 89,
        x: 690,
        y: 455,
        facing: -1,
        distance: 210,
        maxDistance: 520,
        surgeMode: 'glide',
        modeTimer: 1.4,
      };
      this.spawnSplash(540, WORLD.waterlineY + 2, 16, '#ffe5a3');
      this.spawnSplash(675, 452, 8, '#aef4ff');
    } else if (shotName === 'bite') {
      this.spotId = 'reef';
      this.phaseId = 'starlit';
      this.profile.equipped = { rod: 'ashwood', line: 'braided', lure: 'spoon' };
      this.profile.owned = { rod: ['bamboo', 'ashwood'], line: ['silk', 'braided'], lure: ['bobber', 'spoon'] };
      this.refreshSchool();
      this.seedCatchHistory([
        { speciesId: 'snapper', weight: 5.4, value: 82, spotName: 'Shrine Reef', phaseName: 'Starlit Tide' },
        { speciesId: 'jelly', weight: 3.15, value: 142, spotName: 'Shrine Reef', phaseName: 'Starlit Tide' },
      ]);
      this.sim.state = STATE.BITE;
      this.sim.lure.x = 740;
      this.sim.lure.depth = 14.5;
      this.sim.lure.y = depthToY(14.5, getSpotById('reef').maxDepth);
      this.sim.rodBend = 0.46;
      // Place an eager Crimson Snapper swimming right up to strike the Moonlit Spoon
      const snapper = this.sim.school.find((f) => f.species.id === 'snapper') || this.sim.school[0];
      if (snapper) {
        snapper.species = getSpeciesById('snapper');
        snapper.x = this.sim.lure.x + 36;
        snapper.baseY = this.sim.lure.y + 2;
        snapper.y = snapper.baseY;
        snapper.facing = -1;
        snapper.scale = 1.12;
      }
      this.spawnSplash(535, WORLD.waterlineY + 2, 12, '#b6f2ff');
    } else if (shotName === 'shop') {
      this.spotId = 'pier';
      this.phaseId = 'dusk';
      this.refreshSchool();
      this.seedCatchHistory([
        { speciesId: 'trout', weight: 2.1, value: 28, spotName: 'Lantern Pier', phaseName: 'Golden Dusk' },
        { speciesId: 'koi', weight: 4.9, value: 78, spotName: 'Lantern Pier', phaseName: 'Golden Dusk' },
        { speciesId: 'sturgeon', weight: 10.6, value: 180, spotName: 'Shrine Reef', phaseName: 'Starlit Tide' },
      ]);
      this.profile.coins = 286;
      this.profile.equipped = { rod: 'ashwood', line: 'silk', lure: 'bobber' };
      this.profile.owned = { rod: ['bamboo', 'ashwood'], line: ['silk'], lure: ['bobber'] };
      this.ui.openModal('shop', this.profile);
    } else if (shotName === 'journal') {
      this.spotId = 'trench';
      this.phaseId = 'dawn';
      this.refreshSchool();
      this.seedCatchHistory([
        { speciesId: 'trout', weight: 2.45, value: 32, spotName: 'Lantern Pier', phaseName: 'Golden Dusk' },
        { speciesId: 'catfish', weight: 4.82, value: 46, spotName: 'Lantern Pier', phaseName: 'Golden Dusk' },
        { speciesId: 'koi', weight: 5.84, value: 89, spotName: 'Lantern Pier', phaseName: 'Golden Dusk' },
        { speciesId: 'snapper', weight: 6.1, value: 92, spotName: 'Shrine Reef', phaseName: 'Starlit Tide' },
        { speciesId: 'sturgeon', weight: 12.4, value: 188, spotName: 'Abyssal Trench', phaseName: 'Dawn Mist' },
        { speciesId: 'oarfish', weight: 22.8, value: 365, spotName: 'Abyssal Trench', phaseName: 'Dawn Mist' },
      ]);
      this.ui.openModal('journal', this.profile);
    }
  }

  loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameAt) / 1000));
    this.lastFrameAt = now;
    this.update(dt);
    const spot = getSpotById(this.spotId);
    const phase = getPhaseById(this.phaseId);
    const gear = getGearSet(this.profile.equipped);
    this.renderer.render(this.sim, spot, phase, gear, this.time);
    requestAnimationFrame((ts) => this.loop(ts));
  }
}
