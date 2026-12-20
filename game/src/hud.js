// HUD: altitude / speed / heading always on screen (bounty requirement),
// plus score, combo, mission checklist, route minimap, fuel/hull gauges
// and the tower radio line along the bottom.
import { courseOf } from './state.js';

export function panel(ctx, x, y, w, h, accent = '#ffd34d') {
  ctx.fillStyle = 'rgba(5,12,28,0.72)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 1.6; ctx.stroke();
}
const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

function gaugeBar(ctx, x, y, w, label, frac, colour) {
  ctx.fillStyle = '#e8f2ff'; ctx.font = '800 13px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 4);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x + 52, y - 8, w - 52, 13, 6); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x + 52, y - 8, Math.max(6, (w - 52) * Math.max(0, Math.min(1, frac))), 13, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '800 13px Verdana, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(frac * 100)}%`, x + w, y + 4);
}

export function drawHud(ctx, state) {
  const course = courseOf(state);
  // top instrument strip
  panel(ctx, 14, 12, 1252, 58, course.accent);
  const items = [
    ['ALT', `${Math.round(state.alt).toLocaleString('en-US')} FT`],
    ['SPEED', `${Math.round(state.speed)} KT`],
    ['HDG', `${String(Math.round(state.heading)).padStart(3, '0')}°`],
    ['RINGS', `${state.ringsHit}/${course.rings}`],
    ['SCORE', state.score.toLocaleString('en-US')],
    ['COMBO', `x${Math.max(1, state.combo)}`],
    ['TIME', fmtTime(state.timer)],
  ];
  items.forEach(([label, value], i) => {
    const x = 44 + i * 178;
    ctx.fillStyle = '#9fc3e8'; ctx.font = '800 13px Verdana, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(label, x, 34);
    ctx.fillStyle = i === 5 && state.combo >= 3 ? '#ffd34d' : '#ffffff';
    ctx.font = '900 27px Verdana, sans-serif';
    ctx.fillText(value, x, 62);
  });
  // mission checklist, left
  panel(ctx, 14, 82, 238, 118, course.accent);
  ctx.fillStyle = '#ffd34d'; ctx.font = '900 15px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(course.name.toUpperCase(), 28, 106);
  ctx.fillStyle = '#9fc3e8'; ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText(course.place, 28, 126);
  const checks = [
    [`Fly ${course.rings} delivery rings`, state.ringsHit >= course.rings],
    [`Mail delivered ${state.ringsHit}`, state.ringsHit > 0],
    ['Land before dawn timer', state.timer > 0],
  ];
  checks.forEach(([text, done], i) => {
    ctx.fillStyle = done ? '#5cff9d' : '#e8f2ff';
    ctx.font = '700 14px Verdana, sans-serif';
    ctx.fillText(`${done ? '☑' : '☐'} ${text}`, 28, 150 + i * 20);
  });
  // minimap + gauges, right
  panel(ctx, 1028, 82, 238, 150, course.accent);
  ctx.fillStyle = '#ffd34d'; ctx.font = '900 14px Verdana, sans-serif';
  ctx.fillText('ROUTE MAP', 1042, 104);
  ctx.strokeStyle = 'rgba(159,195,232,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(1042, 112, 210, 62, 8); ctx.stroke();
  ctx.strokeStyle = course.accent; ctx.lineWidth = 2.4; ctx.beginPath();
  state.rings.forEach((r, i) => {
    const x = 1054 + (i / Math.max(1, state.rings.length - 1)) * 186;
    const y = 143 - r.oy * 34;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  state.rings.forEach((r, i) => {
    const x = 1054 + (i / Math.max(1, state.rings.length - 1)) * 186;
    const y = 143 - r.oy * 34;
    ctx.fillStyle = i < state.ringIdx ? '#5cff9d' : i === state.ringIdx ? '#ffd34d' : '#8fa3bf';
    ctx.beginPath(); ctx.arc(x, y, i === state.ringIdx ? 5 : 3.4, 0, 7); ctx.fill();
  });
  const px = 1054 + (state.ringIdx / Math.max(1, state.rings.length - 1)) * 186;
  ctx.fillStyle = '#fff'; ctx.font = '900 15px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('✈', px, 143 - state.plane.y * 30);
  gaugeBar(ctx, 1042, 196, 210, 'FUEL', state.fuel / 100, state.fuel < 25 ? '#ff5c5c' : '#ffb35c');
  gaugeBar(ctx, 1042, 220, 210, 'HULL', state.hull / 100, state.hull < 35 ? '#ff5c5c' : '#5cff9d');
  // radio line, bottom centre
  if (state.radio) {
    ctx.font = '700 16px Verdana, sans-serif';
    const w = Math.min(920, ctx.measureText(state.radio).width + 44);
    const ry = state.camera === 'cockpit' ? 82 : 428;
    panel(ctx, 640 - w / 2, ry, w, 38, '#5cff9d');
    ctx.fillStyle = '#d9ffe6'; ctx.textAlign = 'center';
    ctx.fillText(state.radio, 640, ry + 25);
  }
  // centre flash (ring hit / miss)
  if (state.flashT > 0 && state.flash) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.flashT);
    ctx.font = '900 34px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(5,12,28,0.85)';
    ctx.strokeText(state.flash, 640, 150);
    ctx.fillStyle = '#ffd34d'; ctx.fillText(state.flash, 640, 150);
    ctx.restore();
  }
}
export { fmtTime };
