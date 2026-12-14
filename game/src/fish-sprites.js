// Distinct anatomical Canvas 2D fish sprites for all 10 Sunglass Reef species.

export function drawSpeciesShape(ctx, species, x, y, facing, scale, animTime, alpha) {
  const p = species.palette;
  const wag = Math.sin(animTime * 4.8) * 5;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  if (species.shape === 'eagleray' || species.shape === 'manta') {
    drawRaySprite(ctx, species.shape === 'manta', p, wag, animTime);
  } else if (species.shape === 'mahimahi') {
    drawMahiSprite(ctx, p, wag);
  } else if (species.shape === 'swordfish') {
    drawSwordfishSprite(ctx, p, wag);
  } else if (species.shape === 'lionfish') {
    drawLionfishSprite(ctx, p, wag);
  } else if (species.shape === 'parrot') {
    drawParrotfishSprite(ctx, p, wag);
  } else if (species.shape === 'coelacanth') {
    drawCoelacanthSprite(ctx, p, wag);
  } else if (species.shape === 'trevally') {
    drawTrevallySprite(ctx, p, wag);
  } else if (species.shape === 'grouper') {
    drawGrouperSprite(ctx, p, wag);
  } else {
    drawSnapperSprite(ctx, p, wag);
  }

  ctx.restore();
}

function drawEye(ctx, x, y, r = 2.4) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, r + 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + 0.3, y, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
}

function drawRaySprite(ctx, isManta, p, wag, animTime) {
  const span = isManta ? 29 : 23;
  const flap = Math.sin(animTime * 3.5) * 4;
  ctx.strokeStyle = p.fin;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-28, wag * 0.4, -44, wag * 0.6);
  ctx.stroke();

  ctx.fillStyle = p.body;
  ctx.beginPath();
  if (isManta) {
    // Forward cephalic lobes & soaring triangular wings
    ctx.moveTo(23, -4);
    ctx.lineTo(15, -2);
    ctx.lineTo(-2, -span + flap);
    ctx.lineTo(-17, -4);
    ctx.lineTo(-17, 4);
    ctx.lineTo(-2, span - flap);
    ctx.lineTo(15, 2);
    ctx.lineTo(23, 4);
  } else {
    ctx.moveTo(22, 0);
    ctx.quadraticCurveTo(3, -span + flap, -16, -4);
    ctx.lineTo(-16, 4);
    ctx.quadraticCurveTo(3, span - flap, 22, 0);
  }
  ctx.closePath();
  ctx.fill();

  if (!isManta) {
    ctx.fillStyle = p.accent;
    for (const [sx, sy] of [[2, -7], [-4, -11], [4, 7], [-5, 10], [-9, 0]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawEye(ctx, 13, -3, 1.5);
}

function drawMahiSprite(ctx, p, wag) {
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-43, -14 + wag);
  ctx.lineTo(-34, wag * 0.3);
  ctx.lineTo(-43, 14 + wag);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.fin;
  ctx.beginPath();
  ctx.moveTo(23, -12);
  ctx.quadraticCurveTo(0, -22, -23, -7);
  ctx.lineTo(-21, -2);
  ctx.lineTo(23, -6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#53c7f0';
  ctx.beginPath();
  ctx.moveTo(7, 2);
  ctx.lineTo(-5, 8);
  ctx.lineTo(4, 1);
  ctx.closePath();
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -12, 0, 12);
  grad.addColorStop(0, p.body);
  grad.addColorStop(0.55, p.body);
  grad.addColorStop(1, p.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(25, -10);
  ctx.quadraticCurveTo(31, 0, 24, 9);
  ctx.quadraticCurveTo(0, 14, -28, 2);
  ctx.lineTo(-28, -3);
  ctx.quadraticCurveTo(2, -13, 25, -10);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(14, 58, 52, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(14, 0, 6.5, -0.7, 0.8);
  ctx.stroke();
  drawEye(ctx, 20, -2, 2.4);
}

function drawSwordfishSprite(ctx, p, wag) {
  ctx.fillStyle = p.fin;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(-45, -15 + wag);
  ctx.lineTo(-36, wag * 0.25);
  ctx.lineTo(-45, 15 + wag);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(5, -7);
  ctx.quadraticCurveTo(0, -25, -11, -21);
  ctx.quadraticCurveTo(-5, -12, -9, -6);
  ctx.closePath();
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -9, 0, 9);
  grad.addColorStop(0, p.body);
  grad.addColorStop(0.6, '#5f8fc7');
  grad.addColorStop(1, p.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(49, -1);
  ctx.lineTo(22, -6);
  ctx.quadraticCurveTo(0, -11, -29, -2);
  ctx.lineTo(-29, 2);
  ctx.quadraticCurveTo(0, 11, 22, 5);
  ctx.lineTo(49, 0.8);
  ctx.closePath();
  ctx.fill();

  drawEye(ctx, 17, -2, 2.0);
}

function drawLionfishSprite(ctx, p, wag) {
  // Fanned venomous dorsal & pectoral plumes
  ctx.strokeStyle = p.fin;
  ctx.lineWidth = 2.0;
  for (const [bx, tx, ty] of [[-8, -18, -19], [-2, -6, -22], [4, 6, -20], [9, 15, -16]]) {
    ctx.beginPath();
    ctx.moveTo(bx, -6);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }
  for (const [bx, tx, ty] of [[-4, -14, 17], [3, -2, 19], [9, 9, 16]]) {
    ctx.beginPath();
    ctx.moveTo(bx, 6);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }

  ctx.fillStyle = p.fin;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-28, -10 + wag);
  ctx.lineTo(-28, 10 + wag);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = p.belly;
  ctx.lineWidth = 2.5;
  for (const sx of [-9, -3, 3, 9]) {
    ctx.beginPath();
    ctx.moveTo(sx, -8);
    ctx.lineTo(sx - 2, 8);
    ctx.stroke();
  }
  drawEye(ctx, 12, -2.5, 2.0);
}

function drawParrotfishSprite(ctx, p, wag) {
  ctx.fillStyle = p.fin;
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.lineTo(-31, -11 + wag);
  ctx.lineTo(-27, wag * 0.3);
  ctx.lineTo(-31, 11 + wag);
  ctx.closePath();
  ctx.fill();

  // Long continuous dorsal & anal fins
  ctx.beginPath();
  ctx.moveTo(-14, -9);
  ctx.lineTo(10, -14);
  ctx.lineTo(13, -7);
  ctx.closePath();
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -12, 0, 12);
  grad.addColorStop(0, p.body);
  grad.addColorStop(0.65, p.body);
  grad.addColorStop(1, p.belly);
  ctx.fillStyle = grad;
  // Curved parrot beak profile
  ctx.beginPath();
  ctx.moveTo(22, 1);
  ctx.quadraticCurveTo(20, -11, 2, -12);
  ctx.quadraticCurveTo(-18, -10, -21, 0);
  ctx.quadraticCurveTo(-17, 11, 3, 12);
  ctx.quadraticCurveTo(19, 10, 22, 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.accent;
  ctx.fillRect(-10, -2, 18, 2);
  drawEye(ctx, 14, -3, 2.1);
}

function drawSnapperSprite(ctx, p, wag) {
  ctx.fillStyle = p.fin;
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.lineTo(-32, -12 + wag);
  ctx.lineTo(-27, wag * 0.3);
  ctx.lineTo(-32, 12 + wag);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(3, -18);
  ctx.lineTo(11, -8);
  ctx.closePath();
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -12, 0, 12);
  grad.addColorStop(0, p.body);
  grad.addColorStop(0.7, p.body);
  grad.addColorStop(1, p.belly);
  ctx.fillStyle = grad;
  // Angular sloped snout
  ctx.beginPath();
  ctx.moveTo(24, 2);
  ctx.lineTo(8, -12);
  ctx.quadraticCurveTo(-12, -12, -21, 0);
  ctx.quadraticCurveTo(-10, 13, 10, 11);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.accent;
  ctx.fillRect(-12, -2, 24, 2.2);
  ctx.fillRect(-10, 2.5, 20, 1.8);
  drawEye(ctx, 13, -3, 2.1);
}

function drawTrevallySprite(ctx, p, wag) {
  ctx.fillStyle = p.fin;
  ctx.beginPath();
  ctx.moveTo(-23, 0);
  ctx.lineTo(-38, -14 + wag);
  ctx.lineTo(-31, wag * 0.3);
  ctx.lineTo(-38, 14 + wag);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-6, -9);
  ctx.lineTo(2, -19);
  ctx.lineTo(10, -9);
  ctx.closePath();
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -11, 0, 11);
  grad.addColorStop(0, p.body);
  grad.addColorStop(0.6, '#b7d9f0');
  grad.addColorStop(1, p.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(27, 0);
  ctx.quadraticCurveTo(14, -14, -24, -2);
  ctx.lineTo(-24, 2);
  ctx.quadraticCurveTo(14, 14, 27, 0);
  ctx.closePath();
  ctx.fill();
  drawEye(ctx, 17, -2.5, 2.1);
}

function drawGrouperSprite(ctx, p, wag) {
  ctx.fillStyle = p.fin;
  // Rounded paddle tail
  ctx.beginPath();
  ctx.arc(-22, wag * 0.4, 11, Math.PI * 0.5, Math.PI * 1.5);
  ctx.lineTo(-16, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-12, -9);
  ctx.lineTo(4, -16);
  ctx.lineTo(11, -8);
  ctx.closePath();
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -12, 0, 12);
  grad.addColorStop(0, p.body);
  grad.addColorStop(0.7, p.body);
  grad.addColorStop(1, p.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.accent;
  for (const [sx, sy] of [[-10, -4], [-3, 3], [5, -5], [9, 3], [-5, -7]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawEye(ctx, 15, -3, 2.2);
}

function drawCoelacanthSprite(ctx, p, wag) {
  ctx.fillStyle = p.fin;
  // Signature 3-lobed tail + fleshy lobed fins
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-38, -11 + wag);
  ctx.lineTo(-42, wag * 0.3);
  ctx.lineTo(-38, 11 + wag);
  ctx.closePath();
  ctx.fill();

  for (const [fx, fy] of [[-6, -11], [-10, 10], [4, 9]]) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, 6, 3.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = p.body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 25, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.accent;
  for (const [sx, sy] of [[-11, -3], [-4, 2], [4, -4], [9, 2], [-1, -6]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  drawEye(ctx, 17, -2.5, 2.1);
}
