// Canvas 2D scene orchestrator composing sky-water, reef-biome, boat-angler, fish-sprites, and tension-hud.

import { drawCastArcPreview, drawDriftboatAndAngler, drawLineAndLure } from './boat-angler.js';
import { drawSpeciesShape } from './fish-sprites.js';
import { STATE, WORLD } from './physics.js';
import { drawSeafloorAndEcosystem } from './reef-biome.js';
import {
  drawCurrentRibbonsAndThermocline,
  drawSkyAndHeadland,
  drawSonarPings,
  drawWaterAndCaustics,
  drawWaterMarginTicks,
} from './sky-water.js';
import { drawHorizonIndicators } from './tension-hud.js';

export class ReefRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(sim, spot, phase, gear, time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);

    drawSkyAndHeadland(ctx, spot, phase, time);
    drawWaterAndCaustics(ctx, spot, phase, time);
    drawSonarPings(ctx, sim, time);
    drawCurrentRibbonsAndThermocline(ctx, spot, phase, time);
    drawSeafloorAndEcosystem(ctx, spot, time);

    for (const fish of sim.school) {
      drawSpeciesShape(ctx, fish.species, fish.x, fish.y, fish.facing, fish.scale, time + fish.phaseOffset, 0.94);
    }

    drawWaterMarginTicks(ctx, spot, phase);
    drawDriftboatAndAngler(ctx, sim, gear, time);

    if (sim.state === STATE.CHARGING) {
      drawCastArcPreview(ctx, sim, gear, time);
    }
    if (sim.state !== STATE.IDLE && sim.state !== STATE.CHARGING) {
      drawLineAndLure(ctx, sim, gear, time);
    }
    if (sim.hooked && (sim.state === STATE.REELING || sim.state === STATE.CAUGHT)) {
      this.drawHookedFish(ctx, sim, time);
    }

    this.drawParticles(ctx, sim.particles);
    drawHorizonIndicators(ctx, sim, spot, time);
  }

  drawHookedFish(ctx, sim, time) {
    const f = sim.hooked;
    const thrash = f.surgeMode === 'surge' ? Math.sin(time * 24) * 0.2 : Math.sin(time * 6) * 0.05;
    const scale = 1.32 + Math.min(0.75, f.weight * 0.035);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(thrash);
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 58);
    aura.addColorStop(0, 'rgba(255, 240, 165, 0.42)');
    aura.addColorStop(1, 'rgba(255, 240, 165, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fill();
    drawSpeciesShape(ctx, f.species, 0, 0, f.facing, scale, time * 2.4, 1.0);
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    ctx.save();
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
