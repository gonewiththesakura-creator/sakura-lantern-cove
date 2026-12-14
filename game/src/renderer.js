// Sunlit coastal marine diorama renderer for Sunglass Reef v3:
// Sleek diegetic horizon tension arc, planked driftboat & outrigger, palms & cliffs,
// giant clams, rising bubble streams, sonar pings, and multi-part anatomical fish art.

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
    this.drawSonarPings(ctx, sim, time);
    this.drawCurrentRibbonsAndThermocline(ctx, spot, phase, time);
    this.drawSeafloorAndEcosystem(ctx, spot, time);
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
    this.drawHorizonIndicators(ctx, sim, spot, time);
  }

  drawSunlitSky(ctx, spot, phase, time) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD.waterlineY);
    skyGrad.addColorStop(0, phase.skyTop);
    skyGrad.addColorStop(0.56, phase.skyMid);
    skyGrad.addColorStop(1, phase.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD.width, WORLD.waterlineY);

    // Bright tropical sun & warm halo
    const sunX = spot.id === 'shoals' ? 830 : spot.id === 'dropoff' ? 890 : 760;
    const sunY = 122;
    const halo = ctx.createRadialGradient(sunX, sunY, 14, sunX, sunY, 165);
    halo.addColorStop(0, phase.sunColor);
    halo.addColorStop(0.36, 'rgba(255, 238, 170, 0.44)');
    halo.addColorStop(1, 'rgba(255, 238, 170, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 165, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = phase.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 32, 0, Math.PI * 2);
    ctx.fill();

    // Crisp sunlit cumulus clouds
    this.drawCloud(ctx, 290 + Math.sin(time * 0.12) * 14, 118, 1.04, phase.cloudAlpha);
    this.drawCloud(ctx, 645 + Math.cos(time * 0.1) * 12, 102, 0.84, phase.cloudAlpha * 0.9);
    this.drawCloud(ctx, 1045 + Math.sin(time * 0.08) * 10, 106, 0.9, phase.cloudAlpha * 0.92);

    // Distant horizon volcanic ridge
    ctx.fillStyle = '#5c91b8';
    ctx.beginPath();
    ctx.moveTo(0, WORLD.waterlineY);
    ctx.lineTo(0, 224);
    ctx.quadraticCurveTo(185, 196, 370, 226);
    ctx.quadraticCurveTo(550, 204, 735, 234);
    ctx.lineTo(735, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    // Sculpted sandy cove beach & terracotta cliffside ledge on right headland
    ctx.fillStyle = '#d9b589';
    ctx.beginPath();
    ctx.moveTo(855, WORLD.waterlineY);
    ctx.quadraticCurveTo(915, 240, 960, 226);
    ctx.lineTo(1060, 196);
    ctx.lineTo(1185, 186);
    ctx.lineTo(1280, 196);
    ctx.lineTo(1280, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    // Terracotta cliff shadow facets + sandy beach highlight
    ctx.fillStyle = '#b97b56';
    ctx.beginPath();
    ctx.moveTo(1045, 196);
    ctx.lineTo(1185, 186);
    ctx.lineTo(1280, 196);
    ctx.lineTo(1280, WORLD.waterlineY);
    ctx.lineTo(1025, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f2dcb3';
    ctx.beginPath();
    ctx.moveTo(855, WORLD.waterlineY);
    ctx.quadraticCurveTo(920, 236, 985, 244);
    ctx.lineTo(1025, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    // Lush emerald headland cap
    ctx.fillStyle = '#43965e';
    ctx.beginPath();
    ctx.moveTo(955, 226);
    ctx.quadraticCurveTo(1065, 180, 1280, 195);
    ctx.lineTo(1280, 206);
    ctx.quadraticCurveTo(1070, 195, 964, 232);
    ctx.closePath();
    ctx.fill();

    // Swaying coastal palm silhouettes & lighthouse
    this.drawPalmTree(ctx, 1085, 198, 0.95, time);
    this.drawPalmTree(ctx, 1212, 194, 0.82, time + 1.4);
    this.drawLighthouse(ctx, 1148, 190, time);
  }

  drawCloud(ctx, x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = `rgba(255, 252, 246, ${alpha})`;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.arc(24, -6, 26, 0, Math.PI * 2);
    ctx.arc(52, 0, 20, 0, Math.PI * 2);
    ctx.arc(26, 8, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPalmTree(ctx, x, baseY, scale, time) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    const sway = Math.sin(time * 1.4) * 2.5;
    ctx.strokeStyle = '#5c4128';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-8, -22, -4 + sway, -44);
    ctx.stroke();

    const tx = -4 + sway;
    const ty = -44;
    ctx.fillStyle = '#2d7545';
    for (const [ang, len] of [[-2.6, 22], [-1.9, 24], [-0.9, 24], [-0.2, 21], [0.5, 19]]) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(len * 0.5, 0, len * 0.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawLighthouse(ctx, cx, baseY, time) {
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cx - 12, baseY);
    ctx.lineTo(cx - 7, baseY - 64);
    ctx.lineTo(cx + 7, baseY - 64);
    ctx.lineTo(cx + 12, baseY);
    ctx.closePath();
    ctx.fill();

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

    const glint = 0.24 + 0.14 * Math.sin(time * 2.2);
    ctx.fillStyle = `rgba(255, 244, 175, ${glint})`;
    ctx.beginPath();
    ctx.moveTo(cx - 5, baseY - 72);
    ctx.lineTo(cx - 94, baseY - 96);
    ctx.lineTo(cx - 94, baseY - 54);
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

    // Caustic light shafts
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

    // Crisp wave crest & surface sparkles
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 0; x <= WORLD.width; x += 14) {
      const wy = WORLD.waterlineY + Math.sin(x * 0.025 + time * 2.6) * 3.0;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    const sunX = spot.id === 'shoals' ? 830 : spot.id === 'dropoff' ? 890 : 760;
    for (let i = 0; i < 8; i += 1) {
      const sy = WORLD.waterlineY + 8 + i * 6.5;
      const w = 62 - i * 5 + Math.sin(time * 3.2 + i) * 10;
      ctx.fillStyle = `rgba(255, 248, 205, ${0.42 - i * 0.04})`;
      ctx.fillRect(sunX - w * 0.5 + Math.sin(time * 2.2 + i) * 8, sy, w, 2.4);
    }
    ctx.restore();
  }

  drawSonarPings(ctx, sim, time) {
    if (sim.state !== STATE.REELING && sim.state !== STATE.BITE && sim.state !== STATE.SINKING) return;
    const boat = getBoatPose(time);
    const originX = boat.x + 28;
    const originY = WORLD.waterlineY + 18;
    const targetX = sim.hooked ? sim.hooked.x : sim.lure.x;
    const targetY = sim.hooked ? sim.hooked.y : sim.lure.y;
    const angle = Math.atan2(targetY - originY, targetX - originX);

    ctx.save();
    for (let i = 0; i < 3; i += 1) {
      const pulse = ((time * 0.85 + i * 0.33) % 1);
      const r = 65 + pulse * 290;
      const alpha = (1 - pulse) * 0.32;
      ctx.strokeStyle = sim.state === STATE.BITE ? `rgba(255, 224, 128, ${alpha * 1.25})` : `rgba(140, 245, 255, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(originX, originY, r, angle - 0.24, angle + 0.24);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawCurrentRibbonsAndThermocline(ctx, spot, phase, time) {
    ctx.save();
    const currentKnots = spot.currentKnots * phase.currentMult;
    const dir = currentKnots >= 0 ? 1 : -1;
    const speed = Math.abs(currentKnots) * 48;

    for (let r = 0; r < 5; r += 1) {
      const baseY = WORLD.waterlineY + 72 + r * 68;
      const offset = ((time * speed * dir + r * 210) % 1360 + 1360) % 1360 - 80;
      const ribbonLen = 175;
      const grad = ctx.createLinearGradient(offset, baseY, offset + ribbonLen * dir, baseY);
      grad.addColorStop(0, 'rgba(175, 248, 255, 0)');
      grad.addColorStop(0.5, 'rgba(205, 252, 255, 0.36)');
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

      const ax = offset + ribbonLen * 0.52 * dir;
      const ay = baseY + Math.sin(3.1 + time * 3.5 + r) * 5;
      ctx.strokeStyle = 'rgba(220, 252, 255, 0.48)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax - 6 * dir, ay - 4);
      ctx.lineTo(ax, ay);
      ctx.lineTo(ax - 6 * dir, ay + 4);
      ctx.stroke();
    }

    if (spot.thermoclineDepth < spot.maxDepth) {
      const thermoY = depthToY(spot.thermoclineDepth, spot.maxDepth);
      ctx.strokeStyle = 'rgba(128, 238, 255, 0.46)';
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
      ctx.fillStyle = 'rgba(7, 36, 66, 0.88)';
      ctx.strokeStyle = 'rgba(128, 238, 255, 0.5)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, WORLD.width - 174, thermoY - 24, 158, 20, 10, true, true);
      ctx.fillStyle = '#b4f3ff';
      ctx.font = 'bold 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`THERMOCLINE ${spot.thermoclineDepth}m`, WORLD.width - 95, thermoY - 10);
    }

    const knText = `${currentKnots >= 0 ? '+' : ''}${currentKnots.toFixed(1)} kn ${dir > 0 ? 'EAST →' : '← WEST'}`;
    ctx.fillStyle = 'rgba(8, 42, 74, 0.88)';
    ctx.strokeStyle = 'rgba(155, 240, 255, 0.45)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, WORLD.width - 174, WORLD.waterlineY + 12, 158, 22, 11, true, true);
    ctx.fillStyle = '#ccf7ff';
    ctx.font = 'bold 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`CURRENT ${knText}`, WORLD.width - 95, WORLD.waterlineY + 26);
    ctx.restore();
  }

  drawSeafloorAndEcosystem(ctx, spot, time) {
    ctx.save();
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

    // Sculpted sandy ripple contours
    ctx.fillStyle = spot.sandShade;
    ctx.beginPath();
    ctx.moveTo(0, WORLD.height);
    ctx.lineTo(0, WORLD.height - 22);
    ctx.quadraticCurveTo(420, WORLD.height - 34, 860, WORLD.height - 20);
    ctx.lineTo(1280, WORLD.height - 26);
    ctx.lineTo(1280, WORLD.height);
    ctx.closePath();
    ctx.fill();

    // Branching staghorn coral fans & grooved brain corals
    const corals = [
      { x: 325, y: WORLD.height - 50, color: '#f26a63', type: 'brain', r: 23 },
      { x: 515, y: WORLD.height - 44, color: '#ff9f43', type: 'stag', r: 30 },
      { x: 755, y: WORLD.height - 46, color: '#e85d9e', type: 'brain', r: 24 },
      { x: 965, y: WORLD.height - 56, color: '#ff7f50', type: 'stag', r: 32 },
      { x: 1135, y: WORLD.height - 48, color: '#a86add', type: 'brain', r: 22 },
    ];
    for (const c of corals) {
      ctx.fillStyle = c.color;
      if (c.type === 'brain') {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 244, 225, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c.x, c.y - 3, c.r * 0.65, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        for (const ang of [-0.55, 0, 0.55]) {
          const tipX = c.x + Math.sin(ang) * c.r;
          const tipY = c.y - Math.cos(ang) * c.r;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y + 6);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();
          // Forked branch tips
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tipX * 0.6 + c.x * 0.4, tipY * 0.6 + c.y * 0.4);
          ctx.lineTo(tipX + (ang >= 0 ? 7 : -7), tipY - 6);
          ctx.stroke();
          ctx.lineWidth = 5;
        }
      }
    }

    // Giant fluted clams with glowing turquoise mantles & pearls
    for (const [cx, cy] of [[635, WORLD.height - 38], [1045, WORLD.height - 44]]) {
      ctx.fillStyle = '#d4c3b0';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18, 9, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#24b4c4';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 14, 4.5, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fff9eb';
      ctx.beginPath();
      ctx.arc(cx, cy - 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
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

    // Rising oxygen bubble streams beside caustics
    for (const bx of [330, 635, 965]) {
      for (let b = 0; b < 5; b += 1) {
        const by = WORLD.height - 52 - ((time * 38 + b * 68) % 360);
        const rx = bx + Math.sin(time * 3 + b + bx) * 5;
        ctx.strokeStyle = 'rgba(215, 250, 255, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rx, by, 2.5 + (b % 2), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawDriftboatAndAngler(ctx, sim, gear, time) {
    const boat = getBoatPose(time);
    ctx.save();
    ctx.translate(boat.x, boat.y);
    ctx.rotate(boat.tilt);

    ctx.fillStyle = 'rgba(6, 36, 68, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 15, 102, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outrigger spar & float
    ctx.strokeStyle = '#c89b62';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-42, -8);
    ctx.lineTo(-56, 12);
    ctx.moveTo(-12, -8);
    ctx.lineTo(-22, 12);
    ctx.stroke();
    ctx.fillStyle = '#e5a95c';
    ctx.beginPath();
    ctx.roundRect(-72, 10, 62, 6, 3);
    ctx.fill();

    // Brass-trimmed tackle chest & deck lamp
    ctx.fillStyle = '#a86534';
    ctx.fillRect(-62, -26, 32, 17);
    ctx.strokeStyle = '#ffd566';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-62, -26, 32, 17);
    ctx.fillStyle = '#f2b840';
    ctx.fillRect(-75, -21, 7, 11);

    // Articulated sun-hatted angler bracing rod
    ctx.fillStyle = '#244f7a';
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.lineTo(13, -40);
    ctx.lineTo(31, -40);
    ctx.lineTo(34, -8);
    ctx.closePath();
    ctx.fill();
    // Arms gripping rod handle
    ctx.strokeStyle = '#e5b38a';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(27, -34);
    ctx.lineTo(36, -26);
    ctx.stroke();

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
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(14, -55, 16, 2.5);

    // Painted wooden skiff hull with curved timber strakes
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

    // Timber hull plank strakes
    ctx.strokeStyle = 'rgba(54, 24, 10, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-84, 0);
    ctx.quadraticCurveTo(0, 3, 86, 0);
    ctx.moveTo(-80, 7);
    ctx.quadraticCurveTo(0, 10, 78, 7);
    ctx.stroke();

    ctx.fillStyle = '#f7f4eb';
    ctx.fillRect(-86, -12, 164, 5);
    ctx.fillStyle = '#e86446';
    ctx.fillRect(-83, -6, 161, 3.5);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-96, 14);
    ctx.quadraticCurveTo(0, 18, 98, 12);
    ctx.stroke();
    ctx.restore();

    // Flexing rod & spinning brass reel
    const tip = computeRodTip(sim.rodBend, time);
    ctx.save();
    ctx.strokeStyle = gear.rod.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tip.baseX, tip.baseY);
    ctx.quadraticCurveTo(tip.baseX + 54, tip.baseY - 60, tip.x, tip.y);
    ctx.stroke();

    // Spinning brass reel at rod base
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(tip.baseX + 10, tip.baseY - 6, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#734a14';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  drawCastArcPreview(ctx, sim, gear, time) {
    const power = Math.max(0.2, Math.min(1, sim.charge));
    const tip = computeRodTip(0, time);
    const targetX = Math.min(WORLD.width - 105, WORLD.boatRightX + 145 + power * 635 * Math.min(1.22, gear.rod.castPower));
    ctx.save();
    ctx.fillStyle = 'rgba(255, 238, 145, 0.92)';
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
    const sag = Math.max(0, (1 - sim.tension) * 18);
    ctx.quadraticCurveTo((tip.x + lx) * 0.5, (tip.y + ly) * 0.5 + sag, lx, ly);
    ctx.stroke();

    // Surface entry ripples + spray burst when battling/biting
    if (ly > WORLD.waterlineY + 2) {
      const sx = tip.x + ((lx - tip.x) * (WORLD.waterlineY - tip.y)) / (ly - tip.y);
      ctx.strokeStyle = sim.state === STATE.BITE ? 'rgba(255, 232, 118, 0.95)' : 'rgba(255, 255, 255, 0.76)';
      ctx.lineWidth = sim.state === STATE.BITE ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.ellipse(sx, WORLD.waterlineY + 1, 15 + Math.sin(time * 5) * 3, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (sim.state === STATE.BITE || sim.state === STATE.REELING) {
        ctx.strokeStyle = 'rgba(255, 240, 175, 0.55)';
        ctx.beginPath();
        ctx.ellipse(sx, WORLD.waterlineY + 1, 30 + Math.sin(time * 6) * 4, 7.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Crisp surface spray droplets
        ctx.fillStyle = 'rgba(245, 252, 255, 0.85)';
        for (const [dx, dy, r] of [[-14, -9, 2.2], [-6, -15, 2.5], [7, -14, 2.3], [16, -8, 2.0]]) {
          ctx.beginPath();
          ctx.arc(sx + dx, WORLD.waterlineY + dy + Math.sin(time * 8 + dx) * 2, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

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
      this.drawSpeciesShape(ctx, fish.species, fish.x, fish.y, fish.facing, fish.scale, time + fish.phaseOffset, 0.94);
    }
  }

  drawHookedFish(ctx, sim, time) {
    const f = sim.hooked;
    const thrash = f.surgeMode === 'surge' ? Math.sin(time * 24) * 0.2 : Math.sin(time * 6) * 0.05;
    const scale = 1.32 + Math.min(0.75, f.weight * 0.035);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(thrash);
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 58);
    aura.addColorStop(0, 'rgba(255, 240, 165, 0.4)');
    aura.addColorStop(1, 'rgba(255, 240, 165, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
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
      ctx.strokeStyle = p.fin;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(-28, wag * 0.4, -40, wag * 0.6);
      ctx.stroke();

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
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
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
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(-42, -13 + wag);
      ctx.lineTo(-34, wag * 0.3);
      ctx.lineTo(-42, 13 + wag);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.fin;
      ctx.beginPath();
      ctx.moveTo(22, -11);
      ctx.quadraticCurveTo(0, -21, -22, -7);
      ctx.lineTo(-20, -2);
      ctx.lineTo(22, -6);
      ctx.closePath();
      ctx.fill();

      // Pelvic & pectoral fins
      ctx.fillStyle = '#53c7f0';
      ctx.beginPath();
      ctx.moveTo(7, 2);
      ctx.lineTo(-4, 7);
      ctx.lineTo(4, 1);
      ctx.closePath();
      ctx.fill();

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

      // Gill curve & expressive eye
      ctx.strokeStyle = 'rgba(14, 58, 52, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(14, 0, 6.5, -0.7, 0.8);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(20, -2, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(20.4, -2, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (species.shape === 'swordfish') {
      ctx.fillStyle = p.fin;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(-44, -14 + wag);
      ctx.lineTo(-36, wag * 0.25);
      ctx.lineTo(-44, 14 + wag);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(4, -7);
      ctx.quadraticCurveTo(0, -24, -10, -20);
      ctx.quadraticCurveTo(-5, -12, -9, -6);
      ctx.closePath();
      ctx.fill();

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

      ctx.strokeStyle = 'rgba(18, 42, 78, 0.5)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(11, 0, 5.5, -0.7, 0.7);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(17, -2, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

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

    // Dorsal + pelvic/anal fins
    ctx.beginPath();
    ctx.moveTo(-7, -bodyH + 1);
    ctx.lineTo(3, -bodyH - 8);
    ctx.lineTo(10, -bodyH + 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-9, bodyH - 2);
    ctx.lineTo(-4, bodyH + 5);
    ctx.lineTo(2, bodyH - 2);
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

    if (species.shape === 'lionfish') {
      ctx.strokeStyle = p.belly;
      ctx.lineWidth = 2.4;
      for (const sx of [-10, -3, 4, 10]) {
        ctx.beginPath();
        ctx.moveTo(sx, -bodyH + 2);
        ctx.lineTo(sx - 2, bodyH - 2);
        ctx.stroke();
      }
      // Fanned lionfish plume spines
      ctx.strokeStyle = p.fin;
      ctx.lineWidth = 1.6;
      for (const sx of [-6, 0, 6]) {
        ctx.beginPath();
        ctx.moveTo(sx, -bodyH);
        ctx.lineTo(sx - 5, -bodyH - 11);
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

    // Gill curve & pectoral fin
    ctx.strokeStyle = 'rgba(12, 28, 42, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(bodyLen * 0.34, 0, bodyH * 0.48, -0.7, 0.75);
    ctx.stroke();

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

  drawHorizonIndicators(ctx, sim, spot, time) {
    ctx.save();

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

    // Sleek open diegetic brass-and-emerald Tension Arc (zero heavy dark box blocking the sky!)
    if (sim.state === STATE.REELING && sim.hooked) {
      const cx = 545;
      const cy = 204;
      const radius = 84;
      const startAng = Math.PI * 1.1;
      const sweep = Math.PI * 0.8;

      // Subtle translucent arc track + brass outer rim
      ctx.strokeStyle = 'rgba(9, 24, 46, 0.55)';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAng, startAng + sweep);
      ctx.stroke();

      // Sweet-spot emerald zone & danger crimson zone
      ctx.strokeStyle = 'rgba(72, 232, 178, 0.45)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAng + sweep * 0.14, startAng + sweep * 0.68);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 89, 74, 0.5)';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAng + sweep * 0.72, startAng + sweep);
      ctx.stroke();

      // Active tension fill
      const tColor = sim.tension > 0.74 ? '#ff594a' : sim.tension > 0.48 ? '#ffcb4d' : '#4ce8bd';
      ctx.strokeStyle = tColor;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAng, startAng + sweep * Math.min(1, sim.tension));
      ctx.stroke();

      // Glowing brass dial needle
      const needleAng = startAng + sweep * Math.min(1, sim.tension);
      ctx.strokeStyle = '#ffe585';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(needleAng) * (radius - 16), cy + Math.sin(needleAng) * (radius - 16));
      ctx.lineTo(cx + Math.cos(needleAng) * (radius + 9), cy + Math.sin(needleAng) * (radius + 9));
      ctx.stroke();

      // Compact pill caption nestled cleanly under arc
      const isSurge = sim.hooked.surgeMode === 'surge';
      ctx.fillStyle = 'rgba(9, 26, 52, 0.82)';
      ctx.strokeStyle = isSurge ? 'rgba(255, 118, 102, 0.78)' : 'rgba(116, 242, 206, 0.75)';
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, cx - 126, cy - 50, 252, 46, 12, true, true);

      ctx.textAlign = 'center';
      ctx.fillStyle = isSurge ? '#ff8e80' : '#7ef7d6';
      ctx.font = 'bold 11.5px Segoe UI, sans-serif';
      ctx.fillText(
        `${isSurge ? 'SURGE — SLACK!' : 'GLIDE — REEL!'} · ${sim.hooked.species.name} ${sim.hooked.weight} kg`,
        cx,
        cy - 31
      );

      // Catch distance progress bar inside slim pill
      const prog = Math.max(0, Math.min(1, 1 - sim.hooked.distance / sim.hooked.maxDistance));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      this.roundRect(ctx, cx - 86, cy - 19, 172, 6, 3, true, false);
      ctx.fillStyle = '#ffd566';
      this.roundRect(ctx, cx - 86, cy - 19, 172 * prog, 6, 3, true, false);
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
