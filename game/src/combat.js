/* combat.js — hit resolution, rounds, the timer, KO and particles.
   The match object owns both fighters, the round clock, the hit-stop
   freeze, the screen shake and the spark particles. Hit resolution runs
   when an attack reaches its active frames: the attacker's hitbox is
   measured against the defender's body, blocking turns a hit into chip
   damage, and a landed hit freezes the game for a few frames. */

const ROUND_TIME_SECONDS = 60;
const ROUNDS_TO_WIN = 2;

function createMatch() {
  return {
    fighters: [
      createFighter('kira', 430, 1),
      createFighter('grom', 850, -1)
    ],
    projectiles: [],
    particles: [],
    round: 1,
    timer: ROUND_TIME_SECONDS,
    phase: 'intro',        // intro | fight | roundEnd | ko | matchEnd
    phaseFrame: 0,
    bannerText: '',
    bannerSub: '',
    hitstopFrames: 0,
    shakeFrames: 0,
    shakePower: 0,
    slowmoFrames: 0,
    koWinner: null,
    matchWinner: null,
    floaters: []           // floating damage numbers
  };
}

function startRound(match) {
  resetFighterForRound(match.fighters[0], 430, 1);
  resetFighterForRound(match.fighters[1], 850, -1);
  match.projectiles = [];
  match.particles = [];
  match.floaters = [];
  match.timer = ROUND_TIME_SECONDS;
  match.phase = 'intro';
  match.phaseFrame = 0;
  match.bannerText = 'ROUND ' + match.round;
  match.bannerSub = 'Kira vs Grom — first to ' + ROUNDS_TO_WIN + ' rounds';
  match.hitstopFrames = 0;
  match.shakeFrames = 0;
  match.koWinner = null;
}

function startMatch(match) {
  match.fighters[0].roundsWon = 0;
  match.fighters[1].roundsWon = 0;
  match.round = 1;
  match.matchWinner = null;
  startRound(match);
}

/* Spawns a burst of hit sparks at a point, coloured by the attacker. */
function spawnHitSparks(match, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 120 + Math.random() * 320;
    match.particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.28 + Math.random() * 0.22,
      age: 0,
      size: 3 + Math.random() * 5,
      color: color
    });
  }
}

function spawnBlockSparks(match, x, y) {
  for (let i = 0; i < 8; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
    const speed = 90 + Math.random() * 160;
    match.particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.22 + Math.random() * 0.14,
      age: 0,
      size: 2 + Math.random() * 3,
      color: '#bfe9ff'
    });
  }
}

function spawnProjectile(match, attacker) {
  const def = attacker.def;
  const dir = attacker.facing;
  match.projectiles.push({
    x: attacker.x + dir * (attacker.def.width / 2 + 18),
    y: attacker.y - attacker.def.height * 0.62,
    vx: dir * PROJECTILE.speed,
    life: PROJECTILE.lifeSeconds,
    radius: PROJECTILE.radius,
    color: def.specialColor,
    owner: attacker
  });
  sfxSpecial();
}

/* Resolves one strike attack against the defender. Returns true on a hit. */
function resolveStrike(match, attacker, defender, moveKey) {
  const def = getMoveDef(moveKey);
  const attackerDef = attacker.def;
  const damage = moveKey === 'jab' ? attackerDef.jabDamage : attackerDef.kickDamage;
  const reach = def.range + attackerDef.width / 2;
  const gap = Math.abs(defender.x - attacker.x);
  const verticalGap = Math.abs((defender.y - defender.def.height / 2) - (attacker.y - attacker.def.height / 2));
  if (gap > reach + defender.def.width / 2) return false;
  if (verticalGap > 120) return false;
  // The defender must be on the side the attacker faces.
  if ((defender.x - attacker.x) * attacker.facing <= 0) return false;

  const blocked = defender.blocking && defender.onGround;
  defender.stunFrames = blocked ? def.blockstun : def.hitstun;
  applyHitToFighter(defender, damage, def.knockback, attacker.x, blocked, def.chip);
  attacker.meter = Math.min(100, attacker.meter + def.meterGain);
  const hitX = defender.x - defender.facing * defender.def.width / 2;
  const hitY = defender.y - defender.def.height * 0.55;
  if (blocked) {
    spawnBlockSparks(match, hitX, hitY);
    sfxBlock();
  } else {
    spawnHitSparks(match, hitX, hitY, attackerDef.accent, moveKey === 'kick' ? 22 : 14);
    match.floaters.push({ x: hitX, y: hitY - 18, text: '-' + damage, age: 0, life: 0.8, color: '#ffd23f' });
    sfxHit();
  }
  match.hitstopFrames = def.hitstop;
  if (moveKey === 'kick') {
    match.shakeFrames = 8;
    match.shakePower = 7;
  }
  return true;
}

/* Checks every projectile against the fighter who did not fire it. */
function updateProjectiles(match, dt) {
  for (let i = match.projectiles.length - 1; i >= 0; i--) {
    const p = match.projectiles[i];
    p.x += p.vx * dt;
    p.life -= dt;
    if (p.life <= 0 || p.x < 20 || p.x > STAGE.width - 20) {
      match.projectiles.splice(i, 1);
      continue;
    }
    const defender = match.fighters[0] === p.owner ? match.fighters[1] : match.fighters[0];
    if (defender.state === 'ko') continue;
    const dx = Math.abs(defender.x - p.x);
    const dy = Math.abs((defender.y - defender.def.height / 2) - p.y);
    if (dx < defender.def.width / 2 + p.radius && dy < defender.def.height / 2 + p.radius) {
      const def = getMoveDef('special');
      const blocked = defender.blocking && defender.onGround;
      defender.stunFrames = blocked ? def.blockstun : def.hitstun;
      applyHitToFighter(defender, def.damage, def.knockback, p.owner.x, blocked, def.chip);
      if (blocked) {
        spawnBlockSparks(match, p.x, p.y);
        sfxBlock();
      } else {
        spawnHitSparks(match, p.x, p.y, p.color, 26);
        match.floaters.push({ x: p.x, y: p.y - 20, text: '-' + def.damage, age: 0, life: 0.8, color: '#ffd23f' });
        sfxHit();
      }
      match.hitstopFrames = def.hitstop;
      match.shakeFrames = 10;
      match.shakePower = 9;
      match.projectiles.splice(i, 1);
    }
  }
}

function updateParticles(match, dt) {
  for (let i = match.particles.length - 1; i >= 0; i--) {
    const p = match.particles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    if (p.age >= p.life) match.particles.splice(i, 1);
  }
  for (let i = match.floaters.length - 1; i >= 0; i--) {
    const f = match.floaters[i];
    f.age += dt;
    f.y -= 42 * dt;
    if (f.age >= f.life) match.floaters.splice(i, 1);
  }
}

/* Awards the round to the winner, or starts the next round / ends the match. */
function awardRound(match, winner) {
  winner.roundsWon += 1;
  match.koWinner = winner;
  match.phase = 'ko';
  match.phaseFrame = 0;
  match.bannerText = 'K.O.';
  match.bannerSub = winner.def.name + ' takes Round ' + match.round;
  match.slowmoFrames = 90;
  sfxKO();
  match.shakeFrames = 18;
  match.shakePower = 10;
  const loser = match.fighters[0] === winner ? match.fighters[1] : match.fighters[0];
  loser.state = 'ko';
  loser.stateFrame = 0;
  winner.state = 'win';
  winner.stateFrame = 0;
}

function advanceAfterKO(match) {
  if (match.koWinner && match.koWinner.roundsWon >= ROUNDS_TO_WIN) {
    match.matchWinner = match.koWinner;
    match.phase = 'matchEnd';
    match.phaseFrame = 0;
    match.bannerText = match.koWinner.def.name + ' WINS!';
    match.bannerSub = 'Press Enter or R to rematch';
  } else {
    match.round += 1;
    startRound(match);
  }
}

/* One fixed 60fps simulation step while the fight is live. */
function stepFight(match, dt) {
  const p1 = match.fighters[0];
  const p2 = match.fighters[1];

  if (match.phase === 'intro') {
    match.phaseFrame += 1;
    if (match.phaseFrame === 1) sfxRoundStart();
    if (match.phaseFrame >= 95) {
      match.phase = 'fight';
      match.phaseFrame = 0;
      match.bannerText = 'FIGHT!';
      match.bannerSub = '';
    }
    return;
  }

  if (match.phase === 'fight') {
    // Round timer.
    match.timer -= dt;
    if (match.timer <= 0) {
      match.timer = 0;
      if (p1.hp === p2.hp) {
        // A drawn round is replayed.
        match.bannerText = 'DRAW';
        match.bannerSub = 'Round replayed';
        match.phase = 'roundEnd';
        match.phaseFrame = 0;
        return;
      }
      awardRound(match, p1.hp > p2.hp ? p1 : p2);
      return;
    }

    // Hit-stop freezes the whole simulation for a few frames.
    if (match.hitstopFrames > 0) {
      match.hitstopFrames -= 1;
      return;
    }

    // Attacks: edge-triggered presses start a move; active frames resolve hits.
    const attack1 = readAttackInput('p1');
    const attack2 = readAttackInput('p2');
    if (attack1) {
      if (tryStartAttack(p1, attack1) && attack1 === 'special') spawnProjectile(match, p1);
      if (attack1 === 'jab') sfxJab();
      if (attack1 === 'kick') sfxKick();
    }
    if (attack2) {
      if (tryStartAttack(p2, attack2) && attack2 === 'special') spawnProjectile(match, p2);
      if (attack2 === 'jab') sfxJab();
      if (attack2 === 'kick') sfxKick();
    }

    // Strike resolution during the active window of each attack.
    [ [p1, p2, attack1], [p2, p1, attack2] ].forEach(function (pair) {
      const attacker = pair[0];
      const defender = pair[1];
      const moveKey = attacker.state;
      if (moveKey !== 'jab' && moveKey !== 'kick') return;
      const def = getMoveDef(moveKey);
      const inActive = attacker.stateFrame > def.startup && attacker.stateFrame <= def.startup + def.active;
      if (inActive && !attacker.attackHasHit) {
        if (resolveStrike(match, attacker, defender, moveKey)) attacker.attackHasHit = true;
      }
    });

    updateFighterState(p1, dt, readMovementInput('p1'), p2);
    updateFighterState(p2, dt, readMovementInput('p2'), p1);
    separateFighters(p1, p2);
    updateProjectiles(match, dt);

    // A KO ends the round at once.
    if (p1.hp <= 0) { awardRound(match, p2); return; }
    if (p2.hp <= 0) { awardRound(match, p1); return; }
  }

  if (match.phase === 'ko') {
    match.phaseFrame += 1;
    if (match.slowmoFrames > 0) match.slowmoFrames -= 1;
    updateParticles(match, dt * 0.4);
    if (match.phaseFrame >= 170) advanceAfterKO(match);
    return;
  }

  if (match.phase === 'roundEnd') {
    match.phaseFrame += 1;
    if (match.phaseFrame >= 130) startRound(match);
    return;
  }

  updateParticles(match, dt);
  if (match.shakeFrames > 0) match.shakeFrames -= 1;
}
