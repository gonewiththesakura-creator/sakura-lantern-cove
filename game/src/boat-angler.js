// Wooden outrigger driftboat, sun-hatted angler, flexed rod, brass reel, cast preview, and taut line spray.

import { computeRodTip, getBoatPose, STATE, WORLD } from './physics.js';

export function drawDriftboatAndAngler(ctx, sim, gear, time) {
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

  // Tackle chest & brass deck lamp
  ctx.fillStyle = '#a86534';
  ctx.fillRect(-62, -26, 32, 17);
  ctx.strokeStyle = '#ffd566';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-62, -26, 32, 17);
  ctx.fillStyle = '#f2b840';
  ctx.fillRect(-75, -21, 7, 11);

  // Sun-hatted angler gripping flexed rod
  ctx.fillStyle = '#244f7a';
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.lineTo(13, -40);
  ctx.lineTo(31, -40);
  ctx.lineTo(34, -8);
  ctx.closePath();
  ctx.fill();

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

  // Painted cedar hull with curved plank strakes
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
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tip.baseX, tip.baseY);
  ctx.quadraticCurveTo(tip.baseX + 54, tip.baseY - 62, tip.x, tip.y);
  ctx.stroke();

  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(tip.baseX + 10, tip.baseY - 6, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#734a14';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

export function drawCastArcPreview(ctx, sim, gear, time) {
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

export function drawLineAndLure(ctx, sim, gear, time) {
  const tip = computeRodTip(sim.rodBend, time);
  const lx = sim.hooked ? sim.hooked.x : sim.lure.x;
  const ly = sim.hooked ? sim.hooked.y : sim.lure.y;

  ctx.save();
  const vibrating = sim.state === STATE.REELING ? Math.sin(time * 42) * (1.2 + sim.tension * 2.2) : 0;
  ctx.strokeStyle = sim.tension > 0.74 ? '#ff6452' : gear.line.color;
  ctx.lineWidth = sim.tension > 0.74 ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = sim.state === STATE.REELING ? 0 : Math.max(0, (1 - sim.tension) * 18);
  ctx.quadraticCurveTo((tip.x + lx) * 0.5, (tip.y + ly) * 0.5 + sag + vibrating, lx, ly);
  ctx.stroke();

  if (ly > WORLD.waterlineY + 2) {
    const sx = tip.x + ((lx - tip.x) * (WORLD.waterlineY - tip.y)) / (ly - tip.y);
    ctx.strokeStyle = sim.state === STATE.BITE ? 'rgba(255, 232, 118, 0.95)' : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = sim.state === STATE.BITE ? 2.5 : 1.9;
    ctx.beginPath();
    ctx.ellipse(sx, WORLD.waterlineY + 1, 16 + Math.sin(time * 5) * 3, 4.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (sim.state === STATE.BITE || sim.state === STATE.REELING) {
      ctx.strokeStyle = 'rgba(255, 245, 200, 0.65)';
      ctx.beginPath();
      ctx.ellipse(sx, WORLD.waterlineY + 1, 32 + Math.sin(time * 6) * 4, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(250, 254, 255, 0.92)';
      for (const [dx, dy, r] of [[-18, -10, 2.5], [-8, -18, 3.0], [3, -21, 2.6], [12, -16, 2.7], [21, -9, 2.2]]) {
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
