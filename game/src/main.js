/* main.js — bootstrap, the fixed-step game loop, screen flow and the
   deterministic screenshot staging (?shot=menu|fight|special|ko&seed=1).
   Without a query the game is played normally: title screen, Enter to
   start, best-of-3 rounds, rematch with R. With ?shot= the scene is
   staged once and frozen so a screenshot render always shows the
   intended moment. */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const match = createMatch();
let screen = 'menu';           // menu | fight | matchEnd
let shotMode = null;           // null, or 'menu' | 'fight' | 'special' | 'ko'
let lastTimestamp = 0;
let accumulator = 0;
const STEP = 1 / 60;
let elapsed = 0;

/* Reads the ?shot= staging parameter, if any. */
function readShotParam() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'menu' || shot === 'fight' || shot === 'special' || shot === 'ko') {
    return shot;
  }
  return null;
}

/* Stages one frozen scene for a screenshot render. */
function stageShot(shot) {
  if (shot === 'menu') {
    screen = 'menu';
    return;
  }
  screen = 'fight';
  startMatch(match);
  match.phase = 'fight';
  match.phaseFrame = 0;
  const p1 = match.fighters[0];
  const p2 = match.fighters[1];
  p1.x = 470;
  p2.x = 800;
  p1.facing = 1;
  p2.facing = -1;

  if (shot === 'fight') {
    // Mid-fight: both near 60% HP, P1 mid-jab, a hit spark on P2, timer ~42.
    p1.hp = 62;
    p2.hp = 58;
    p1.meter = 48;
    p2.meter = 30;
    match.timer = 42;
    p1.state = 'jab';
    p1.stateFrame = 6;         // inside the active window
    p1.attackHasHit = true;
    p2.state = 'hitstun';
    p2.stateFrame = 3;
    p2.stunFrames = 12;
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    spawnHitSparks(match, p2.x - 40, p2.y - 100, '#ffd23f', 18);
    match.floaters.push({ x: p2.x - 40, y: p2.y - 150, text: '-4', age: 0.2, life: 0.8, color: '#ffd23f' });
  } else if (shot === 'special') {
    // A special projectile in flight between the two fighters.
    p1.hp = 86;
    p2.hp = 79;
    p1.meter = 65;
    p2.meter = 52;
    match.timer = 50;
    p1.state = 'special';
    p1.stateFrame = 16;
    p1.roundsWon = 0;
    p2.roundsWon = 1;
    match.projectiles.push({
      x: 640, y: p1.y - 105,
      vx: PROJECTILE.speed, life: 1.2,
      radius: PROJECTILE.radius, color: p1.def.specialColor, owner: p1
    });
    spawnHitSparks(match, 640, p1.y - 105, p1.def.specialColor, 6);
  } else if (shot === 'ko') {
    // The K.O. moment: Grom down, Kira in victory pose, big banner.
    p1.hp = 34;
    p2.hp = 0;
    p1.meter = 80;
    p2.meter = 12;
    match.timer = 18;
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    p2.state = 'ko';
    p2.stateFrame = 10;
    p1.state = 'win';
    p1.stateFrame = 10;
    match.phase = 'ko';
    match.phaseFrame = 30;
    match.bannerText = 'K.O.';
    match.bannerSub = 'KIRA takes Round 2';
    match.koWinner = p1;
    spawnHitSparks(match, p2.x - 30, p2.y - 90, '#ffd23f', 24);
  }
  match.bannerText = shot === 'ko' ? 'K.O.' : '';
  match.bannerSub = shot === 'ko' ? 'KIRA takes Round 2' : '';
}

/* Starts a fresh match from the title screen. */
function startGame() {
  ensureAudioContext();
  startMatch(match);
  screen = 'fight';
}

/* Handles Enter / click / R at the screen level. */
function handleUiKey(code) {
  if (shotMode) return;        // staged screenshots never leave their scene
  ensureAudioContext();
  if (screen === 'menu') {
    if (code === 'Enter' || code === 'Click') startGame();
  } else if (match.phase === 'matchEnd') {
    if (code === 'Enter' || code === 'KeyR' || code === 'Click') startGame();
  } else if (code === 'KeyR' && match.phase === 'fight') {
    startGame();               // quick restart mid-fight
  }
}

window.addEventListener('ember-ui-key', function (event) {
  handleUiKey(event.detail.code);
});

/* One fixed 60fps simulation step. */
function step(dt) {
  if (screen !== 'fight') return;
  if (shotMode) return;        // frozen staging: render only
  stepFight(match, dt);
  if (match.phase === 'matchEnd') screen = 'matchEnd';
  clearPressedKeys();
}

function frame(timestamp) {
  requestAnimationFrame(frame);
  if (!lastTimestamp) lastTimestamp = timestamp;
  const dtMs = Math.min(100, timestamp - lastTimestamp);
  lastTimestamp = timestamp;
  elapsed += dtMs / 1000;
  accumulator += dtMs / 1000;
  let steps = 0;
  while (accumulator >= STEP && steps < 5) {
    step(STEP);
    accumulator -= STEP;
    steps += 1;
  }
  if (steps === 5) accumulator = 0;
  renderFrame(ctx, match, screen, elapsed);
}

/* Boot. */
installKeyboardListeners();
installClickToStart(canvas);
shotMode = readShotParam();
if (shotMode) {
  stageShot(shotMode);
} else {
  screen = 'menu';
}
requestAnimationFrame(frame);
