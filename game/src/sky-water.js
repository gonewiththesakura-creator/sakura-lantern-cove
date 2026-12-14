// Sky gradients, spot headlands (lighthouse, basalt sea-arch, volcanic spire),
// sunlit water caustics, sonar pings, current ribbons, and sleek margin depth/current ticks.

import { depthToY, getBoatPose, STATE, WORLD } from './physics.js';

export function drawSkyAndHeadland(ctx, spot, phase, time) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD.waterlineY);
  skyGrad.addColorStop(0, phase.skyTop);
  skyGrad.addColorStop(0.56, phase.skyMid);
  skyGrad.addColorStop(1, phase.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.waterlineY);

  // Subtle stars in twilight / dusk upper sky
  if (phase.starAlpha > 0.05) {
    ctx.save();
    for (let i = 0; i < 42; i += 1) {
      const sx = ((i * 211 + 43) % 1240) + 20;
      const sy = ((i * 79 + 21) % 135) + 18;
      const tw = 0.45 + 0.55 * Math.sin(time * 2.1 + i * 1.4);
      ctx.fillStyle = `rgba(245, 250, 255, ${phase.starAlpha * tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 1.6 : 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Sun or moon disc & warm atmospheric halo
  const sunX = spot.id === 'shoals' ? 830 : spot.id === 'dropoff' ? 885 : 760;
  const sunY = phase.sunY;
  const halo = ctx.createRadialGradient(sunX, sunY, 14, sunX, sunY, 170);
  halo.addColorStop(0, phase.sunColor);
  halo.addColorStop(0.36, phase.sunGlow);
  halo.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 170, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = phase.sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, phase.id === 'twilight' ? 24 : 33, 0, Math.PI * 2);
  ctx.fill();

  // Sunlit cumulus clouds
  drawCloud(ctx, 290 + Math.sin(time * 0.12) * 14, 118, 1.04, phase.cloudAlpha);
  drawCloud(ctx, 645 + Math.cos(time * 0.1) * 12, 102, 0.84, phase.cloudAlpha * 0.9);
  drawCloud(ctx, 1045 + Math.sin(time * 0.08) * 10, 106, 0.9, phase.cloudAlpha * 0.92);

  // Distant horizon ridge
  ctx.fillStyle = phase.id === 'sunset' ? '#6a4b69' : phase.id === 'twilight' ? '#1e355c' : '#5c91b8';
  ctx.beginPath();
  ctx.moveTo(0, WORLD.waterlineY);
  ctx.lineTo(0, 224);
  ctx.quadraticCurveTo(185, 196, 370, 226);
  ctx.quadraticCurveTo(550, 204, 740, 234);
  ctx.lineTo(740, WORLD.waterlineY);
  ctx.closePath();
  ctx.fill();

  if (spot.headlandType === 'lighthouse') {
    drawLighthouseHeadland(ctx, time);
  } else if (spot.headlandType === 'arch') {
    drawBasaltArchHeadland(ctx, phase);
  } else {
    drawVolcanicSpireHeadland(ctx, phase);
  }
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255, 250, 242, ${alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.arc(24, -6, 26, 0, Math.PI * 2);
  ctx.arc(52, 0, 20, 0, Math.PI * 2);
  ctx.arc(26, 8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLighthouseHeadland(ctx, time) {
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

  ctx.fillStyle = '#43965e';
  ctx.beginPath();
  ctx.moveTo(955, 226);
  ctx.quadraticCurveTo(1065, 180, 1280, 195);
  ctx.lineTo(1280, 206);
  ctx.quadraticCurveTo(1070, 195, 964, 232);
  ctx.closePath();
  ctx.fill();

  drawPalmTree(ctx, 1085, 198, 0.95, time);
  drawPalmTree(ctx, 1212, 194, 0.82, time + 1.4);
  drawLighthouse(ctx, 1148, 190, time);
}

function drawBasaltArchHeadland(ctx, phase) {
  ctx.save();
  // Basalt sea-arch cliff silhouette catching rim light
  ctx.fillStyle = phase.id === 'sunset' ? '#4f3245' : '#2f455e';
  ctx.beginPath();
  ctx.moveTo(940, WORLD.waterlineY);
  ctx.lineTo(975, 206);
  ctx.lineTo(1045, 174);
  ctx.lineTo(1140, 168);
  ctx.lineTo(1235, 182);
  ctx.lineTo(1280, 192);
  ctx.lineTo(1280, WORLD.waterlineY);
  ctx.lineTo(1152, WORLD.waterlineY);
  ctx.arc(1108, WORLD.waterlineY, 44, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();

  // Warm rim highlight on arch crest
  ctx.strokeStyle = phase.id === 'sunset' ? 'rgba(255, 196, 118, 0.7)' : 'rgba(205, 236, 255, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(975, 206);
  ctx.lineTo(1045, 174);
  ctx.lineTo(1140, 168);
  ctx.lineTo(1235, 182);
  ctx.stroke();
  ctx.restore();
}

function drawVolcanicSpireHeadland(ctx, phase) {
  ctx.save();
  ctx.fillStyle = phase.id === 'twilight' ? '#172542' : '#3b4a66';
  ctx.beginPath();
  ctx.moveTo(985, WORLD.waterlineY);
  ctx.lineTo(1032, 164);
  ctx.lineTo(1062, 148);
  ctx.lineTo(1098, 206);
  ctx.lineTo(1168, 172);
  ctx.lineTo(1280, 202);
  ctx.lineTo(1280, WORLD.waterlineY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPalmTree(ctx, x, baseY, scale, time) {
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

function drawLighthouse(ctx, cx, baseY, time) {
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
  for (const [y1, y2, w1, w2] of [[14, 30, 10.5, 9], [46, 58, 8, 7.2]]) {
    ctx.beginPath();
    ctx.moveTo(cx - w1, baseY - y1);
    ctx.lineTo(cx - w2, baseY - y2);
    ctx.lineTo(cx + w2, baseY - y2);
    ctx.lineTo(cx + w1, baseY - y1);
    ctx.closePath();
    ctx.fill();
  }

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

export function drawWaterAndCaustics(ctx, spot, phase, time) {
  const waterGrad = ctx.createLinearGradient(0, WORLD.waterlineY, 0, WORLD.height);
  waterGrad.addColorStop(0, phase.waterSurface);
  waterGrad.addColorStop(0.42, phase.waterMid);
  waterGrad.addColorStop(1, phase.waterDeep);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, WORLD.waterlineY, WORLD.width, WORLD.height - WORLD.waterlineY);

  ctx.save();
  for (let i = 0; i < 6; i += 1) {
    const bx = 290 + i * 175 + Math.sin(time * 0.55 + i) * 16;
    const beam = ctx.createLinearGradient(bx, WORLD.waterlineY, bx - 90, WORLD.height);
    beam.addColorStop(0, `rgba(${phase.shimmerColor}, ${phase.beamAlpha})`);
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

  ctx.strokeStyle = phase.id === 'sunset' ? 'rgba(255, 224, 168, 0.88)' : 'rgba(255, 252, 232, 0.88)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= WORLD.width; x += 14) {
    const wy = WORLD.waterlineY + Math.sin(x * 0.025 + time * 2.6) * 3.0;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Sun/moon reflection shimmer path on the water surface
  const sunX = spot.id === 'shoals' ? 830 : spot.id === 'dropoff' ? 885 : 760;
  const rows = phase.id === 'sunset' ? 12 : 8;
  for (let i = 0; i < rows; i += 1) {
    const sy = WORLD.waterlineY + 7 + i * 6;
    const w = (phase.id === 'sunset' ? 92 : 62) - i * 5 + Math.sin(time * 3.2 + i) * 10;
    ctx.fillStyle = `rgba(${phase.shimmerColor}, ${0.52 - i * 0.036})`;
    ctx.fillRect(sunX - w * 0.5 + Math.sin(time * 2.2 + i) * 9, sy, Math.max(12, w), 2.6);
  }
  ctx.restore();
}

export function drawSonarPings(ctx, sim, time) {
  if (sim.state !== STATE.REELING && sim.state !== STATE.BITE && sim.state !== STATE.SINKING) return;
  const boat = getBoatPose(time);
  const originX = boat.x + 28;
  const originY = WORLD.waterlineY + 18;
  const targetX = sim.hooked ? sim.hooked.x : sim.lure.x;
  const targetY = sim.hooked ? sim.hooked.y : sim.lure.y;
  const angle = Math.atan2(targetY - originY, targetX - originX);

  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const pulse = (time * 0.85 + i * 0.33) % 1;
    const r = 65 + pulse * 290;
    const alpha = (1 - pulse) * 0.32;
    ctx.strokeStyle =
      sim.state === STATE.BITE ? `rgba(255, 224, 128, ${alpha * 1.25})` : `rgba(140, 245, 255, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(originX, originY, r, angle - 0.24, angle + 0.24);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCurrentRibbonsAndThermocline(ctx, spot, phase, time) {
  ctx.save();
  const currentKnots = spot.currentKnots * phase.currentMult;
  const dir = currentKnots >= 0 ? 1 : -1;
  const speed = Math.abs(currentKnots) * 48;

  for (let r = 0; r < 5; r += 1) {
    const baseY = WORLD.waterlineY + 72 + r * 68;
    const offset = (((time * speed * dir + r * 210) % 1360) + 1360) % 1360 - 80;
    const ribbonLen = 175;
    const grad = ctx.createLinearGradient(offset, baseY, offset + ribbonLen * dir, baseY);
    grad.addColorStop(0, 'rgba(175, 248, 255, 0)');
    grad.addColorStop(0.5, 'rgba(205, 252, 255, 0.34)');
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
    ctx.strokeStyle = 'rgba(220, 252, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax - 6 * dir, ay - 4);
    ctx.lineTo(ax, ay);
    ctx.lineTo(ax - 6 * dir, ay + 4);
    ctx.stroke();
  }

  if (spot.thermoclineDepth < spot.maxDepth) {
    const thermoY = depthToY(spot.thermoclineDepth, spot.maxDepth);
    ctx.strokeStyle = 'rgba(148, 242, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(270, thermoY);
    ctx.lineTo(WORLD.width - 18, thermoY);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function drawWaterMarginTicks(ctx, spot, phase) {
  ctx.save();
  const currentKnots = spot.currentKnots * phase.currentMult;
  const dir = currentKnots >= 0 ? 1 : -1;

  // Sleek translucent depth ruler ticks along far right margin (no bulky dark boxes in water)
  ctx.strokeStyle = 'rgba(200, 245, 255, 0.35)';
  ctx.fillStyle = 'rgba(215, 248, 255, 0.75)';
  ctx.font = '600 10px Segoe UI, sans-serif';
  ctx.textAlign = 'right';

  for (let d = 5; d < spot.maxDepth; d += 5) {
    const y = depthToY(d, spot.maxDepth);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(WORLD.width - 14, y);
    ctx.lineTo(WORLD.width - 4, y);
    ctx.stroke();
    ctx.fillText(`${d}m`, WORLD.width - 18, y + 3.5);
  }

  if (spot.thermoclineDepth < spot.maxDepth) {
    const thermoY = depthToY(spot.thermoclineDepth, spot.maxDepth);
    ctx.fillStyle = 'rgba(155, 242, 255, 0.9)';
    ctx.font = 'bold 10px Segoe UI, sans-serif';
    ctx.fillText(`THERMOCLINE ${spot.thermoclineDepth}m`, WORLD.width - 18, thermoY - 6);
  }

  const knText = `CURRENT ${currentKnots >= 0 ? '+' : ''}${currentKnots.toFixed(1)} kn ${dir > 0 ? 'EAST →' : '← WEST'}`;
  ctx.fillStyle = 'rgba(220, 250, 255, 0.88)';
  ctx.font = 'bold 10.5px Segoe UI, sans-serif';
  ctx.fillText(knText, WORLD.width - 16, WORLD.waterlineY + 20);
  ctx.restore();
}
