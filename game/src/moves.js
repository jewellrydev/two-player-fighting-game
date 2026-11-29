/* moves.js — the move list for Ember Fist.
   Every attack has distinct reach, damage, startup, active frames and
   recovery, so each move is a real choice: jab is fast and short, the
   heavy kick reaches far but leaves you open, and the special costs
   meter and fires a projectile with a cooldown. All numbers are in
   60fps frames; distances are in canvas pixels. */

const MOVE_DEFS = {
  jab: {
    name: 'Ember Jab',
    kind: 'strike',
    damage: 4,
    range: 78,          // short reach, measured from the fighter's chest
    startup: 4,         // frames before the hit lands
    active: 3,          // frames the hitbox is live
    recovery: 9,        // frames you are stuck after the swing
    hitstun: 12,        // frames the victim is frozen
    blockstun: 6,
    knockback: 30,
    hitstop: 3,         // frames the whole game freezes on a hit
    meterGain: 7,
    chip: 1
  },
  kick: {
    name: 'Stone Roundhouse',
    kind: 'strike',
    damage: 9,
    range: 128,         // long reach, the spacing tool
    startup: 10,
    active: 4,
    recovery: 18,       // whiff this and you are punished
    hitstun: 18,
    blockstun: 10,
    knockback: 95,
    hitstop: 5,
    meterGain: 12,
    chip: 2
  },
  special: {
    name: 'Ember Bolt',
    kind: 'projectile',
    damage: 12,
    range: 0,           // the bolt itself travels the whole screen
    startup: 12,
    active: 2,
    recovery: 22,
    hitstun: 20,
    blockstun: 12,
    knockback: 70,
    hitstop: 6,
    meterCost: 35,      // costs meter, so it cannot be spammed
    cooldownFrames: 150,
    meterGain: 0,
    chip: 3
  }
};

/* Projectile tuning: one bolt per special, travels across the stage. */
const PROJECTILE = {
  speed: 520,           // pixels per second
  radius: 16,
  lifeSeconds: 1.6
};

/* Returns the move definition for a move key, or null. */
function getMoveDef(key) {
  return MOVE_DEFS[key] || null;
}

/* Total frames an attack locks the attacker in, from press to free. */
function moveTotalFrames(key) {
  const def = getMoveDef(key);
  if (!def) return 0;
  return def.startup + def.active + def.recovery;
}
