// Aurora Courier — Night Mail Run: game loop, flight model, screens
// (title / course select / help / pause / results / game over) and the
// deterministic ?shot=cover|cockpit|coast|landing screenshot scenes.
import { COURSES, TOTAL_RINGS } from './courses.js';
import { createState, startCourse, courseOf, saveProgress } from './state.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { radioLine } from './radio.js';
import { drawScene } from './render.js';
import { drawHud, panel, fmtTime } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = createState();
const audio = createAudio();

function say(text) { status.textContent = text; }
function radio(kind) {
  state.radio = radioLine(kind, state.ringIdx * 3 + state.courseIdx);
  state.radioT = 4.5; audio.blip(); say(state.radio);
}
function flash(text) { state.flash = text; state.flashT = 1.4; }

function finishCourse() {
  const course = courseOf(state);
  const frac = state.ringsHit / course.rings;
  state.grade = frac >= 0.92 ? 'S' : frac >= 0.75 ? 'A' : frac >= 0.55 ? 'B' : 'C';
  state.score += Math.round(state.fuel * 12 + state.hull * 8 + Math.max(0, state.timer) * 25);
  const prev = state.progress.best[state.courseIdx] || 0;
  if (state.score > prev) state.progress.best[state.courseIdx] = state.score;
  state.progress.unlocked = Math.min(COURSES.length, Math.max(state.progress.unlocked, state.courseIdx + 2));
  saveProgress(state.progress);
  state.screen = 'results'; radio('finish'); audio.fanfare();
  say(`Route complete. Grade ${state.grade}, score ${state.score}.`);
}
function gameOver(reason) {
  state.screen = 'over'; state.grade = reason;
  radio('fail'); audio.thud(); say(`Flight over: ${reason}.`);
}

function ringResolved() {
  const ring = state.rings[state.ringIdx];
  const dx = state.plane.x - ring.ox, dy = state.plane.y - ring.oy;
  const err = Math.hypot(dx, dy);
  if (err < 0.46) {
    state.ringsHit += 1; state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const centre = err < 0.17;
    const points = (ring.bonus ? 650 : 400) + state.combo * 60 + (centre ? 300 : 0);
    state.score += points;
    flash(centre ? `✉ CENTRE +${points}` : `✉ DELIVERED +${points}`);
    if (centre) { audio.centre(); radio('centre'); } else { audio.chime(state.combo); radio('ring'); }
    state.burst = 1;
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      state.particles.push({
        x: 640 + (ring.ox - state.plane.x * 0.72) * 300, y: 238 - (ring.oy - state.plane.y * 0.55) * 180,
        vx: Math.cos(a) * (60 + (i % 5) * 26), vy: Math.sin(a) * (60 + (i % 5) * 26),
        r: 2.6 + (i % 3), life: 1, colour: i % 3 ? '#ffd34d' : '#5cff9d',
      });
    }
  } else {
    state.combo = 0; flash('RING MISSED'); radio('miss'); audio.thud();
  }
  state.ringIdx += 1; state.dist = 58;
  if (state.ringIdx >= state.rings.length) finishCourse();
}

function update(dt) {
  if (state.frozen) return; // screenshot scenes stay exactly as composed
  state.time += dt; state.frame += 1;
  if (state.radioT > 0) { state.radioT -= dt; if (state.radioT <= 0) state.radio = ''; }
  if (state.flashT > 0) state.flashT -= dt;
  state.particles = state.particles.filter((p) => (p.life -= dt * 1.1) > 0);
  state.particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; });
  if (state.screen !== 'play' || state.frozen) return;

  const roll = (input.down('a', 'arrowleft') ? -1 : 0) + (input.down('d', 'arrowright') ? 1 : 0);
  const pitch = (input.down('w', 'arrowup') ? 1 : 0) + (input.down('s', 'arrowdown') ? -1 : 0);
  let vx = roll * 1.15, vy = pitch * 0.95;
  if (input.mouse.seen && roll === 0 && pitch === 0) {
    vx = ((input.mouse.x - 640) / 640 - state.plane.x) * 1.6;
    vy = ((300 - input.mouse.y) / 260 - state.plane.y) * 1.4;
  }
  state.plane.x = Math.max(-1.25, Math.min(1.25, state.plane.x + vx * dt));
  state.plane.y = Math.max(-0.85, Math.min(0.95, state.plane.y + vy * dt));
  state.plane.bank += ((-vx * 0.42) - state.plane.bank) * Math.min(1, dt * 6);
  state.plane.pitch += ((vy * 0.5) - state.plane.pitch) * Math.min(1, dt * 5);
  const boost = input.down('shift') || input.mouse.down;
  const brake = input.down('b', 'control');
  state.throttle = Math.max(0.25, Math.min(1, state.throttle + (boost ? dt * 0.7 : brake ? -dt * 0.9 : (0.62 - state.throttle) * dt)));
  const targetSpeed = 92 + state.throttle * 118 - state.plane.y * 14;
  state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 1.6);
  state.alt = Math.max(320, 2400 + state.courseIdx * 160 + state.plane.y * 1500);
  state.heading = (state.heading + vx * dt * 26 + 360) % 360;
  state.fuel -= dt * (0.55 + state.throttle * 0.75);
  state.timer -= dt;
  if (state.plane.y < -0.72) { state.hull -= dt * 9; state.shake = 7; flash('TERRAIN! PULL UP'); }
  else state.shake = Math.max(0, state.shake - dt * 30);
  if (state.fuel < 25 && state.fuel + dt > 25) radio('lowFuel');
  if (state.hull < 35 && state.hull + dt * 9 > 35) radio('lowHull');
  state.dist -= dt * state.speed * 0.34;
  if (state.dist <= 4) ringResolved();
  if (state.screen === 'play') {
    if (state.fuel <= 0) gameOver('Out of fuel');
    else if (state.hull <= 0) gameOver('Hull gave out');
    else if (state.timer <= 0) gameOver('Dawn caught you');
  }
  audio.update(state.speed, state.screen === 'play');
}

function titleBanner(ctx2, big) {
  ctx2.save(); ctx2.textAlign = 'center';
  ctx2.font = `900 ${big ? 64 : 44}px Georgia, serif`;
  ctx2.lineWidth = 9; ctx2.strokeStyle = 'rgba(4,10,28,0.9)';
  const y = big ? 158 : 118;
  ctx2.strokeText('AURORA COURIER', 640, y);
  const g = ctx2.createLinearGradient(0, y - 58, 0, y + 8);
  g.addColorStop(0, '#fff6d8'); g.addColorStop(0.55, '#ffd34d'); g.addColorStop(1, '#ff9a5c');
  ctx2.fillStyle = g; ctx2.fillText('AURORA COURIER', 640, y);
  ctx2.font = '900 24px Verdana, sans-serif';
  ctx2.lineWidth = 6; ctx2.strokeText('✉  NIGHT MAIL RUN  ✉', 640, y + 36);
  ctx2.fillStyle = '#aef2ff'; ctx2.fillText('✉  NIGHT MAIL RUN  ✉', 640, y + 36);
  ctx2.restore();
}

function drawScreens() {
  if (state.screen === 'title') {
    titleBanner(ctx, true);
    panel(ctx, 390, 330, 500, 128, '#5cff9d');
    ctx.fillStyle = '#fff'; ctx.font = '800 19px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${COURSES.length} night courses · ${TOTAL_RINGS} delivery rings`, 640, 364);
    ctx.font = '700 16px Verdana, sans-serif'; ctx.fillStyle = '#d9ffe6';
    ctx.fillText('ENTER fly · C course select · H help', 640, 394);
    ctx.fillText('WASD / arrows / mouse steer · SHIFT boost · C camera in flight', 640, 420);
    ctx.fillStyle = '#9fc3e8'; ctx.font = '700 14px Verdana, sans-serif';
    ctx.fillText('Deliver every letter before dawn. Sound on for engine + tower radio.', 640, 444);
  } else if (state.screen === 'select') {
    ctx.fillStyle = 'rgba(3,8,22,0.66)'; ctx.fillRect(0, 0, 1280, 480);
    ctx.fillStyle = '#ffd34d'; ctx.font = '900 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('CHOOSE TONIGHT’S MAIL ROUTE', 640, 58);
    COURSES.forEach((c, i) => {
      const x = 70 + (i % 5) * 232, y = 84 + Math.floor(i / 5) * 168;
      const locked = i >= state.progress.unlocked;
      panel(ctx, x, y, 216, 152, i === state.selectIdx ? '#ffd34d' : locked ? '#44506a' : c.accent);
      ctx.textAlign = 'left';
      ctx.fillStyle = locked ? '#8fa3bf' : '#fff'; ctx.font = '900 16px Verdana, sans-serif';
      ctx.fillText(`${i + 1}. ${c.name}`, x + 14, y + 30);
      ctx.fillStyle = '#9fc3e8'; ctx.font = '700 13px Verdana, sans-serif';
      ctx.fillText(c.place, x + 14, y + 52);
      ctx.fillText(`${c.rings} rings · par ${fmtTime(c.par)}`, x + 14, y + 74);
      ctx.fillStyle = '#d9e6f5'; ctx.font = '600 13px Verdana, sans-serif';
      const words = c.desc.split(' '); let line = '', ly = y + 96;
      words.forEach((w) => {
        if ((line + w).length > 27) { ctx.fillText(line, x + 14, ly); ly += 17; line = ''; }
        line += `${w} `;
      });
      ctx.fillText(line, x + 14, ly);
      ctx.fillStyle = locked ? '#ff9a9a' : '#5cff9d'; ctx.font = '800 13px Verdana, sans-serif';
      ctx.fillText(locked ? '🔒 finish previous route' : (state.progress.best[i] ? `best ${state.progress.best[i].toLocaleString('en-US')}` : 'ready to fly'), x + 14, y + 140);
    });
    ctx.fillStyle = '#fff'; ctx.font = '800 16px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Arrow keys / 1–0 choose · ENTER fly · ESC back', 640, 462);
  } else if (state.screen === 'help') {
    ctx.fillStyle = 'rgba(3,8,22,0.72)'; ctx.fillRect(0, 0, 1280, 480);
    panel(ctx, 330, 66, 620, 348, '#5cff9d');
    ctx.fillStyle = '#ffd34d'; ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('HOW TO FLY THE MAIL', 640, 112);
    ctx.fillStyle = '#e8f2ff'; ctx.font = '700 17px Verdana, sans-serif'; ctx.textAlign = 'left';
    [
      'Steer: WASD, arrow keys, or move the mouse',
      'Boost: hold SHIFT or mouse · Brake: B',
      'Camera: C toggles chase / cockpit',
      'Pause: P · Help: H · Mute: M',
      '',
      'Thread each glowing ring to deliver the mail.',
      'Dead-centre hits and green bonus rings pay extra.',
      'Combos multiply your score — misses reset them.',
      'Watch fuel, hull and the dawn timer on the HUD.',
      'Finish a route to unlock the next night course.',
    ].forEach((line, i) => ctx.fillText(line, 386, 152 + i * 26));
    ctx.textAlign = 'center'; ctx.fillStyle = '#9fc3e8'; ctx.font = '800 15px Verdana, sans-serif';
    ctx.fillText('H or ESC to return', 640, 398);
  } else if (state.screen === 'pause') {
    ctx.fillStyle = 'rgba(3,8,22,0.55)'; ctx.fillRect(0, 0, 1280, 480);
    panel(ctx, 440, 150, 400, 180, '#ffd34d');
    ctx.fillStyle = '#ffd34d'; ctx.font = '900 36px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 208);
    ctx.fillStyle = '#fff'; ctx.font = '700 17px Verdana, sans-serif';
    ctx.fillText('P resume · H help · ESC course select', 640, 252);
    ctx.fillText(`${courseOf(state).name} · rings ${state.ringsHit}/${courseOf(state).rings}`, 640, 284);
  } else if (state.screen === 'results' || state.screen === 'over') {
    ctx.fillStyle = 'rgba(3,8,22,0.55)'; ctx.fillRect(0, 0, 1280, 480);
    panel(ctx, 390, 104, 500, 272, state.screen === 'results' ? '#5cff9d' : '#ff5c5c');
    ctx.textAlign = 'center';
    ctx.fillStyle = state.screen === 'results' ? '#5cff9d' : '#ff9a9a';
    ctx.font = '900 36px Georgia, serif';
    ctx.fillText(state.screen === 'results' ? 'MAIL DELIVERED ✉' : 'FLIGHT OVER', 640, 158);
    ctx.fillStyle = '#fff'; ctx.font = '800 20px Verdana, sans-serif';
    const course = courseOf(state);
    ctx.fillText(`${course.name} · rings ${state.ringsHit}/${course.rings}`, 640, 198);
    ctx.fillText(`Score ${state.score.toLocaleString('en-US')} · best combo x${state.bestCombo}`, 640, 232);
    ctx.font = '900 44px Georgia, serif'; ctx.fillStyle = '#ffd34d';
    ctx.fillText(state.screen === 'results' ? `GRADE ${state.grade}` : state.grade, 640, 288);
    ctx.fillStyle = '#d9ffe6'; ctx.font = '700 16px Verdana, sans-serif';
    ctx.fillText(state.screen === 'results' && state.courseIdx < COURSES.length - 1
      ? 'ENTER next route · R retry · ESC course select'
      : 'R retry · ENTER course select · ESC title', 640, 338);
  }
}

function draw() {
  drawScene(ctx, state);
  if (state.shot === 'cover') titleBanner(ctx, false);
  if (['play', 'pause', 'results', 'over'].includes(state.screen) || state.shot) drawHud(ctx, state);
  drawScreens();
}

// Deterministic screenshot scenes: real renderer + HUD, frozen mid-action.
function setupShot(name) {
  state.shot = name; state.frozen = true; state.screen = 'play';
  const scenes = {
    cover: { course: 0, camera: 'chase', ringIdx: 5, hit: 5, dist: 30, score: 4850, combo: 3,
      plane: { x: -0.08, y: 0.12, bank: -0.16, pitch: 0.08 }, speed: 168, alt: 2850, heading: 87,
      fuel: 82, hull: 94, timer: 71, radio: 'Tower: Aurora Courier, rings lit over the fjord. Lovely line.' },
    cockpit: { course: 1, camera: 'cockpit', ringIdx: 1, hit: 1, dist: 44, score: 3900, combo: 2,
      plane: { x: 0.02, y: 0.18, bank: 0.05, pitch: 0.1 }, speed: 142, alt: 3420, heading: 214,
      fuel: 76, hull: 100, timer: 83, radio: 'Tower: Summit station in sight. Sunrise delivery, Courier.' },
    coast: { course: 2, camera: 'chase', ringIdx: 7, hit: 7, dist: 38, score: 7260, combo: 4,
      plane: { x: -0.3, y: -0.05, bank: 0.14, pitch: 0 }, speed: 154, alt: 1180, heading: 132,
      fuel: 68, hull: 91, timer: 58, radio: 'Tower: Lighthouse sweeping, harbour town below. Low pass approved.' },
    landing: { course: 3, camera: 'chase', ringIdx: 5, hit: 5, dist: 52, score: 8940, combo: 5,
      plane: { x: -0.52, y: -0.18, bank: 0.1, pitch: -0.06 }, speed: 118, alt: 640, heading: 270,
      fuel: 44, hull: 88, timer: 39, radio: 'Tower: Runway 27, PAPI two-and-two. Bring the mail home.' },
  };
  const s = scenes[name] || scenes.cover;
  startCourse(state, s.course);
  Object.assign(state, { shot: name, frozen: true, screen: 'play', camera: s.camera,
    ringIdx: s.ringIdx, ringsHit: s.hit, dist: s.dist, score: s.score, combo: s.combo,
    bestCombo: s.combo, plane: s.plane, speed: s.speed, alt: s.alt, heading: s.heading,
    fuel: s.fuel, hull: s.hull, timer: s.timer, radio: s.radio, radioT: 99,
    flash: name === 'cover' ? '' : '✉ DELIVERED +580', flashT: name === 'cover' ? 0 : 1.2 });
  // centre the next ring ahead of the plane for a readable composition
  const ring = state.rings[state.ringIdx];
  if (ring) { ring.ox = state.plane.x + (name === 'landing' ? 0.85 : 0.30); ring.oy = state.plane.y + 0.10; }
  const next = state.rings[state.ringIdx + 1];
  if (next) { next.ox = state.plane.x - 0.45; next.oy = state.plane.y + 0.38; }
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    state.particles.push({ x: 760 + Math.cos(a) * (30 + (i % 5) * 13), y: 196 + Math.sin(a) * (24 + (i % 5) * 10),
      vx: 0, vy: 0, r: 2.4 + (i % 3), life: 0.95, colour: i % 3 ? '#ffd34d' : '#5cff9d' });
  }
}

const input = createInput(canvas, (key) => {
  audio.ensure();
  if (state.frozen) return;
  if (key === 'm') { state.muted = audio.toggleMute(); flash(state.muted ? 'SOUND OFF' : 'SOUND ON'); return; }
  if (state.screen === 'title') {
    if (key === 'enter' || key === ' ') { startCourse(state, 0); radio('start'); }
    else if (key === 'c') { state.screen = 'select'; state.selectIdx = 0; }
    else if (key === 'h') state.screen = 'help';
  } else if (state.screen === 'select') {
    if (key === 'escape') state.screen = 'title';
    else if (key === 'arrowright' || key === 'd') state.selectIdx = Math.min(9, state.selectIdx + 1);
    else if (key === 'arrowleft' || key === 'a') state.selectIdx = Math.max(0, state.selectIdx - 1);
    else if (key === 'arrowdown' || key === 's') state.selectIdx = Math.min(9, state.selectIdx + 5);
    else if (key === 'arrowup' || key === 'w') state.selectIdx = Math.max(0, state.selectIdx - 5);
    else if (/^[0-9]$/.test(key)) state.selectIdx = key === '0' ? 9 : Number(key) - 1;
    else if (key === 'enter' && state.selectIdx < state.progress.unlocked) {
      startCourse(state, state.selectIdx); radio('start');
    }
  } else if (state.screen === 'help') {
    if (key === 'h' || key === 'escape' || key === 'enter') state.screen = state.rings.length && state.ringIdx > 0 ? 'play' : 'title';
  } else if (state.screen === 'play') {
    if (key === 'p' || key === 'escape') state.screen = 'pause';
    else if (key === 'h') state.screen = 'help';
    else if (key === 'c') { state.camera = state.camera === 'chase' ? 'cockpit' : 'chase'; flash(state.camera.toUpperCase() + ' CAMERA'); }
  } else if (state.screen === 'pause') {
    if (key === 'p' || key === 'enter') state.screen = 'play';
    else if (key === 'h') state.screen = 'help';
    else if (key === 'escape') state.screen = 'select';
  } else if (state.screen === 'results' || state.screen === 'over') {
    if (key === 'r') { startCourse(state, state.courseIdx); radio('start'); }
    else if (key === 'enter') {
      if (state.screen === 'results' && state.courseIdx < COURSES.length - 1) {
        startCourse(state, state.courseIdx + 1); radio('start');
      } else state.screen = 'select';
    } else if (key === 'escape') state.screen = 'title';
  }
});

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) setupShot(shotParam);
else { startCourse(state, 0); state.screen = 'title'; state.radio = ''; }
say('Aurora Courier loaded. Press Enter to fly the night mail run.');

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
