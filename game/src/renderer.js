// Sunlit high-contrast Canvas 2D renderer for Sunglass Reef: Driftboat, Current Ribbons & Weigh-Scale.

import { computeRodTip, depthToY, getBoatPose, STATE, WORLD } from './physics.js';

export class ReefRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(sim, spot, phase, gear, time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);

    this.drawSunlitSky(ctx, spot, phase, time);
    this.drawWaterAndCaustics(ctx, spot, phase, time);
    this.drawCurrentRibbonsAndThermocline(ctx, spot, phase, time);
    this.drawSeafloorAndCorals(ctx, spot, time);
    this.drawAmbientFish(ctx, sim.school, time);
    this.drawWaterTags(ctx, spot, phase);
    this.drawDriftboatAndAngler(ctx, sim, gear, time);

    if (sim.state === STATE.CHARGING) {
      this.drawCastArcPreview(ctx, sim, gear, time);
    }

    if (sim.state !== STATE.IDLE && sim.state !== STATE.CHARGING) {
      this.drawLineAndLure(ctx, sim, gear, time);
    }

    if (sim.hooked && (sim.state === STATE.REELING || sim.state === STATE.CAUGHT)) {
      this.drawHookedFish(ctx, sim, time);
    }

    this.drawParticles(ctx, sim.particles);
    this.drawSkyIndicators(ctx, sim, spot, time);
  }

  drawSunlitSky(ctx, spot, phase, time) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD.waterlineY);
    skyGrad.addColorStop(0, phase.skyTop);
    skyGrad.addColorStop(0.56, phase.skyMid);
    skyGrad.addColorStop(1, phase.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD.width, WORLD.waterlineY);

    // Bright tropical sun & warm halo
    const sunX = spot.id === 'shoals' ? 845 : spot.id === 'dropoff' ? 910 : 770;
    const sunY = 124;
    const halo = ctx.createRadialGradient(sunX, sunY, 14, sunX, sunY, 155);
    halo.addColorStop(0, phase.sunColor);
    halo.addColorStop(0.35, 'rgba(255, 240, 175, 0.42)');
    halo.addColorStop(1, 'rgba(255, 240, 175, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = phase.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 32, 0, Math.PI * 2);
    ctx.fill();

    // Crisp sunlit cumulus clouds
    this.drawCloud(ctx, 290 + Math.sin(time * 0.12) * 14, 112, 1.05, phase.cloudAlpha);
    this.drawCloud(ctx, 560 + Math.cos(time * 0.1) * 12, 96, 0.85, phase.cloudAlpha * 0.9);
    this.drawCloud(ctx, 1085 + Math.sin(time * 0.08) * 10, 102, 0.92, phase.cloudAlpha * 0.92);

    // Distant horizon island ridge
    ctx.fillStyle = '#5c91b8';
    ctx.beginPath();
    ctx.moveTo(0, WORLD.waterlineY);
    ctx.lineTo(0, 224);
    ctx.quadraticCurveTo(180, 198, 360, 226);
    ctx.quadraticCurveTo(540, 206, 720, 232);
    ctx.lineTo(720, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    // Painted limestone coastal cliff + red-and-white Coastal Lighthouse on right headland
    ctx.fillStyle = '#cbb38a';
    ctx.beginPath();
    ctx.moveTo(860, WORLD.waterlineY);
    ctx.lineTo(915, 214);
    ctx.lineTo(1045, 194);
    ctx.lineTo(1185, 186);
    ctx.lineTo(1280, 196);
    ctx.lineTo(1280, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    // Cliff highlight & lush green cap
    ctx.fillStyle = '#e8d4ae';
    ctx.beginPath();
    ctx.moveTo(915, 214);
    ctx.lineTo(1045, 194);
    ctx.lineTo(1030, WORLD.waterlineY);
    ctx.lineTo(860, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4f9c67';
    ctx.beginPath();
    ctx.moveTo(912, 215);
    ctx.quadraticCurveTo(1055, 182, 1280, 196);
    ctx.lineTo(1280, 206);
    ctx.quadraticCurveTo(1060, 195, 922, 222);
    ctx.closePath();
    ctx.fill();

    this.drawLighthouse(ctx, 1142, 189, time);
  }

  drawCloud(ctx, x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = `rgba(255, 252, 245, ${alpha})`;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.arc(24, -6, 26, 0, Math.PI * 2);
    ctx.arc(52, 0, 20, 0, Math.PI * 2);
    ctx.arc(26, 8, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawLighthouse(ctx, cx, baseY, time) {
    ctx.save();
    // Tower body (white base with red bands)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cx - 12, baseY);
    ctx.lineTo(cx - 7, baseY - 64);
    ctx.lineTo(cx + 7, baseY - 64);
    ctx.lineTo(cx + 12, baseY);
    ctx.closePath();
    ctx.fill();

    // Crisp red coastal stripes
    ctx.fillStyle = '#d93d35';
    ctx.beginPath();
    ctx.moveTo(cx - 10.5, baseY - 14);
    ctx.lineTo(cx - 9, baseY - 30);
    ctx.lineTo(cx + 9, baseY - 30);
    ctx.lineTo(cx + 10.5, baseY - 14);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - 8, baseY - 46);
    ctx.lineTo(cx - 7.2, baseY - 58);
    ctx.lineTo(cx + 7.2, baseY - 58);
    ctx.lineTo(cx + 8, baseY - 46);
    ctx.closePath();
    ctx.fill();

    // Gallery deck & lantern dome
    ctx.fillStyle = '#1f2b3d';
    ctx.fillRect(cx - 10, baseY - 67, 20, 4);
    ctx.fillStyle = '#ffe585';
    ctx.fillRect(cx - 5, baseY - 77, 10, 10);
    ctx.fillStyle = '#d93d35';
    ctx.beginPath();
    ctx.moveTo(cx - 8, baseY - 77);
    ctx.lineTo(cx, baseY - 87);
    ctx.lineTo(cx + 8, baseY - 77);
    ctx.closePath();
    ctx.fill();

    // Subtle rotating glint
    const glint = 0.22 + 0.14 * Math.sin(time * 2.2);
    ctx.fillStyle = `rgba(255, 244, 175, ${glint})`;
    ctx.beginPath();
    ctx.moveTo(cx - 5, baseY - 72);
    ctx.lineTo(cx - 90, baseY - 94);
    ctx.lineTo(cx - 90, baseY - 54);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawWaterAndCaustics(ctx, spot, phase, time) {
    const waterGrad = ctx.createLinearGradient(0, WORLD.waterlineY, 0, WORLD.height);
    waterGrad.addColorStop(0, phase.waterSurface);
    waterGrad.addColorStop(0.42, phase.waterMid);
    waterGrad.addColorStop(1, phase.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, WORLD.waterlineY, WORLD.width, WORLD.height - WORLD.waterlineY);

    // Sparkling sunlit caustic light shafts
    ctx.save();
    for (let i = 0; i < 6; i += 1) {
      const bx = 290 + i * 175 + Math.sin(time * 0.55 + i) * 16;
      const beam = ctx.createLinearGradient(bx, WORLD.waterlineY, bx - 90, WORLD.height);
      beam.addColorStop(0, `rgba(255, 250, 210, ${phase.beamAlpha})`);
      beam.addColorStop(0.7, `rgba(128, 236, 255, ${phase.beamAlpha * 0.35})`);
      beam.addColorStop(1, 'rgba(90, 200, 240, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(bx - 22, WORLD.waterlineY);
      ctx.lineTo(bx + 42, WORLD.waterlineY);
      ctx.lineTo(bx - 52, WORLD.height);
      ctx.lineTo(bx - 132, WORLD.height);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp sunlit wave surface & foam crest
    ctx.strokeStyle = 'rgba(255, 252, 230, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 0; x <= WORLD.width; x += 14) {
      const wy = WORLD.waterlineY + Math.sin(x * 0.025 + time * 2.6) * 3.0;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Sun sparkle reflections on surface
    const sunX = spot.id === 'shoals' ? 845 : spot.id === 'dropoff' ? 910 : 770;
    for (let i = 0; i < 8; i += 1) {
      const sy = WORLD.waterlineY + 8 + i * 6.5;
      const w = 62 - i * 5 + Math.sin(time * 3.2 + i) * 10;
      ctx.fillStyle = `rgba(255, 248, 205, ${0.42 - i * 0.04})`;
      ctx.fillRect(sunX - w * 0.5 + Math.sin(time * 2.2 + i) * 8, sy, w, 2.4);
    }
    ctx.restore();
  }

  drawCurrentRibbonsAndThermocline(ctx, spot, phase, time) {
    ctx.save();
    const currentKnots = spot.currentKnots * phase.currentMult;
    const dir = currentKnots >= 0 ? 1 : -1;
    const speed = Math.abs(currentKnots) * 48;

    // Flowing underwater Current Drift Ribbons
    for (let r = 0; r < 5; r += 1) {
      const baseY = WORLD.waterlineY + 72 + r * 68;
      const offset = ((time * speed * dir + r * 210) % 1360 + 1360) % 1360 - 80;
      const ribbonLen = 175;

      const grad = ctx.createLinearGradient(offset, baseY, offset + ribbonLen * dir, baseY);
      grad.addColorStop(0, 'rgba(175, 248, 255, 0)');
      grad.addColorStop(0.5, 'rgba(195, 250, 255, 0.34)');
      grad.addColorStop(1, 'rgba(175, 248, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let s = 0; s <= 12; s += 1) {
        const px = offset + (s / 12) * ribbonLen * dir;
        const py = baseY + Math.sin(s * 0.6 + time * 3.5 + r) * 5;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Directional chevron arrow at ribbon tip
      const ax = offset + ribbonLen * 0.52 * dir;
      const ay = baseY + Math.sin(3.1 + time * 3.5 + r) * 5;
      ctx.strokeStyle = 'rgba(215, 252, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax - 6 * dir, ay - 4);
      ctx.lineTo(ax, ay);
      ctx.lineTo(ax - 6 * dir, ay + 4);
      ctx.stroke();
    }

    // Crisp Thermocline Layer line across deep shelf
    if (spot.thermoclineDepth < spot.maxDepth) {
      const thermoY = depthToY(spot.thermoclineDepth, spot.maxDepth);
      ctx.strokeStyle = 'rgba(128, 238, 255, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(270, thermoY);
      ctx.lineTo(WORLD.width - 20, thermoY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  drawWaterTags(ctx, spot, phase) {
    ctx.save();
    const currentKnots = spot.currentKnots * phase.currentMult;
    const dir = currentKnots >= 0 ? 1 : -1;

    if (spot.thermoclineDepth < spot.maxDepth) {
      const thermoY = depthToY(spot.thermoclineDepth, spot.maxDepth);
      ctx.fillStyle = 'rgba(7, 36, 66, 0.86)';
      ctx.strokeStyle = 'rgba(128, 238, 255, 0.45)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, WORLD.width - 174, thermoY - 24, 158, 20, 10, true, true);
      ctx.fillStyle = '#a8f0ff';
      ctx.font = 'bold 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`THERMOCLINE ${spot.thermoclineDepth}m`, WORLD.width - 95, thermoY - 10);
    }

    const knText = `${currentKnots >= 0 ? '+' : ''}${currentKnots.toFixed(1)} kn ${dir > 0 ? 'EAST →' : '← WEST'}`;
    ctx.fillStyle = 'rgba(8, 42, 74, 0.86)';
    ctx.strokeStyle = 'rgba(155, 240, 255, 0.4)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, WORLD.width - 174, WORLD.waterlineY + 12, 158, 22, 11, true, true);
    ctx.fillStyle = '#c8f6ff';
    ctx.font = 'bold 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`CURRENT ${knText}`, WORLD.width - 95, WORLD.waterlineY + 26);
    ctx.restore();
  }

  drawSeafloorAndCorals(ctx, spot, time) {
    ctx.save();
    // Sunlit sandy reef floor
    ctx.fillStyle = spot.sandColor;
    ctx.beginPath();
    ctx.moveTo(0, WORLD.height);
    ctx.lineTo(0, WORLD.height - 52);
    if (spot.id === 'trench') {
      ctx.lineTo(250, WORLD.height - 46);
      ctx.lineTo(440, WORLD.height - 16);
      ctx.lineTo(860, WORLD.height - 14);
      ctx.lineTo(1060, WORLD.height - 48);
      ctx.lineTo(1280, WORLD.height - 42);
    } else if (spot.id === 'dropoff') {
      // Dramatic reef ledge dropping into cerulean canyon
      ctx.lineTo(410, WORLD.height - 96);
      ctx.lineTo(495, WORLD.height - 32);
      ctx.quadraticCurveTo(790, WORLD.height - 20, 1280, WORLD.height - 42);
    } else {
      ctx.quadraticCurveTo(320, WORLD.height - 68, 650, WORLD.height - 44);
      ctx.quadraticCurveTo(960, WORLD.height - 74, 1280, WORLD.height - 42);
    }
    ctx.lineTo(WORLD.width, WORLD.height);
    ctx.closePath();
    ctx.fill();

    // Sand shade layer
    ctx.fillStyle = spot.sandShade;
    ctx.beginPath();
    ctx.moveTo(0, WORLD.height);
    ctx.lineTo(0, WORLD.height - 22);
    ctx.quadraticCurveTo(420, WORLD.height - 34, 860, WORLD.height - 20);
    ctx.lineTo(1280, WORLD.height - 26);
    ctx.lineTo(1280, WORLD.height);
    ctx.closePath();
    ctx.fill();

    // Colorful brain coral mounds & staghorn coral fans
    const corals = [
      { x: 330, y: WORLD.height - 50, color: '#f26a63', type: 'brain', r: 22 },
      { x: 520, y: WORLD.height - 44, color: '#ff9f43', type: 'stag', r: 28 },
      { x: 760, y: WORLD.height - 46, color: '#e85d9e', type: 'brain', r: 24 },
      { x: 965, y: WORLD.height - 56, color: '#ff7f50', type: 'stag', r: 30 },
      { x: 1130, y: WORLD.height - 48, color: '#a86add', type: 'brain', r: 22 },
    ];
    for (const c of corals) {
      ctx.fillStyle = c.color;
      if (c.type === 'brain') {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 240, 220, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c.x, c.y - 3, c.r * 0.65, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        for (const ang of [-0.5, 0, 0.5]) {
          ctx.beginPath();
          ctx.moveTo(c.x, c.y + 6);
          ctx.lineTo(c.x + Math.sin(ang) * c.r, c.y - Math.cos(ang) * c.r);
          ctx.stroke();
        }
      }
    }

    // Swaying sea kelp
    const kelpCount = Math.round(9 * spot.kelpDensity);
    for (let i = 0; i < kelpCount; i += 1) {
      const kx = 260 + i * 112 + (i % 2) * 18;
      const kh = 76 + (i % 3) * 28;
      const sway = Math.sin(time * 1.6 + i * 0.9) * 14;
      const baseY = WORLD.height - 34;
      ctx.strokeStyle = 'rgba(34, 148, 112, 0.78)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kx, baseY);
      ctx.quadraticCurveTo(kx + sway * 0.55, baseY - kh * 0.5, kx + sway, baseY - kh);
      ctx.stroke();
      ctx.fillStyle = 'rgba(54, 178, 134, 0.62)';
      for (let b = 1; b <= 3; b += 1) {
        const f = b * 0.26;
        const dir = b % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(kx + sway * f + dir * 7, baseY - kh * f, 9, 3.6, dir * -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawDriftboatAndAngler(ctx, sim, gear, time) {
    const boat = getBoatPose(time);
    ctx.save();
    ctx.translate(boat.x, boat.y);
    ctx.rotate(boat.tilt);

    // Water shadow beneath hull
    ctx.fillStyle = 'rgba(6, 36, 68, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 98, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden tackle crate & brass lamp on stern/bow
    ctx.fillStyle = '#a86534';
    ctx.fillRect(-62, -24, 30, 16);
    ctx.strokeStyle = '#633718';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-62, -24, 30, 16);

    // Small brass deck lamp
    ctx.fillStyle = '#f2b840';
    ctx.fillRect(-74, -20, 7, 10);

    // Sun-hatted angler bracing rod
    ctx.fillStyle = '#244f7a';
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.lineTo(13, -40);
    ctx.lineTo(31, -40);
    ctx.lineTo(34, -8);
    ctx.closePath();
    ctx.fill();
    // Head & wide woven coastal sun hat
    ctx.fillStyle = '#e5b38a';
    ctx.beginPath();
    ctx.arc(22, -47, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#edd18b';
    ctx.beginPath();
    ctx.ellipse(22, -52, 19, 4.5, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4aa5e';
    ctx.beginPath();
    ctx.arc(22, -53, 8, Math.PI, 0);
    ctx.fill();
    // Crimson hat band
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(14, -55, 16, 2.5);

    // Painted wooden coastal skiff hull
    ctx.fillStyle = '#8c4c27';
    ctx.beginPath();
    ctx.moveTo(-88, -10);
    ctx.lineTo(74, -12);
    ctx.quadraticCurveTo(98, -12, 86, 8);
    ctx.lineTo(66, 15);
    ctx.lineTo(-76, 15);
    ctx.quadraticCurveTo(-92, 6, -88, -10);
    ctx.closePath();
    ctx.fill();

    // Crisp white & coral gunwale trim
    ctx.fillStyle = '#f7f4eb';
    ctx.fillRect(-86, -12, 164, 5);
    ctx.fillStyle = '#e86446';
    ctx.fillRect(-83, -6, 161, 3.5);

    // Boat hull water-foam ripple
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-96, 14);
    ctx.quadraticCurveTo(0, 18, 98, 12);
    ctx.stroke();

    ctx.restore();

    // Flexing rod rendered in world coords from boat tip
    const tip = computeRodTip(sim.rodBend, time);
    ctx.save();
    ctx.strokeStyle = gear.rod.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tip.baseX, tip.baseY);
    ctx.quadraticCurveTo(tip.baseX + 54, tip.baseY - 60, tip.x, tip.y);
    ctx.stroke();
    ctx.restore();
  }

  drawCastArcPreview(ctx, sim, gear, time) {
    const power = Math.max(0.2, Math.min(1, sim.charge));
    const tip = computeRodTip(0, time);
    const targetX = Math.min(WORLD.width - 105, WORLD.boatRightX + 145 + power * 635 * Math.min(1.22, gear.rod.castPower));
    ctx.save();
    ctx.fillStyle = 'rgba(255, 238, 145, 0.9)';
    for (let i = 1; i <= 12; i += 1) {
      const t = i / 12;
      const px = tip.x + (targetX - tip.x) * t;
      const arcLift = Math.sin(t * Math.PI) * (75 + power * 68);
      const py = tip.y + (WORLD.waterlineY - tip.y) * t - arcLift;
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawLineAndLure(ctx, sim, gear, time) {
    const tip = computeRodTip(sim.rodBend, time);
    const lx = sim.hooked ? sim.hooked.x : sim.lure.x;
    const ly = sim.hooked ? sim.hooked.y : sim.lure.y;

    ctx.save();
    ctx.strokeStyle = sim.tension > 0.74 ? '#ff6452' : gear.line.color;
    ctx.lineWidth = sim.tension > 0.74 ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(0, (1 - sim.tension) * 20);
    ctx.quadraticCurveTo((tip.x + lx) * 0.5, (tip.y + ly) * 0.5 + sag, lx, ly);
    ctx.stroke();

    // Surface line entry ripples
    if (ly > WORLD.waterlineY + 2) {
      const sx = tip.x + ((lx - tip.x) * (WORLD.waterlineY - tip.y)) / (ly - tip.y);
      ctx.strokeStyle = sim.state === STATE.BITE ? 'rgba(255, 232, 118, 0.95)' : 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = sim.state === STATE.BITE ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.ellipse(sx, WORLD.waterlineY + 1, 15 + Math.sin(time * 5) * 3, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (sim.state === STATE.BITE || sim.state === STATE.REELING) {
        ctx.strokeStyle = 'rgba(255, 240, 175, 0.5)';
        ctx.beginPath();
        ctx.ellipse(sx, WORLD.waterlineY + 1, 29 + Math.sin(time * 6) * 4, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Lure graphic
    if (!sim.hooked) {
      if (sim.state === STATE.BITE) {
        const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 36);
        g.addColorStop(0, 'rgba(255, 235, 130, 0.9)');
        g.addColorStop(0.55, 'rgba(255, 148, 72, 0.35)');
        g.addColorStop(1, 'rgba(255, 148, 72, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = gear.lure.color;
      ctx.beginPath();
      ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawAmbientFish(ctx, school, time) {
    for (const fish of school) {
      this.drawSpeciesShape(ctx, fish.species, fish.x, fish.y, fish.facing, fish.scale, time + fish.phaseOffset, 0.92);
    }
  }

  drawHookedFish(ctx, sim, time) {
    const f = sim.hooked;
    const thrash = f.surgeMode === 'surge' ? Math.sin(time * 24) * 0.2 : Math.sin(time * 6) * 0.05;
    const scale = 1.28 + Math.min(0.75, f.weight * 0.035);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(thrash);
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 56);
    aura.addColorStop(0, 'rgba(255, 240, 165, 0.36)');
    aura.addColorStop(1, 'rgba(255, 240, 165, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    this.drawSpeciesShape(ctx, f.species, 0, 0, f.facing, scale, time * 2.4, 1.0);
    ctx.restore();
  }

  drawSpeciesShape(ctx, species, x, y, facing, scale, animTime, alpha) {
    const p = species.palette;
    const wag = Math.sin(animTime * 4.8) * 5;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);

    if (species.shape === 'eagleray' || species.shape === 'manta') {
      const span = species.shape === 'manta' ? 28 : 22;
      const flap = Math.sin(animTime * 3.5) * 4;
      // Whip tail
      ctx.strokeStyle = p.fin;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(-28, wag * 0.4, -40, wag * 0.6);
      ctx.stroke();
      // Sweeping wings
      ctx.fillStyle = p.body;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.quadraticCurveTo(2, -span + flap, -16, -4);
      ctx.lineTo(-16, 4);
      ctx.quadraticCurveTo(2, span - flap, 20, 0);
      ctx.closePath();
      ctx.fill();
      if (species.shape === 'eagleray') {
        ctx.fillStyle = p.accent;
        for (const [sx, sy] of [[2, -7], [-4, -10], [4, 7], [-5, 9], [-8, 0]]) {
          ctx.beginPath();
          ctx.arc(sx, sy, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(12, -3, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (species.shape === 'mahimahi') {
      // Forked golden tail
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(-42, -13 + wag);
      ctx.lineTo(-34, wag * 0.3);
      ctx.lineTo(-42, 13 + wag);
      ctx.closePath();
      ctx.fill();
      // Sweeping cobalt dorsal crest
      ctx.fillStyle = p.fin;
      ctx.beginPath();
      ctx.moveTo(22, -11);
      ctx.quadraticCurveTo(0, -21, -22, -7);
      ctx.lineTo(-20, -2);
      ctx.lineTo(22, -6);
      ctx.closePath();
      ctx.fill();
      // Blunt-headed emerald-gold body
      const grad = ctx.createLinearGradient(0, -12, 0, 12);
      grad.addColorStop(0, p.body);
      grad.addColorStop(0.55, p.body);
      grad.addColorStop(1, p.belly);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(25, -9);
      ctx.quadraticCurveTo(30, 0, 24, 9);
      ctx.quadraticCurveTo(0, 14, -27, 2);
      ctx.lineTo(-27, -3);
      ctx.quadraticCurveTo(2, -13, 25, -9);
      ctx.closePath();
      ctx.fill();
      // Eye
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(20, -2, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(20.6, -2.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (species.shape === 'swordfish') {
      // Crescent tail
      ctx.fillStyle = p.fin;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(-44, -14 + wag);
      ctx.lineTo(-36, wag * 0.25);
      ctx.lineTo(-44, 14 + wag);
      ctx.closePath();
      ctx.fill();
      // Tall sickle dorsal sail
      ctx.beginPath();
      ctx.moveTo(4, -7);
      ctx.quadraticCurveTo(0, -24, -10, -20);
      ctx.quadraticCurveTo(-5, -12, -9, -6);
      ctx.closePath();
      ctx.fill();
      // Streamlined metallic body + long bill rostrum
      const grad = ctx.createLinearGradient(0, -9, 0, 9);
      grad.addColorStop(0, p.body);
      grad.addColorStop(0.6, '#5f8fc7');
      grad.addColorStop(1, p.belly);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(48, -1);
      ctx.lineTo(22, -6);
      ctx.quadraticCurveTo(0, -11, -29, -2);
      ctx.lineTo(-29, 2);
      ctx.quadraticCurveTo(0, 11, 22, 5);
      ctx.lineTo(48, 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(17, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Standard reef/pelagic anatomical template with species markings
    const bodyLen = species.shape === 'trevally' ? 25 : species.shape === 'coelacanth' ? 26 : 21;
    const bodyH = species.shape === 'snapper' || species.shape === 'parrot' ? 12.5 : 10.5;

    ctx.fillStyle = p.fin;
    ctx.beginPath();
    ctx.moveTo(-bodyLen + 4, 0);
    ctx.lineTo(-bodyLen - 12, -bodyH * 0.9 + wag);
    ctx.lineTo(-bodyLen - 8, wag * 0.35);
    ctx.lineTo(-bodyLen - 12, bodyH * 0.9 + wag);
    ctx.closePath();
    ctx.fill();

    // Dorsal & pectoral fins
    ctx.beginPath();
    ctx.moveTo(-7, -bodyH + 1);
    ctx.lineTo(3, -bodyH - 8);
    ctx.lineTo(10, -bodyH + 2);
    ctx.closePath();
    ctx.fill();

    const grad = ctx.createLinearGradient(0, -bodyH, 0, bodyH);
    grad.addColorStop(0, p.body);
    grad.addColorStop(0.65, p.body);
    grad.addColorStop(1, p.belly);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyLen, bodyH, 0, 0, Math.PI * 2);
    ctx.fill();

    // Markings per species
    if (species.shape === 'lionfish') {
      ctx.strokeStyle = p.belly;
      ctx.lineWidth = 2.4;
      for (const sx of [-10, -3, 4, 10]) {
        ctx.beginPath();
        ctx.moveTo(sx, -bodyH + 2);
        ctx.lineTo(sx - 2, bodyH - 2);
        ctx.stroke();
      }
    } else if (species.shape === 'grouper' || species.shape === 'coelacanth') {
      ctx.fillStyle = p.accent;
      for (const [sx, sy] of [[-9, -3], [-2, 2], [5, -4], [9, 2], [-5, -6]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.shape === 'snapper' || species.shape === 'parrot') {
      ctx.fillStyle = p.accent;
      ctx.fillRect(-12, -2, 22, 2);
      ctx.fillRect(-10, 2, 18, 1.5);
    }

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(bodyLen * 0.62, -bodyH * 0.25, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bodyLen * 0.65, -bodyH * 0.3, 0.9, 0, Math.PI * 2);
    ctx.fill();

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

  drawSkyIndicators(ctx, sim, spot, time) {
    ctx.save();

    // Cast power gauge cleanly in sky above driftboat
    if (sim.state === STATE.CHARGING) {
      const bx = 265;
      const by = 148;
      ctx.fillStyle = 'rgba(10, 24, 46, 0.86)';
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.8)';
      ctx.lineWidth = 1.6;
      this.roundRect(ctx, bx, by, 156, 28, 14, true, true);
      ctx.fillStyle = '#ffcf5c';
      this.roundRect(ctx, bx + 4, by + 4, 148 * sim.charge, 20, 10, true, false);
      ctx.fillStyle = '#122033';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`CAST ${Math.round(sim.charge * 100)}%`, bx + 78, by + 18);
    }

    // Bite alert banner cleanly above waterline in sunlit sky
    if (sim.state === STATE.BITE) {
      const pulse = 1 + Math.sin(time * 16) * 0.05;
      const bx = Math.min(WORLD.width - 170, Math.max(290, sim.lure.x));
      const by = WORLD.waterlineY - 58;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#e03e32';
      ctx.strokeStyle = '#ffe98f';
      ctx.lineWidth = 2.4;
      this.roundRect(ctx, -90, -20, 180, 36, 18, true, true);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('! BITE — STRIKE !', 0, 3);
      ctx.restore();

      ctx.fillStyle = 'rgba(9, 32, 58, 0.88)';
      ctx.strokeStyle = 'rgba(147, 232, 255, 0.6)';
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, bx - 68, WORLD.waterlineY - 30, 136, 22, 11, true, true);
      ctx.fillStyle = '#dcf7ff';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Depth ${sim.lure.depth.toFixed(1)}m / ${spot.maxDepth}m`, bx, WORLD.waterlineY - 15);
    }

    // Diegetic Tension & Weigh-In Arc cleanly tucked in sky above waterline
    if (sim.state === STATE.REELING && sim.hooked) {
      const cx = 620;
      const cy = 196;
      const radius = 84;
      const startAng = Math.PI * 1.08;
      const sweep = Math.PI * 0.84;

      ctx.fillStyle = 'rgba(10, 26, 52, 0.86)';
      ctx.strokeStyle = 'rgba(255, 222, 135, 0.72)';
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, cx - 138, cy - 104, 276, 128, 16, true, true);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy - 6, radius, startAng, startAng + sweep);
      ctx.stroke();

      const tColor = sim.tension > 0.74 ? '#ff594a' : sim.tension > 0.48 ? '#ffb742' : '#4ce8bd';
      ctx.strokeStyle = tColor;
      ctx.beginPath();
      ctx.arc(cx, cy - 6, radius, startAng, startAng + sweep * Math.min(1, sim.tension));
      ctx.stroke();

      const isSurge = sim.hooked.surgeMode === 'surge';
      ctx.textAlign = 'center';
      ctx.fillStyle = isSurge ? '#ff8273' : '#7ef7d6';
      ctx.font = 'bold 13px Segoe UI, sans-serif';
      ctx.fillText(isSurge ? 'THRASH SURGE — SLACK!' : 'CALM GLIDE — REEL!', cx, cy - 42);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px Segoe UI, sans-serif';
      ctx.fillText(`${sim.hooked.species.name} · ${sim.hooked.weight} kg`, cx, cy - 22);

      ctx.fillStyle = '#c2dcf2';
      ctx.font = '11px Segoe UI, sans-serif';
      ctx.fillText(`Tension ${Math.round(sim.tension * 100)}%`, cx, cy - 6);

      const prog = Math.max(0, Math.min(1, 1 - sim.hooked.distance / sim.hooked.maxDistance));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      this.roundRect(ctx, cx - 86, cy + 4, 172, 8, 4, true, false);
      ctx.fillStyle = '#ffd566';
      this.roundRect(ctx, cx - 86, cy + 4, 172 * prog, 8, 4, true, false);
    }

    if ((sim.state === STATE.SINKING || sim.state === STATE.NIBBLING) && sim.lure.y > WORLD.waterlineY + 6) {
      ctx.fillStyle = 'rgba(9, 32, 58, 0.84)';
      ctx.strokeStyle = 'rgba(147, 232, 255, 0.55)';
      ctx.lineWidth = 1;
      const tagX = Math.min(WORLD.width - 140, Math.max(270, sim.lure.x - 58));
      const tagY = WORLD.waterlineY - 34;
      this.roundRect(ctx, tagX, tagY, 116, 22, 11, true, true);
      ctx.fillStyle = '#dcf7ff';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Depth ${sim.lure.depth.toFixed(1)}m / ${spot.maxDepth}m`, tagX + 58, tagY + 15);
    }

    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }
}
