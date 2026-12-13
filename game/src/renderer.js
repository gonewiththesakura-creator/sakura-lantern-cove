// Multi-layered Canvas 2D renderer: sky, torii headland, lantern pier, underwater sunbeams,
// 10 distinct hand-crafted fish species, catenary/taut line, and diegetic tension arc.

import { computeRodTip, STATE, WORLD } from './physics.js';

export class CoveRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(sim, spot, phase, gear, time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);

    this.drawSkyAndHorizon(ctx, spot, phase, time);
    this.drawSakuraPetals(ctx, time);
    this.drawWaterBody(ctx, spot, phase, time);
    this.drawAmbientFish(ctx, sim.school, time);
    this.drawSeabedAndKelp(ctx, spot, phase, time);
    this.drawPierAndAngler(ctx, sim, gear, time);

    if (sim.state === STATE.CHARGING) {
      this.drawCastArcPreview(ctx, sim, gear);
    }

    if (sim.state !== STATE.IDLE && sim.state !== STATE.CHARGING) {
      this.drawLineAndLure(ctx, sim, gear, time);
    }

    if (sim.hooked && (sim.state === STATE.REELING || sim.state === STATE.CAUGHT)) {
      this.drawHookedFish(ctx, sim, time);
    }

    this.drawParticles(ctx, sim.particles);
    this.drawDiegeticIndicators(ctx, sim, spot, time);
  }

  drawSkyAndHorizon(ctx, spot, phase, time) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD.waterlineY);
    skyGrad.addColorStop(0, phase.skyTop);
    skyGrad.addColorStop(0.58, phase.skyMid);
    skyGrad.addColorStop(1, phase.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD.width, WORLD.waterlineY);

    // Stars for Starlit Tide & dusk
    if (phase.starAlpha > 0.06) {
      ctx.save();
      for (let i = 0; i < 48; i += 1) {
        const sx = ((i * 211 + 37) % 1240) + 20;
        const sy = ((i * 89 + 19) % 150) + 22;
        const twinkle = 0.45 + 0.55 * Math.sin(time * 2.1 + i * 1.7);
        ctx.fillStyle = `rgba(245, 248, 255, ${phase.starAlpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 1.7 : 1.0), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Sun or moon disc & halo
    const orbX = spot.id === 'pier' ? 890 : spot.id === 'reef' ? 960 : 810;
    const orbY = phase.id === 'starlit' ? 115 : 178;
    const halo = ctx.createRadialGradient(orbX, orbY, 12, orbX, orbY, 130);
    halo.addColorStop(0, phase.sunColor);
    halo.addColorStop(0.35, 'rgba(255, 200, 125, 0.32)');
    halo.addColorStop(1, 'rgba(255, 190, 110, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = phase.sunColor;
    ctx.beginPath();
    ctx.arc(orbX, orbY, phase.id === 'starlit' ? 24 : 34, 0, Math.PI * 2);
    ctx.fill();

    // Distant layered misty ridges
    ctx.fillStyle = phase.id === 'starlit' ? '#14223d' : '#4a354d';
    ctx.beginPath();
    ctx.moveTo(0, WORLD.waterlineY);
    ctx.lineTo(0, 196);
    ctx.lineTo(180, 165);
    ctx.lineTo(360, 195);
    ctx.lineTo(540, 152);
    ctx.lineTo(750, 192);
    ctx.lineTo(980, 148);
    ctx.lineTo(1160, 180);
    ctx.lineTo(1280, 168);
    ctx.lineTo(1280, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    // Mid headland + crimson torii gate silhouette
    ctx.fillStyle = phase.id === 'starlit' ? '#0e182c' : '#2a2236';
    ctx.beginPath();
    ctx.moveTo(760, WORLD.waterlineY);
    ctx.quadraticCurveTo(960, 204, 1280, 214);
    ctx.lineTo(1280, WORLD.waterlineY);
    ctx.closePath();
    ctx.fill();

    if (spot.id === 'reef' || spot.id === 'pier') {
      this.drawToriiGate(ctx, 1085, 224, phase.id === 'starlit' ? '#7a252c' : '#a83333');
    } else {
      // Abyssal basalt sea stack silhouette
      ctx.fillStyle = '#141a2b';
      ctx.beginPath();
      ctx.moveTo(1010, WORLD.waterlineY);
      ctx.lineTo(1042, 164);
      ctx.lineTo(1080, 156);
      ctx.lineTo(1118, WORLD.waterlineY);
      ctx.closePath();
      ctx.fill();
    }

    // Morning mist band
    if (phase.mistAlpha > 0.1) {
      const mist = ctx.createLinearGradient(0, WORLD.waterlineY - 46, 0, WORLD.waterlineY + 8);
      mist.addColorStop(0, 'rgba(240, 224, 214, 0)');
      mist.addColorStop(1, `rgba(245, 228, 216, ${phase.mistAlpha})`);
      ctx.fillStyle = mist;
      ctx.fillRect(0, WORLD.waterlineY - 46, WORLD.width, 54);
    }
  }

  drawToriiGate(ctx, cx, baseY, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(cx - 22, baseY - 42, 5, 42);
    ctx.fillRect(cx + 17, baseY - 42, 5, 42);
    ctx.fillRect(cx - 28, baseY - 34, 56, 4);
    ctx.beginPath();
    ctx.moveTo(cx - 34, baseY - 45);
    ctx.quadraticCurveTo(cx, baseY - 39, cx + 34, baseY - 45);
    ctx.lineTo(cx + 31, baseY - 40);
    ctx.quadraticCurveTo(cx, baseY - 35, cx - 31, baseY - 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawWaterBody(ctx, spot, phase, time) {
    const waterGrad = ctx.createLinearGradient(0, WORLD.waterlineY, 0, WORLD.height);
    waterGrad.addColorStop(0, phase.waterSurface);
    waterGrad.addColorStop(0.45, phase.waterMid);
    waterGrad.addColorStop(1, phase.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, WORLD.waterlineY, WORLD.width, WORLD.height - WORLD.waterlineY);

    // Volumetric sunbeams / moonbeams
    ctx.save();
    for (let i = 0; i < 5; i += 1) {
      const bx = 340 + i * 185 + Math.sin(time * 0.4 + i) * 14;
      const beamGrad = ctx.createLinearGradient(bx, WORLD.waterlineY, bx - 90, WORLD.height);
      beamGrad.addColorStop(0, `rgba(255, 229, 175, ${phase.beamAlpha})`);
      beamGrad.addColorStop(1, 'rgba(130, 210, 240, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 26, WORLD.waterlineY);
      ctx.lineTo(bx + 34, WORLD.waterlineY);
      ctx.lineTo(bx - 55, WORLD.height);
      ctx.lineTo(bx - 135, WORLD.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Animated waterline wave & sun reflection shimmer
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 228, 170, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= WORLD.width; x += 16) {
      const wy = WORLD.waterlineY + Math.sin(x * 0.025 + time * 2.4) * 2.5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Shimmer streaks near sun column
    const shimmerX = spot.id === 'pier' ? 890 : spot.id === 'reef' ? 960 : 810;
    for (let i = 0; i < 7; i += 1) {
      const y = WORLD.waterlineY + 8 + i * 7;
      const w = 48 - i * 4 + Math.sin(time * 3 + i) * 8;
      ctx.fillStyle = `rgba(255, 218, 145, ${0.28 - i * 0.03})`;
      ctx.fillRect(shimmerX - w * 0.5 + Math.sin(time * 2 + i) * 6, y, w, 2.2);
    }
    ctx.restore();
  }

  drawSakuraPetals(ctx, time) {
    ctx.save();
    for (let i = 0; i < 16; i += 1) {
      const px = ((i * 97 + time * (16 + (i % 4) * 5)) % (WORLD.width + 60)) - 30;
      const py = 58 + ((i * 43 + time * (10 + (i % 3) * 4)) % (WORLD.waterlineY - 64));
      const rot = time * 1.4 + i;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 198, 218, 0.72)' : 'rgba(255, 224, 235, 0.6)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawSeabedAndKelp(ctx, spot, phase, time) {
    // Seabed contour
    ctx.save();
    ctx.fillStyle = spot.floorColor;
    ctx.beginPath();
    ctx.moveTo(0, WORLD.height);
    ctx.lineTo(0, WORLD.height - 56);
    if (spot.id === 'trench') {
      ctx.lineTo(260, WORLD.height - 42);
      ctx.lineTo(440, WORLD.height - 16);
      ctx.lineTo(860, WORLD.height - 14);
      ctx.lineTo(1060, WORLD.height - 48);
      ctx.lineTo(1280, WORLD.height - 38);
    } else if (spot.id === 'reef') {
      ctx.quadraticCurveTo(320, WORLD.height - 76, 620, WORLD.height - 42);
      ctx.quadraticCurveTo(930, WORLD.height - 88, 1280, WORLD.height - 48);
    } else {
      ctx.quadraticCurveTo(360, WORLD.height - 32, 740, WORLD.height - 54);
      ctx.quadraticCurveTo(1020, WORLD.height - 68, 1280, WORLD.height - 38);
    }
    ctx.lineTo(WORLD.width, WORLD.height);
    ctx.closePath();
    ctx.fill();

    // Reef boulders & coral fans on Shrine Reef
    if (spot.id === 'reef') {
      ctx.fillStyle = 'rgba(202, 76, 86, 0.55)';
      for (const [rx, ry, r] of [[390, WORLD.height - 58, 26], [900, WORLD.height - 70, 32], [1075, WORLD.height - 62, 24]]) {
        ctx.beginPath();
        ctx.arc(rx, ry, r, Math.PI, 0);
        ctx.fill();
      }
    }

    // Pebbles & seabed rocks
    ctx.fillStyle = 'rgba(12, 18, 28, 0.45)';
    for (const [sx, sy, rw, rh] of [[280, WORLD.height - 24, 34, 14], [560, WORLD.height - 28, 42, 16], [835, WORLD.height - 30, 36, 14], [1140, WORLD.height - 26, 48, 16]]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, rw, rh, 0, Math.PI, 0);
      ctx.fill();
    }

    // Swaying kelp ribbons with leaf blades
    const kelpCount = Math.round(11 * spot.kelpDensity);
    for (let i = 0; i < kelpCount; i += 1) {
      const kx = 240 + i * 94 + ((i % 3) * 14);
      const kh = 92 + (i % 4) * 32;
      const sway = Math.sin(time * 1.5 + i * 0.9) * 16;
      const baseY = WORLD.height - 24;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(34, 114, 92, 0.78)' : 'rgba(48, 138, 106, 0.72)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kx, baseY);
      ctx.quadraticCurveTo(kx + sway * 0.55, baseY - kh * 0.5, kx + sway, baseY - kh);
      ctx.stroke();

      ctx.fillStyle = i % 2 === 0 ? 'rgba(46, 138, 108, 0.62)' : 'rgba(62, 162, 122, 0.56)';
      for (let b = 1; b <= 3; b += 1) {
        const frac = b * 0.25;
        const bx = kx + sway * frac;
        const by = baseY - kh * frac;
        const dir = b % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(bx + dir * 8, by, 10, 4, dir * -0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Trench bioluminescent vents
    if (spot.id === 'trench') {
      for (let i = 0; i < 4; i += 1) {
        const vx = 480 + i * 135;
        const vy = WORLD.height - 22;
        const glow = ctx.createRadialGradient(vx, vy, 2, vx, vy, 34);
        glow.addColorStop(0, 'rgba(92, 232, 255, 0.45)');
        glow.addColorStop(1, 'rgba(92, 232, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(vx, vy, 34, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawPierAndAngler(ctx, sim, gear, time) {
    ctx.save();
    // Timber pilings into the water
    ctx.fillStyle = '#2b1d17';
    for (const px of [28, 96, 168, 202]) {
      ctx.fillRect(px, WORLD.pierDeckY, 12, WORLD.height - WORLD.pierDeckY - 30);
    }

    // Pier deck
    ctx.fillStyle = '#4f3324';
    ctx.fillRect(0, WORLD.pierDeckY - 6, WORLD.pierRightX + 8, 12);
    ctx.fillStyle = '#6c4732';
    ctx.fillRect(0, WORLD.pierDeckY - 6, WORLD.pierRightX + 8, 4);

    // Lantern post & swaying warm glowing paper lantern
    const postX = 96;
    ctx.fillStyle = '#38231a';
    ctx.fillRect(postX, WORLD.pierDeckY - 118, 7, 114);
    ctx.fillRect(postX, WORLD.pierDeckY - 118, 34, 5);

    const sway = Math.sin(time * 1.9) * 3.5;
    const lx = postX + 30 + sway;
    const ly = WORLD.pierDeckY - 94;

    // Lantern warm aura
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 68);
    glow.addColorStop(0, 'rgba(255, 206, 108, 0.78)');
    glow.addColorStop(0.5, 'rgba(255, 145, 68, 0.25)');
    glow.addColorStop(1, 'rgba(255, 130, 50, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 68, 0, Math.PI * 2);
    ctx.fill();

    // Lantern reflection on water surface below post
    ctx.fillStyle = 'rgba(255, 190, 96, 0.24)';
    ctx.beginPath();
    ctx.ellipse(lx, WORLD.waterlineY + 14, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Paper lantern body
    ctx.strokeStyle = '#22140e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(postX + 30, WORLD.pierDeckY - 114);
    ctx.lineTo(lx, ly - 11);
    ctx.stroke();

    ctx.fillStyle = '#ffb859';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4d2215';
    ctx.fillRect(lx - 6, ly - 13, 12, 3);
    ctx.fillRect(lx - 6, ly + 10, 12, 3);

    // Angler silhouette on pier edge
    const ax = 160;
    const ay = WORLD.pierDeckY - 6;
    ctx.fillStyle = '#181c2b';
    // Body & legs
    ctx.beginPath();
    ctx.moveTo(ax - 12, ay);
    ctx.lineTo(ax - 8, ay - 36);
    ctx.lineTo(ax + 9, ay - 36);
    ctx.lineTo(ax + 12, ay);
    ctx.closePath();
    ctx.fill();
    // Head & straw kasa hat
    ctx.beginPath();
    ctx.arc(ax + 1, ay - 44, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a87d48';
    ctx.beginPath();
    ctx.moveTo(ax - 15, ay - 45);
    ctx.lineTo(ax + 1, ay - 56);
    ctx.lineTo(ax + 17, ay - 45);
    ctx.closePath();
    ctx.fill();

    // Flexing fishing rod
    const tip = computeRodTip(sim.rodBend);
    ctx.strokeStyle = gear.rod.color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(WORLD.rodBaseX, WORLD.rodBaseY);
    ctx.quadraticCurveTo(WORLD.rodBaseX + 52, WORLD.rodBaseY - 58, tip.x, tip.y);
    ctx.stroke();

    ctx.restore();
  }

  drawCastArcPreview(ctx, sim, gear) {
    const power = Math.max(0.2, Math.min(1, sim.charge));
    const tip = computeRodTip(0);
    const targetX = Math.min(WORLD.width - 95, WORLD.pierRightX + 140 + power * 660 * Math.min(1.22, gear.rod.castPower));
    ctx.save();
    ctx.fillStyle = 'rgba(255, 224, 140, 0.85)';
    for (let i = 1; i <= 12; i += 1) {
      const t = i / 12;
      const px = tip.x + (targetX - tip.x) * t;
      const arcLift = Math.sin(t * Math.PI) * (72 + power * 65);
      const py = tip.y + (WORLD.waterlineY - tip.y) * t - arcLift;
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawLineAndLure(ctx, sim, gear, time) {
    const tip = computeRodTip(sim.rodBend);
    const lx = sim.hooked ? sim.hooked.x : sim.lure.x;
    const ly = sim.hooked ? sim.hooked.y : sim.lure.y;

    ctx.save();
    ctx.strokeStyle = sim.tension > 0.72 ? '#ff8b7b' : gear.line.color;
    ctx.lineWidth = sim.tension > 0.72 ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(0, (1 - sim.tension) * 24);
    ctx.quadraticCurveTo((tip.x + lx) * 0.5, (tip.y + ly) * 0.5 + sag, lx, ly);
    ctx.stroke();

    // Surface bobber ring if lure is underwater
    if (ly > WORLD.waterlineY + 2) {
      const surfaceX = tip.x + ((lx - tip.x) * (WORLD.waterlineY - tip.y)) / (ly - tip.y);
      ctx.strokeStyle = sim.state === STATE.BITE ? 'rgba(255, 224, 128, 0.9)' : 'rgba(255, 232, 178, 0.55)';
      ctx.lineWidth = sim.state === STATE.BITE ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.ellipse(surfaceX, WORLD.waterlineY + 1, 14 + Math.sin(time * 5) * 3, 3.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (sim.state === STATE.BITE) {
        ctx.strokeStyle = 'rgba(255, 198, 108, 0.45)';
        ctx.beginPath();
        ctx.ellipse(surfaceX, WORLD.waterlineY + 1, 28 + Math.sin(time * 6) * 4, 6.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Lure visual + bite burst ring
    if (!sim.hooked) {
      if (sim.state === STATE.BITE) {
        const biteGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 36);
        biteGlow.addColorStop(0, 'rgba(255, 226, 130, 0.85)');
        biteGlow.addColorStop(0.55, 'rgba(255, 142, 82, 0.35)');
        biteGlow.addColorStop(1, 'rgba(255, 142, 82, 0)');
        ctx.fillStyle = biteGlow;
        ctx.beginPath();
        ctx.arc(lx, ly, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 226, 148, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(lx, ly, 16 + Math.sin(time * 12) * 3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (gear.lure.id === 'bobber') {
        const aura = ctx.createRadialGradient(lx, ly, 2, lx, ly, 18);
        aura.addColorStop(0, 'rgba(255, 195, 96, 0.65)');
        aura.addColorStop(1, 'rgba(255, 195, 96, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(lx, ly, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = gear.lure.color;
      ctx.beginPath();
      ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff3d6';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawAmbientFish(ctx, school, time) {
    for (const fish of school) {
      this.drawSpeciesShape(ctx, fish.species, fish.x, fish.y, fish.facing, fish.scale, time + fish.phaseOffset, 0.88);
    }
  }

  drawHookedFish(ctx, sim, time) {
    const f = sim.hooked;
    const thrash = f.surgeMode === 'surge' ? Math.sin(time * 24) * 0.22 : Math.sin(time * 6) * 0.05;
    const scale = 1.25 + Math.min(0.85, f.weight * 0.06);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(thrash);
    // Subtle underwater highlight aura around hooked fish
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
    glow.addColorStop(0, 'rgba(255, 224, 140, 0.28)');
    glow.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    this.drawSpeciesShape(ctx, f.species, 0, 0, f.facing, scale, time * 2.5, 1.0);
    ctx.restore();
  }

  drawSpeciesShape(ctx, species, x, y, facing, scale, animTime, alpha) {
    const p = species.palette;
    const wag = Math.sin(animTime * 4.5) * 5;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);

    if (species.shape === 'jelly') {
      const pulse = Math.sin(animTime * 3) * 2.5;
      ctx.fillStyle = p.body;
      ctx.beginPath();
      ctx.arc(0, -4, 15 + pulse * 0.4, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = p.fin;
      ctx.lineWidth = 1.6;
      for (let t = -9; t <= 9; t += 4.5) {
        ctx.beginPath();
        ctx.moveTo(t, -3);
        ctx.quadraticCurveTo(t + wag * 0.4, 8, t - wag * 0.3, 18);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (species.shape === 'oarfish') {
      // Sinuous ribbon body with crimson dorsal crest
      ctx.strokeStyle = p.fin;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let seg = 0; seg <= 6; seg += 1) {
        const sx = 24 - seg * 12;
        const sy = Math.sin(animTime * 4 + seg * 0.75) * 6 - 7;
        if (seg === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      ctx.strokeStyle = p.body;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let seg = 0; seg <= 6; seg += 1) {
        const sx = 24 - seg * 12;
        const sy = Math.sin(animTime * 4 + seg * 0.75) * 6;
        if (seg === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Head crest plume & eye
      ctx.fillStyle = p.fin;
      ctx.beginPath();
      ctx.moveTo(22, -4);
      ctx.lineTo(14, -18);
      ctx.lineTo(25, -10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(21, -1, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const bodyLen = species.shape === 'needle' ? 30 : species.shape === 'sturgeon' ? 28 : 22;
    const bodyHeight = species.shape === 'snapper' || species.shape === 'bream' ? 13 : species.shape === 'needle' ? 5.5 : 10;

    // Tail fin
    ctx.fillStyle = p.fin;
    ctx.beginPath();
    ctx.moveTo(-bodyLen + 4, 0);
    ctx.lineTo(-bodyLen - 12, -bodyHeight * 0.9 + wag);
    ctx.lineTo(-bodyLen - 9, wag * 0.4);
    ctx.lineTo(-bodyLen - 12, bodyHeight * 0.9 + wag);
    ctx.closePath();
    ctx.fill();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(-6, -bodyHeight + 1);
    ctx.lineTo(2, -bodyHeight - 7);
    ctx.lineTo(9, -bodyHeight + 2);
    ctx.closePath();
    ctx.fill();

    // Main body
    const grad = ctx.createLinearGradient(0, -bodyHeight, 0, bodyHeight);
    grad.addColorStop(0, p.body);
    grad.addColorStop(0.62, p.body);
    grad.addColorStop(1, p.belly);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyLen, bodyHeight, 0, 0, Math.PI * 2);
    ctx.fill();

    // Koi blotches or trout/sturgeon markings
    ctx.fillStyle = p.accent;
    if (species.shape === 'koi') {
      ctx.beginPath();
      ctx.ellipse(-4, -3, 7, 4, 0.2, 0, Math.PI * 2);
      ctx.ellipse(9, -2, 5, 3.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (species.shape === 'trout') {
      for (const sx of [-9, -2, 5]) {
        ctx.beginPath();
        ctx.arc(sx, -3, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.shape === 'angler') {
      // Glowing esca beacon stalk
      ctx.strokeStyle = '#6f65a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, -7);
      ctx.quadraticCurveTo(26, -20, 29, -8);
      ctx.stroke();
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(29, -8, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (species.shape === 'catfish') {
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(19, 3);
      ctx.quadraticCurveTo(27, 8, 25, 13);
      ctx.stroke();
    }

    // Eye
    ctx.fillStyle = '#0e131f';
    ctx.beginPath();
    ctx.arc(bodyLen * 0.62, -bodyHeight * 0.25, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bodyLen * 0.64, -bodyHeight * 0.3, 0.9, 0, Math.PI * 2);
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

  drawDiegeticIndicators(ctx, sim, spot, time) {
    ctx.save();

    // Charge bar tucked cleanly in sky above angler when aiming
    if (sim.state === STATE.CHARGING) {
      const bx = 240;
      const by = 148;
      ctx.fillStyle = 'rgba(13, 18, 30, 0.85)';
      ctx.strokeStyle = 'rgba(255, 212, 122, 0.6)';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, bx, by, 148, 26, 13, true, true);
      ctx.fillStyle = '#ffd06b';
      this.roundRect(ctx, bx + 4, by + 4, 140 * sim.charge, 18, 9, true, false);
      ctx.fillStyle = '#fff7e2';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.fillText(`CAST ${Math.round(sim.charge * 100)}%`, bx + 46, by + 17);
    }

    // Bite alert banner cleanly above waterline
    if (sim.state === STATE.BITE) {
      const pulse = 1 + Math.sin(time * 16) * 0.05;
      const bx = Math.min(WORLD.width - 150, Math.max(260, sim.lure.x));
      const by = WORLD.waterlineY - 56;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#d93832';
      ctx.strokeStyle = '#ffe082';
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, -88, -20, 176, 36, 18, true, true);
      ctx.fillStyle = '#fff9eb';
      ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('! BITE — STRIKE !', 0, 3);
      ctx.restore();

      ctx.fillStyle = 'rgba(11, 18, 30, 0.84)';
      ctx.strokeStyle = 'rgba(147, 225, 255, 0.5)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, bx - 64, WORLD.waterlineY - 30, 128, 22, 11, true, true);
      ctx.fillStyle = '#d8f3ff';
      ctx.font = '600 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Depth ${sim.lure.depth.toFixed(1)}m / ${spot.maxDepth}m`, bx, WORLD.waterlineY - 15);
    }

    // Diegetic Tension & Progress Arc in sky above action during Reeling
    if (sim.state === STATE.REELING && sim.hooked) {
      const cx = 640;
      const cy = 196;
      const radius = 84;
      const startAng = Math.PI * 1.08;
      const sweep = Math.PI * 0.84;

      // Backdrop plaque in sky so it never obscures water
      ctx.fillStyle = 'rgba(11, 17, 30, 0.84)';
      ctx.strokeStyle = 'rgba(255, 210, 128, 0.5)';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, cx - 132, cy - 102, 264, 126, 16, true, true);

      // Clean upper-arch tension gauge (never crosses text!)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy - 6, radius, startAng, startAng + sweep);
      ctx.stroke();

      const tColor = sim.tension > 0.75 ? '#ff5449' : sim.tension > 0.5 ? '#ffb84d' : '#57e3c2';
      ctx.strokeStyle = tColor;
      ctx.beginPath();
      ctx.arc(cx, cy - 6, radius, startAng, startAng + sweep * Math.min(1, sim.tension));
      ctx.stroke();

      // Mode badge & fish name cleanly nestled under the arch
      const isSurge = sim.hooked.surgeMode === 'surge';
      ctx.textAlign = 'center';
      ctx.fillStyle = isSurge ? '#ff7c6e' : '#7ef5d8';
      ctx.font = 'bold 13px Segoe UI, sans-serif';
      ctx.fillText(isSurge ? 'THRASH SURGE — SLACK!' : 'CALM GLIDE — REEL!', cx, cy - 42);

      ctx.fillStyle = '#fff4dd';
      ctx.font = 'bold 13px Segoe UI, sans-serif';
      ctx.fillText(`${sim.hooked.species.name} · ${sim.hooked.weight} kg`, cx, cy - 22);

      ctx.fillStyle = '#b4c7da';
      ctx.font = '11px Segoe UI, sans-serif';
      ctx.fillText(`Tension ${Math.round(sim.tension * 100)}%`, cx, cy - 6);

      // Catch distance progress bar cleanly at bottom of plaque
      const prog = Math.max(0, Math.min(1, 1 - sim.hooked.distance / sim.hooked.maxDistance));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      this.roundRect(ctx, cx - 84, cy + 4, 168, 8, 4, true, false);
      ctx.fillStyle = '#ffd573';
      this.roundRect(ctx, cx - 84, cy + 4, 168 * prog, 8, 4, true, false);
    }

    // Subtle lure depth tag near surface while sinking/waiting
    if ((sim.state === STATE.SINKING || sim.state === STATE.NIBBLING) && sim.lure.y > WORLD.waterlineY + 6) {
      ctx.fillStyle = 'rgba(11, 18, 30, 0.78)';
      ctx.strokeStyle = 'rgba(147, 225, 255, 0.45)';
      ctx.lineWidth = 1;
      const tagX = Math.min(WORLD.width - 135, Math.max(245, sim.lure.x - 54));
      const tagY = WORLD.waterlineY - 34;
      this.roundRect(ctx, tagX, tagY, 108, 22, 11, true, true);
      ctx.fillStyle = '#d4f1ff';
      ctx.font = '600 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Depth ${sim.lure.depth.toFixed(1)}m / ${spot.maxDepth}m`, tagX + 54, tagY + 15);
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
