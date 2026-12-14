// Underwater reef seafloor, drop-off shelf contours, corals, fluted clams, kelp, and bubble streams.

import { WORLD } from './physics.js';

export function drawSeafloorAndEcosystem(ctx, spot, time) {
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

  ctx.fillStyle = spot.sandShade;
  ctx.beginPath();
  ctx.moveTo(0, WORLD.height);
  ctx.lineTo(0, WORLD.height - 22);
  ctx.quadraticCurveTo(420, WORLD.height - 34, 860, WORLD.height - 20);
  ctx.lineTo(1280, WORLD.height - 26);
  ctx.lineTo(1280, WORLD.height);
  ctx.closePath();
  ctx.fill();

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
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tipX * 0.6 + c.x * 0.4, tipY * 0.6 + c.y * 0.4);
        ctx.lineTo(tipX + (ang >= 0 ? 7 : -7), tipY - 6);
        ctx.stroke();
        ctx.lineWidth = 5;
      }
    }
  }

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
