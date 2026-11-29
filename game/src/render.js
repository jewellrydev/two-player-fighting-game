/* render.js — everything drawn on the canvas: the night rooftop stage,
   the two vector fighters in every pose, the HUD, the particles, the
   banners and the title / match-end screens. All art is drawn with
   canvas paths; there are no image files. */

function drawStage(ctx, time, hideBanner) {
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#0d0d24');
  sky.addColorStop(0.55, '#241a3e');
  sky.addColorStop(0.78, '#4a2b52');
  sky.addColorStop(1, '#1a1226');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);

  // Moon with a soft halo.
  ctx.save();
  const halo = ctx.createRadialGradient(1060, 110, 10, 1060, 110, 130);
  halo.addColorStop(0, 'rgba(255, 240, 200, 0.55)');
  halo.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(920, -30, 280, 280);
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(1060, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d5a0';
  ctx.beginPath();
  ctx.arc(1044, 98, 9, 0, Math.PI * 2);
  ctx.arc(1072, 124, 7, 0, Math.PI * 2);
  ctx.arc(1078, 94, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const stars = [[80,60],[210,40],[330,90],[470,50],[620,80],[760,36],[900,70],[1180,50],[150,150],[560,130],[1010,180],[420,180],[700,150],[120,260],[1150,240]];
  for (let i = 0; i < stars.length; i++) {
    ctx.fillRect(stars[i][0], stars[i][1], 2, 2);
  }

  // Distant skyline, two layers so the stage never fights the sprites.
  drawSkylineLayer(ctx, '#1c1433', 0.5, 470);
  drawSkylineLayer(ctx, '#140f26', 0.72, 500);

  // Rooftop floor.
  ctx.fillStyle = '#2a2338';
  ctx.fillRect(0, 640, 1280, 80);
  ctx.fillStyle = '#372f4d';
  ctx.fillRect(0, 640, 1280, 6);
  ctx.fillStyle = '#241d33';
  for (let x = 0; x < 1280; x += 96) {
    ctx.fillRect(x, 646, 2, 74);
  }

  // Paper lanterns hanging over the rooftop, clear of the HUD bars.
  drawLantern(ctx, 150, 150, 0.05 * Math.sin(time * 1.3), '#ff5a3c');
  drawLantern(ctx, 1130, 150, -0.05 * Math.sin(time * 1.1 + 2), '#ff5a3c');
  drawLantern(ctx, 640, 66, 0.04 * Math.sin(time * 0.9 + 1), '#ffb347');

  // Dojo banner between the lanterns (hidden on the title screen,
  // where the game title itself takes the centre).
  if (!hideBanner) {
    ctx.save();
    ctx.translate(640, 210);
    ctx.rotate(0.01 * Math.sin(time * 0.8));
    ctx.fillStyle = '#7a1f1f';
    ctx.fillRect(-46, -58, 92, 116);
    ctx.fillStyle = '#e8d8b0';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('拳', 0, -6);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('EMBER FIST', 0, 38);
    ctx.restore();
  }
}

function drawSkylineLayer(ctx, color, seed, baseY) {
  ctx.fillStyle = color;
  let x = -20;
  let i = 0;
  while (x < 1300) {
    const w = 60 + ((seed * 97 + i * 53) % 70);
    const h = 90 + ((seed * 131 + i * 37) % 130);
    ctx.fillRect(x, baseY - h, w, h + 240);
    // A few lit windows.
    ctx.fillStyle = 'rgba(255, 214, 130, 0.5)';
    for (let wy = baseY - h + 14; wy < baseY - 12; wy += 26) {
      for (let wx = x + 10; wx < x + w - 12; wx += 22) {
        if (((wx * 7 + wy * 13 + i) % 5) === 0) ctx.fillRect(wx, wy, 7, 9);
      }
    }
    ctx.fillStyle = color;
    x += w + 14;
    i += 1;
  }
}

function drawLantern(ctx, x, y, sway, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, -6);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 16, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 180, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 13, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 30, 10, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, 6); ctx.lineTo(22, 6);
  ctx.moveTo(-24, 16); ctx.lineTo(24, 16);
  ctx.moveTo(-22, 26); ctx.lineTo(22, 26);
  ctx.stroke();
  ctx.restore();
}

/* Draws one fighter in its current pose. x/y is the feet position. */
function drawFighter(ctx, fighter, time) {
  const def = fighter.def;
  const w = def.width;
  const h = def.height;
  const slim = def.id === 'kira';
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing, 1);

  // Shadow on the rooftop.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.62, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = fighter.state === 'idle' ? Math.sin(fighter.idlePhase) * 2 : 0;
  const lean = fighter.state === 'hitstun' ? -0.22 : (fighter.state === 'block' ? 0.08 : 0);
  ctx.translate(0, bob);
  ctx.rotate(lean);

  if (fighter.state === 'ko') {
    drawFighterDown(ctx, def);
    ctx.restore();
    return;
  }

  const legSwing = fighter.state === 'walk' ? Math.sin(fighter.walkCycle) * 14 : 0;
  const crouch = fighter.state === 'block' || fighter.state === 'crouch' ? 14 : 0;
  const hipY = -h * 0.52 + crouch;
  const shoulderY = -h * 0.82 + crouch;

  // Legs.
  ctx.strokeStyle = def.dark;
  ctx.lineWidth = slim ? 11 : 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.14, hipY + 8);
  ctx.lineTo(-w * 0.2 + legSwing, -4);
  ctx.moveTo(w * 0.14, hipY + 8);
  ctx.lineTo(w * 0.2 - legSwing, -4);
  ctx.stroke();

  // Torso: slim gi for Kira, broad stone vest for Grom.
  ctx.fillStyle = def.color;
  ctx.beginPath();
  if (slim) {
    ctx.moveTo(-w * 0.30, shoulderY + 6);
    ctx.lineTo(w * 0.30, shoulderY + 6);
    ctx.lineTo(w * 0.24, hipY + 10);
    ctx.lineTo(-w * 0.24, hipY + 10);
  } else {
    ctx.moveTo(-w * 0.44, shoulderY + 4);
    ctx.lineTo(w * 0.44, shoulderY + 4);
    ctx.lineTo(w * 0.40, hipY + 12);
    ctx.lineTo(-w * 0.40, hipY + 12);
  }
  ctx.closePath();
  ctx.fill();

  // Belt / sash.
  ctx.fillStyle = def.accent;
  ctx.fillRect(-w * 0.30, hipY - 2, w * 0.60, 9);
  if (slim) {
    // Flame sash tails.
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.moveTo(-w * 0.22, hipY + 6);
    ctx.lineTo(-w * 0.34, hipY + 34);
    ctx.lineTo(-w * 0.12, hipY + 30);
    ctx.closePath();
    ctx.fill();
  }

  // Arms depend on the pose.
  drawFighterArms(ctx, fighter, shoulderY, w, slim);

  // Head.
  const headY = shoulderY - h * 0.10;
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(2, headY, slim ? 17 : 19, 0, Math.PI * 2);
  ctx.fill();
  if (slim) {
    // Topknot and red headband with tails.
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(2, headY - 14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d21f2b';
    ctx.fillRect(-16, headY - 12, 38, 7);
    ctx.beginPath();
    ctx.moveTo(-14, headY - 6);
    ctx.lineTo(-34, headY + 12);
    ctx.lineTo(-26, headY + 16);
    ctx.lineTo(-12, headY - 2);
    ctx.closePath();
    ctx.fill();
  } else {
    // Badger stripe: white stripe over the head, grey ears.
    ctx.fillStyle = '#5c5348';
    ctx.beginPath();
    ctx.arc(-10, headY - 16, 7, 0, Math.PI * 2);
    ctx.arc(14, headY - 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.fillRect(-4, headY - 19, 8, 30);
    // Heavy brow.
    ctx.fillStyle = '#3a332b';
    ctx.fillRect(-12, headY - 6, 28, 5);
  }
  // Eyes, always looking toward the foe.
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.arc(9, headY - 2, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFighterArms(ctx, fighter, shoulderY, w, slim) {
  const def = fighter.def;
  ctx.strokeStyle = def.skin;
  ctx.lineWidth = slim ? 9 : 13;
  ctx.lineCap = 'round';
  const frontX = w * 0.30;
  const backX = -w * 0.30;

  if (fighter.state === 'jab') {
    // Front arm punched straight out, back arm tucked.
    ctx.beginPath();
    ctx.moveTo(frontX, shoulderY + 8);
    ctx.lineTo(w * 0.30 + 52, shoulderY + 2);
    ctx.moveTo(backX, shoulderY + 8);
    ctx.lineTo(-w * 0.10, shoulderY + 26);
    ctx.stroke();
    // Fist glow.
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(w * 0.30 + 56, shoulderY + 2, 9, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (fighter.state === 'kick') {
    // Front leg extended in a roundhouse, arms out for balance.
    ctx.strokeStyle = def.dark;
    ctx.lineWidth = slim ? 12 : 18;
    ctx.beginPath();
    ctx.moveTo(w * 0.10, -def.height * 0.52 + 14);
    ctx.lineTo(w * 0.30 + 92, -def.height * 0.52 - 6);
    ctx.stroke();
    ctx.strokeStyle = def.skin;
    ctx.lineWidth = slim ? 9 : 13;
    ctx.beginPath();
    ctx.moveTo(frontX, shoulderY + 8);
    ctx.lineTo(w * 0.30 + 34, shoulderY - 26);
    ctx.moveTo(backX, shoulderY + 8);
    ctx.lineTo(-w * 0.30 - 30, shoulderY - 18);
    ctx.stroke();
    return;
  }
  if (fighter.state === 'special') {
    // Both palms forward, charging the bolt.
    ctx.beginPath();
    ctx.moveTo(frontX, shoulderY + 8);
    ctx.lineTo(w * 0.30 + 30, shoulderY - 4);
    ctx.moveTo(backX, shoulderY + 8);
    ctx.lineTo(w * 0.30 + 26, shoulderY + 22);
    ctx.stroke();
    ctx.fillStyle = def.specialColor;
    ctx.beginPath();
    ctx.arc(w * 0.30 + 40, shoulderY + 8, 12 + 3 * Math.sin(Date.now() / 90), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (fighter.state === 'block') {
    // Forearms crossed in front of the face: the guard reads clearly.
    ctx.beginPath();
    ctx.moveTo(frontX, shoulderY + 8);
    ctx.lineTo(w * 0.30 + 6, shoulderY - 26);
    ctx.moveTo(backX, shoulderY + 8);
    ctx.lineTo(w * 0.30 - 2, shoulderY - 30);
    ctx.stroke();
    return;
  }
  if (fighter.state === 'win') {
    // Victory: one fist raised high.
    ctx.beginPath();
    ctx.moveTo(frontX, shoulderY + 8);
    ctx.lineTo(w * 0.30 + 12, shoulderY - 58);
    ctx.moveTo(backX, shoulderY + 8);
    ctx.lineTo(-w * 0.10, shoulderY + 26);
    ctx.stroke();
    return;
  }
  // Idle / walk / jump / hitstun guard: fists up, ready.
  const guardBob = fighter.state === 'idle' ? Math.sin(fighter.idlePhase) * 3 : 0;
  ctx.beginPath();
  ctx.moveTo(frontX, shoulderY + 8);
  ctx.lineTo(w * 0.30 + 14, shoulderY - 8 + guardBob);
  ctx.moveTo(backX, shoulderY + 8);
  ctx.lineTo(-w * 0.05, shoulderY + 4 + guardBob);
  ctx.stroke();
}

function drawFighterDown(ctx, def) {
  // The loser lies flat on the rooftop.
  ctx.save();
  ctx.translate(0, -def.height * 0.16);
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, def.width * 0.95, def.height * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(def.width * 0.95, -4, 17, 0, Math.PI * 2);
  ctx.fill();
  // Dizzy stars.
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('* * *', def.width * 0.95, -30);
  ctx.restore();
}

/* The HUD: health bars, names, timer, round pips and meter bars. */
function drawHUD(ctx, match) {
  const p1 = match.fighters[0];
  const p2 = match.fighters[1];
  ctx.save();
  ctx.textBaseline = 'middle';

  drawHealthBar(ctx, 40, 26, 480, 30, p1, true);
  drawHealthBar(ctx, 1280 - 40 - 480, 26, 480, 30, p2, false);

  // Round timer in the middle.
  ctx.fillStyle = '#14102a';
  ctx.beginPath();
  ctx.arc(640, 44, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(match.timer)), 640, 46);

  // Round-win pips under each health bar.
  drawRoundPips(ctx, 40, 66, p1.roundsWon, p1.def.color);
  drawRoundPips(ctx, 1280 - 40, 66, p2.roundsWon, p2.def.color, true);

  // Meter bars for specials.
  drawMeterBar(ctx, 40, 84, 220, 10, p1);
  drawMeterBar(ctx, 1280 - 40 - 220, 84, 220, 10, p2);

  // Cooldown / ready text.
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = p1.meter >= 35 ? '#ffd23f' : '#9a94a8';
  ctx.fillText(p1.meter >= 35 ? 'SPECIAL READY [H]' : 'METER ' + Math.floor(p1.meter) + '/35', 40, 108);
  ctx.textAlign = 'right';
  ctx.fillStyle = p2.meter >= 35 ? '#7fe0d4' : '#9a94a8';
  ctx.fillText(p2.meter >= 35 ? 'SPECIAL READY [/]' : 'METER ' + Math.floor(p2.meter) + '/35', 1240, 108);

  ctx.restore();
}

function drawHealthBar(ctx, x, y, w, h, fighter, leftAligned) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a0d12';
  ctx.fillRect(x, y, w, h);
  const frac = Math.max(0, fighter.hp / 100);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (leftAligned) {
    grad.addColorStop(0, '#ffd23f');
    grad.addColorStop(1, '#ff5a2f');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w * frac, h);
  } else {
    grad.addColorStop(0, '#2fd4c4');
    grad.addColorStop(1, '#1f7a72');
    ctx.fillStyle = grad;
    ctx.fillRect(x + w * (1 - frac), y, w * frac, h);
  }
  // Segment ticks.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  for (let i = 1; i < 10; i++) ctx.fillRect(x + w * i / 10, y, 2, h);
  // Name above the bar.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = leftAligned ? 'left' : 'right';
  ctx.fillText(fighter.def.name + ' — ' + fighter.def.title, leftAligned ? x : x + w, y - 14);
  // HP number.
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.textAlign = leftAligned ? 'right' : 'left';
  ctx.fillText(String(Math.ceil(fighter.hp)), leftAligned ? x + w : x, y + h + 16);
}

function drawRoundPips(ctx, x, y, won, color, rightAligned) {
  for (let i = 0; i < ROUNDS_TO_WIN; i++) {
    const px = rightAligned ? x - i * 26 - 14 : x + i * 26;
    ctx.beginPath();
    ctx.arc(px, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawMeterBar(ctx, x, y, w, h, fighter) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#1c1a2e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fighter.def.specialColor;
  ctx.fillRect(x, y, w * Math.min(1, fighter.meter / 100), h);
}

/* Projectiles, particles and floating damage numbers. */
function drawProjectiles(ctx, match) {
  for (let i = 0; i < match.projectiles.length; i++) {
    const p = match.projectiles[i];
    ctx.save();
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius * 2.2);
    glow.addColorStop(0, 'rgba(255,255,255,0.9)');
    glow.addColorStop(0.35, p.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawParticles(ctx, match) {
  for (let i = 0; i < match.particles.length; i++) {
    const p = match.particles[i];
    const alpha = 1 - p.age / p.life;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * alpha + 1, 0, Math.PI * 2);
    ctx.fill();
    // Spark cross.
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x - p.size * 2, p.y);
    ctx.lineTo(p.x + p.size * 2, p.y);
    ctx.moveTo(p.x, p.y - p.size * 2);
    ctx.lineTo(p.x, p.y + p.size * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < match.floaters.length; i++) {
    const f = match.floaters[i];
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

/* Big centre banners: ROUND 1, FIGHT!, K.O., DRAW. */
function drawBanner(ctx, match) {
  if (!match.bannerText) return;
  const show = match.phase === 'intro' || match.phase === 'ko' || match.phase === 'roundEnd' ||
    (match.phase === 'fight' && match.phaseFrame < 45 && match.bannerText === 'FIGHT!');
  if (!show) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const scale = match.phase === 'ko' ? 1.25 : 1;
  ctx.translate(640, 300);
  ctx.scale(scale, scale);
  ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.strokeText(match.bannerText, 0, 0);
  const grad = ctx.createLinearGradient(0, -50, 0, 50);
  if (match.phase === 'ko') {
    grad.addColorStop(0, '#ffe066');
    grad.addColorStop(1, '#ff4d2e');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, '#ffb347');
  }
  ctx.fillStyle = grad;
  ctx.fillText(match.bannerText, 0, 0);
  if (match.bannerSub) {
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.strokeText(match.bannerSub, 0, 74);
    ctx.fillText(match.bannerSub, 0, 74);
  }
  ctx.restore();
}

/* Title screen. */
function drawMenu(ctx, time) {
  drawStage(ctx, time, true);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Title with ember glow.
  ctx.shadowColor = '#ff6a2f';
  ctx.shadowBlur = 34;
  ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
  const grad = ctx.createLinearGradient(0, 150, 0, 260);
  grad.addColorStop(0, '#ffe066');
  grad.addColorStop(0.5, '#ff8a2f');
  grad.addColorStop(1, '#e83a1f');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER FIST', 640, 200);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#cfe8e2';
  ctx.fillText('— ROOFTOP RUMBLE —', 640, 258);

  // The two fighters facing off on the title screen.
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffb347';
  ctx.fillText('KIRA  ·  the Ember Monk', 300, 330);
  ctx.fillStyle = '#7fe0d4';
  ctx.fillText('GROM  ·  the Stone Badger', 980, 330);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#d8d2c4';
  ctx.fillText('Best of 3 rounds · 60 seconds · first to 2 round wins', 640, 300);

  // Controls card.
  ctx.fillStyle = 'rgba(10, 8, 24, 0.72)';
  ctx.fillRect(290, 380, 700, 150);
  ctx.strokeStyle = '#5a4a7a';
  ctx.lineWidth = 2;
  ctx.strokeRect(290, 380, 700, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
  ctx.fillText('HOW TO FIGHT', 640, 406);
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e8e4d8';
  ctx.fillText('P1 Kira:  A / D move · W jump · S block · F jab · G heavy kick · H special', 640, 440);
  ctx.fillText('P2 Grom:  ← / → move · ↑ jump · ↓ block · , jab · . heavy kick · / special', 640, 470);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText('Jab is fast, the kick reaches far, the special costs meter — block to survive it.', 640, 502);

  // Blinking start prompt.
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 590);
  }
  ctx.restore();
}

/* Match-end screen. */
function drawMatchEnd(ctx, match, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 20, 0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const winner = match.matchWinner;
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  const grad = ctx.createLinearGradient(0, 200, 0, 300);
  grad.addColorStop(0, '#ffe066');
  grad.addColorStop(1, winner.def.color);
  ctx.fillStyle = grad;
  ctx.fillText(winner.def.name + ' WINS!', 640, 250);
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(winner.def.name + ' ' + winner.def.title + ' takes the rooftop, ' +
    winner.roundsWon + ' rounds to ' +
    (match.fighters[0] === winner ? match.fighters[1].roundsWon : match.fighters[0].roundsWon) + '.', 640, 330);
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#d8d2c4';
  ctx.fillText('Kira ' + match.fighters[0].roundsWon + '  —  ' + match.fighters[1].roundsWon + ' Grom', 640, 380);
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('PRESS ENTER OR R TO REMATCH', 640, 470);
  }
  ctx.restore();
}

/* One full frame: stage, fighters, effects, HUD, banners. */
function renderFrame(ctx, match, screen, time) {
  ctx.clearRect(0, 0, 1280, 720);
  if (screen === 'menu') {
    drawMenu(ctx, time);
    return;
  }
  drawStage(ctx, time);

  // Screen shake on heavy hits.
  if (match.shakeFrames > 0) {
    const dx = (Math.random() - 0.5) * match.shakePower;
    const dy = (Math.random() - 0.5) * match.shakePower;
    ctx.save();
    ctx.translate(dx, dy);
    drawFightersAndEffects(ctx, match);
    ctx.restore();
  } else {
    drawFightersAndEffects(ctx, match);
  }

  drawHUD(ctx, match);
  drawBanner(ctx, match);
  if (screen === 'matchEnd' || match.phase === 'matchEnd') {
    drawMatchEnd(ctx, match, time);
  }
}

function drawFightersAndEffects(ctx, match) {
  // The further fighter draws first so the nearer one overlaps.
  const order = match.fighters.slice().sort(function (a, b) { return a.y - b.y; });
  for (let i = 0; i < order.length; i++) drawFighter(ctx, order[i], 0);
  drawProjectiles(ctx, match);
  drawParticles(ctx, match);
}
