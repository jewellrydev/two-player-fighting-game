/* fighters.js — the two original fighters and their state machine.
   Kira the Ember Monk: slim, orange/red, fast feet, quick jab.
   Grom the Stone Badger: bulky, teal/grey, slow walk, heavier hits.
   A fighter is a plain object; every frame the state machine in
   updateFighterState advances timers and applies gravity and walking. */

const STAGE = {
  width: 1280,
  height: 720,
  floorY: 640,          // the rooftop surface, where feet stand
  leftWall: 60,
  rightWall: 1220
};

const FIGHTER_DEFS = {
  kira: {
    id: 'kira',
    name: 'KIRA',
    title: 'the Ember Monk',
    color: '#ff7a2f',       // ember orange
    dark: '#c33d12',
    accent: '#ffd23f',     // flame yellow
    skin: '#f2c184',
    width: 62,              // slim silhouette
    height: 168,
    walkSpeed: 300,
    jumpSpeed: 820,
    jabDamage: 4,
    kickDamage: 9,
    specialName: 'Ember Bolt',
    specialColor: '#ff9a3d'
  },
  grom: {
    id: 'grom',
    name: 'GROM',
    title: 'the Stone Badger',
    color: '#2fa8a0',       // stone teal
    dark: '#1d5f5a',
    accent: '#c9d1c5',     // badger grey-white
    skin: '#8a7a68',
    width: 92,              // bulky silhouette
    height: 178,
    walkSpeed: 235,
    jumpSpeed: 760,
    jabDamage: 5,
    kickDamage: 10,
    specialName: 'Stone Slam',
    specialColor: '#7fe0d4'
  }
};

/* Creates a fresh fighter at a starting x, facing a direction (+1 right, -1 left). */
function createFighter(defKey, startX, facing) {
  const def = FIGHTER_DEFS[defKey];
  return {
    def: def,
    x: startX,
    y: STAGE.floorY,        // y is the feet position
    vx: 0,
    vy: 0,
    facing: facing,
    hp: 100,
    meter: 0,
    roundsWon: 0,
    state: 'idle',          // idle | walk | jump | crouch | block | jab | kick | special | hitstun | ko | win
    stateFrame: 0,          // frames spent in the current state
    attackHasHit: false,
    specialCooldown: 0,
    blocking: false,
    onGround: true,
    walkCycle: 0,           // animation phase for the walk cycle
    idlePhase: Math.random() * 6.28
  };
}

/* Resets a fighter for a new round, keeping roundsWon. */
function resetFighterForRound(fighter, startX, facing) {
  fighter.x = startX;
  fighter.y = STAGE.floorY;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.facing = facing;
  fighter.hp = 100;
  fighter.meter = 0;
  fighter.state = 'idle';
  fighter.stateFrame = 0;
  fighter.attackHasHit = false;
  fighter.specialCooldown = 0;
  fighter.blocking = false;
  fighter.onGround = true;
}

/* Starts an attack if the fighter is free to act; returns true if it began. */
function tryStartAttack(fighter, moveKey) {
  if (fighter.state === 'ko' || fighter.state === 'win') return false;
  if (fighter.state === 'jab' || fighter.state === 'kick' || fighter.state === 'special') return false;
  if (fighter.state === 'hitstun') return false;
  if (moveKey === 'special') {
    if (fighter.meter < MOVE_DEFS.special.meterCost) return false;
    if (fighter.specialCooldown > 0) return false;
    fighter.meter -= MOVE_DEFS.special.meterCost;
    fighter.specialCooldown = MOVE_DEFS.special.cooldownFrames;
  }
  fighter.state = moveKey;
  fighter.stateFrame = 0;
  fighter.attackHasHit = false;
  fighter.vx = 0;
  return true;
}

/* Puts a fighter into hitstun; blocking turns the hit into chip damage. */
function applyHitToFighter(fighter, damage, knockback, fromX, blocked, chip) {
  if (fighter.state === 'ko') return;
  const actual = blocked ? (chip || 1) : damage;
  fighter.hp = Math.max(0, fighter.hp - actual);
  fighter.state = 'hitstun';
  fighter.stateFrame = 0;
  fighter.vx = blocked ? knockback * 0.3 : knockback;
  if (fighter.x < fromX) fighter.vx = -fighter.vx;
  if (fighter.hp <= 0) {
    fighter.state = 'ko';
    fighter.stateFrame = 0;
  }
}

/* Advances one fighter's state machine by dt seconds (60fps steps). */
function updateFighterState(fighter, dt, input, opponent) {
  fighter.stateFrame += 1;
  if (fighter.specialCooldown > 0) fighter.specialCooldown -= 1;

  // Gravity and landing.
  if (!fighter.onGround) {
    fighter.vy += 2400 * dt;
    fighter.y += fighter.vy * dt;
    if (fighter.y >= STAGE.floorY) {
      fighter.y = STAGE.floorY;
      fighter.vy = 0;
      fighter.onGround = true;
      if (fighter.state === 'jump') fighter.state = 'idle';
    }
  }

  // Face the opponent while standing.
  if (fighter.state !== 'ko' && fighter.state !== 'win') {
    fighter.facing = opponent.x >= fighter.x ? 1 : -1;
  }

  // Attack states run their timers and end on their own.
  if (fighter.state === 'jab' || fighter.state === 'kick' || fighter.state === 'special') {
    const total = moveTotalFrames(fighter.state);
    if (fighter.stateFrame >= total) {
      fighter.state = fighter.onGround ? 'idle' : 'jump';
      fighter.stateFrame = 0;
    }
    return;
  }

  // Hitstun ends after the stored stun length.
  if (fighter.state === 'hitstun') {
    if (fighter.stateFrame >= fighter.stunFrames) {
      fighter.state = 'idle';
      fighter.stateFrame = 0;
    }
    return;
  }
  if (fighter.state === 'ko' || fighter.state === 'win') return;

  // Free states: read the held input.
  fighter.blocking = false;
  fighter.vx = 0;
  if (input.block && fighter.onGround) {
    fighter.state = 'block';
    fighter.blocking = true;
    return;
  }
  if (input.jump && fighter.onGround) {
    fighter.vy = -fighter.def.jumpSpeed;
    fighter.onGround = false;
    fighter.state = 'jump';
    fighter.stateFrame = 0;
    return;
  }
  if (input.left || input.right) {
    const dir = input.left ? -1 : 1;
    fighter.vx = dir * fighter.def.walkSpeed;
    fighter.x += fighter.vx * dt;
    fighter.state = 'walk';
    fighter.walkCycle += dt * 11;
  } else {
    fighter.state = 'idle';
    fighter.idlePhase += dt * 2.2;
  }

  // Keep inside the rooftop.
  const half = fighter.def.width / 2;
  if (fighter.x < STAGE.leftWall + half) fighter.x = STAGE.leftWall + half;
  if (fighter.x > STAGE.rightWall - half) fighter.x = STAGE.rightWall - half;
}

/* Horizontal push-apart so the two bodies never overlap. */
function separateFighters(a, b) {
  const minGap = (a.def.width + b.def.width) / 2 + 6;
  const overlap = minGap - Math.abs(a.x - b.x);
  if (overlap > 0 && a.y < STAGE.floorY + 40 && b.y < STAGE.floorY + 40) {
    const push = overlap / 2;
    if (a.x < b.x) { a.x -= push; b.x += push; }
    else { a.x += push; b.x -= push; }
  }
}
