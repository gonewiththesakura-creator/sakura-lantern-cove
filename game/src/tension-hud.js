// Sleek diegetic horizon gauges: cast charge bar, bite strike banner, and open brass-and-emerald Tension Arc.

import { STATE, WORLD } from './physics.js';

export function drawHorizonIndicators(ctx, sim, spot, time) {
  ctx.save();

  if (sim.state === STATE.CHARGING) {
    const bx = 265;
    const by = 148;
    ctx.fillStyle = 'rgba(10, 24, 46, 0.86)';
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.8)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, bx, by, 156, 28, 14, true, true);
    ctx.fillStyle = '#ffcf5c';
    roundRect(ctx, bx + 4, by + 4, 148 * sim.charge, 20, 10, true, false);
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
    roundRect(ctx, -90, -20, 180, 36, 18, true, true);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('! BITE — STRIKE !', 0, 3);
    ctx.restore();

    ctx.fillStyle = 'rgba(9, 32, 58, 0.88)';
    ctx.strokeStyle = 'rgba(147, 232, 255, 0.6)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, bx - 68, WORLD.waterlineY - 30, 136, 22, 11, true, true);
    ctx.fillStyle = '#dcf7ff';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Depth ${sim.lure.depth.toFixed(1)}m / ${spot.maxDepth}m`, bx, WORLD.waterlineY - 15);
  }

  if (sim.state === STATE.REELING && sim.hooked) {
    const cx = 545;
    const cy = 204;
    const radius = 84;
    const startAng = Math.PI * 1.1;
    const sweep = Math.PI * 0.8;

    ctx.strokeStyle = 'rgba(9, 24, 46, 0.55)';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAng, startAng + sweep);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(72, 232, 178, 0.45)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAng + sweep * 0.14, startAng + sweep * 0.68);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 89, 74, 0.5)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAng + sweep * 0.72, startAng + sweep);
    ctx.stroke();

    const tColor = sim.tension > 0.74 ? '#ff594a' : sim.tension > 0.48 ? '#ffcb4d' : '#4ce8bd';
    ctx.strokeStyle = tColor;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAng, startAng + sweep * Math.min(1, sim.tension));
    ctx.stroke();

    const needleAng = startAng + sweep * Math.min(1, sim.tension);
    ctx.strokeStyle = '#ffe585';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(needleAng) * (radius - 16), cy + Math.sin(needleAng) * (radius - 16));
    ctx.lineTo(cx + Math.cos(needleAng) * (radius + 9), cy + Math.sin(needleAng) * (radius + 9));
    ctx.stroke();

    const isSurge = sim.hooked.surgeMode === 'surge';
    ctx.fillStyle = 'rgba(9, 26, 52, 0.84)';
    ctx.strokeStyle = isSurge ? 'rgba(255, 118, 102, 0.8)' : 'rgba(116, 242, 206, 0.78)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, cx - 134, cy - 50, 268, 46, 12, true, true);

    ctx.textAlign = 'center';
    ctx.fillStyle = isSurge ? '#ff8e80' : '#7ef7d6';
    ctx.font = 'bold 11.5px Segoe UI, sans-serif';
    ctx.fillText(
      `${isSurge ? 'SURGE — SLACK!' : 'GLIDE — REEL!'} · ${sim.hooked.species.name} (${sim.hooked.weight} kg)`,
      cx,
      cy - 31
    );

    const prog = Math.max(0, Math.min(1, 1 - sim.hooked.distance / sim.hooked.maxDistance));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    roundRect(ctx, cx - 88, cy - 19, 176, 6, 3, true, false);
    ctx.fillStyle = '#ffd566';
    roundRect(ctx, cx - 88, cy - 19, 176 * prog, 6, 3, true, false);
  }

  if ((sim.state === STATE.SINKING || sim.state === STATE.NIBBLING) && sim.lure.y > WORLD.waterlineY + 6) {
    ctx.fillStyle = 'rgba(9, 32, 58, 0.84)';
    ctx.strokeStyle = 'rgba(147, 232, 255, 0.55)';
    ctx.lineWidth = 1;
    const tagX = Math.min(WORLD.width - 140, Math.max(270, sim.lure.x - 58));
    const tagY = WORLD.waterlineY - 34;
    roundRect(ctx, tagX, tagY, 116, 22, 11, true, true);
    ctx.fillStyle = '#dcf7ff';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Depth ${sim.lure.depth.toFixed(1)}m / ${spot.maxDepth}m`, tagX + 58, tagY + 15);
  }

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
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
