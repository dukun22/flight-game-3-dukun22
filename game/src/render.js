// Scene renderer: gradient skies, aurora ribbons, parallax ranges, textured
// water/terrain, landmark sets per course theme, glowing delivery rings,
// weather and contrails. Everything is drawn in code, nothing is loaded,
// so the game plays fully offline from static files.
import { courseOf, seeded } from './state.js';
import { drawChasePlane, drawSidePlane, drawCockpit } from './plane.js';

const W = 1280, H = 480;
const rand = seeded(20261221);
const STARS = Array.from({ length: 260 }, () => ({ x: rand() * W, y: rand() * 300, r: rand() * 1.7 + 0.4, tw: rand() * 7 }));
const SNOW = Array.from({ length: 220 }, () => ({ x: rand() * W, y: rand() * H, r: rand() * 2.6 + 0.8, v: rand() * 60 + 40 }));
const RAIN = Array.from({ length: 300 }, () => ({ x: rand() * (W + 200) - 100, y: rand() * H, v: rand() * 260 + 420 }));

function ridge(ctx, baseY, amp, colour, seed, snowCaps) {
  const r = seeded(seed);
  const pts = [];
  for (let x = -40; x <= W + 40; x += 64) pts.push([x, baseY - r() * amp]);
  ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(-40, H);
  pts.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(W + 40, H); ctx.closePath(); ctx.fill();
  if (snowCaps) {
    ctx.fillStyle = 'rgba(240,248,255,0.92)';
    pts.forEach(([x, y], i) => {
      if (i % 2 === 0 && y < baseY - amp * 0.45) {
        ctx.beginPath(); ctx.moveTo(x - 22, y + 20); ctx.lineTo(x, y); ctx.lineTo(x + 22, y + 20);
        ctx.lineTo(x + 8, y + 13); ctx.lineTo(x, y + 20); ctx.lineTo(x - 9, y + 12); ctx.closePath(); ctx.fill();
      }
    });
  }
  return pts;
}

function aurora(ctx, t, strength) {
  if (strength <= 0) return;
  for (let band = 0; band < 3; band++) {
    const y0 = 66 + band * 36;
    const grad = ctx.createLinearGradient(0, y0 - 30, 0, y0 + 90);
    grad.addColorStop(0, `rgba(92,255,157,${0.52 * strength})`);
    grad.addColorStop(0.55, `rgba(60,220,200,${0.32 * strength})`);
    grad.addColorStop(1, 'rgba(120,90,255,0)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(-40, y0 + 40);
    for (let x = -40; x <= W + 40; x += 80) {
      ctx.lineTo(x, y0 + Math.sin(x * 0.006 + t * 0.5 + band * 1.7) * 26);
    }
    for (let x = W + 40; x >= -40; x -= 80) {
      ctx.lineTo(x, y0 + 74 + Math.sin(x * 0.006 + t * 0.5 + band * 1.7) * 30);
    }
    ctx.closePath(); ctx.fill();
  }
}

function water(ctx, course, horizon, t) {
  const grad = ctx.createLinearGradient(0, horizon, 0, H);
  grad.addColorStop(0, course.water); grad.addColorStop(1, course.ground);
  ctx.fillStyle = grad; ctx.fillRect(0, horizon, W, H - horizon);
  // perspective shimmer + reflection streaks
  const r = seeded(99);
  for (let i = 0; i < 130; i++) {
    const y = horizon + 6 + r() * (H - horizon - 10);
    const depth = (y - horizon) / (H - horizon);
    const x = r() * W, len = 14 + depth * 90;
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(255,211,77,0.5)' : 'rgba(174,242,255,0.34)';
    ctx.lineWidth = 1 + depth * 2.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // moon/sun glitter path
  const gx = course.celestial === 'sun' ? 900 : 300;
  for (let i = 0; i < 46; i++) {
    const y = horizon + 8 + i * ((H - horizon) / 46);
    const wob = Math.sin(t * 2 + i * 1.7) * (6 + i * 0.7);
    ctx.strokeStyle = course.celestial === 'sun' ? 'rgba(255,179,92,0.65)' : 'rgba(220,240,255,0.55)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(gx + wob - 16 - i, y); ctx.lineTo(gx + wob + 16 + i, y); ctx.stroke();
  }
}

function townLights(ctx, baseY, seed, x0 = 60, x1 = W - 60) {
  const r = seeded(seed);
  for (let i = 0; i < 46; i++) {
    const x = x0 + r() * (x1 - x0);
    const h = 16 + r() * 44, w = 20 + r() * 30;
    const y = baseY - h + r() * 14;
    ctx.fillStyle = i % 3 ? '#101c38' : '#18264a';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#0a142c';
    ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + w / 2, y - 10 - r() * 8); ctx.lineTo(x + w + 3, y); ctx.closePath(); ctx.fill();
    for (let wy = y + 6; wy < y + h - 5; wy += 10) {
      for (let wx = x + 4; wx < x + w - 5; wx += 9) {
        if (r() > 0.42) { ctx.fillStyle = r() > 0.25 ? '#ffd34d' : '#aef2ff'; ctx.fillRect(wx, wy, 4.5, 5.5); }
      }
    }
  }
}

function lighthouse(ctx, x, baseY, t) {
  ctx.fillStyle = '#0d1830';
  ctx.beginPath(); ctx.moveTo(x - 70, baseY + 30); ctx.lineTo(x - 18, baseY - 8);
  ctx.lineTo(x + 34, baseY - 4); ctx.lineTo(x + 78, baseY + 30); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#d92b3a' : '#f4e8d8';
    const w = 34 - i * 3.4, y = baseY - 8 - (i + 1) * 26;
    ctx.fillRect(x - w / 2, y, w, 26);
  }
  ctx.fillStyle = '#10151f'; ctx.fillRect(x - 17, baseY - 152, 34, 16);
  const lampY = baseY - 144;
  const g = ctx.createRadialGradient(x, lampY, 0, x, lampY, 60);
  g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, lampY, 60, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(x, lampY, 8, 0, 7); ctx.fill();
  const ang = Math.sin(t * 0.55) * 0.16 - 0.04;
  const beam = ctx.createLinearGradient(x, lampY, x - Math.cos(ang) * 620, lampY + Math.sin(ang) * 620);
  beam.addColorStop(0, 'rgba(255,240,180,0.8)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = beam; ctx.beginPath();
  ctx.moveTo(x, lampY);
  ctx.lineTo(x - Math.cos(ang - 0.075) * 640, lampY + Math.sin(ang - 0.075) * 640);
  ctx.lineTo(x - Math.cos(ang + 0.075) * 640, lampY + Math.sin(ang + 0.075) * 640);
  ctx.closePath(); ctx.fill();
}

function runway(ctx, cx, horizon) {
  const topW = 54, botW = 430, topY = horizon + 26, botY = H + 10;
  ctx.fillStyle = '#33456b';
  ctx.beginPath();
  ctx.moveTo(cx - topW, topY); ctx.lineTo(cx + topW, topY);
  ctx.lineTo(cx + botW, botY); ctx.lineTo(cx - botW, botY); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(174,242,255,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  // painted edge stripes + touchdown zone marks
  ctx.strokeStyle = 'rgba(244,248,255,0.85)'; ctx.lineWidth = 4;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(cx + side * (topW - 7), topY + 4);
    ctx.lineTo(cx + side * (botW - 26), botY);
    ctx.stroke();
  });
  ctx.fillStyle = 'rgba(244,248,255,0.9)';
  [-1, 1].forEach((side) => {
    ctx.fillRect(cx + side * 44 - 7, topY + 58, 14, 34);
    ctx.fillRect(cx + side * 66 - 9, topY + 112, 18, 46);
  });
  // threshold bars
  ctx.fillStyle = '#f4f8ff';
  for (let i = -3; i <= 3; i++) if (i !== 0) ctx.fillRect(cx + i * 13 - 4, topY + 8, 8, 20);
  // centreline dashes in perspective
  for (let i = 0; i < 7; i++) {
    const f = i / 7, y = topY + 44 + f * f * (botY - topY - 60);
    const w = 3 + f * 9, h = 10 + f * 30;
    ctx.fillRect(cx - w / 2, y, w, h);
  }
  // edge lights + approach strobes
  for (let i = 0; i <= 9; i++) {
    const f = i / 9, y = topY + f * (botY - topY);
    const half = topW + f * (botW - topW);
    [-1, 1].forEach((side) => {
      const x = cx + side * (half + 12 + f * 26);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 16 + f * 22);
      g.addColorStop(0, 'rgba(255,211,77,0.95)'); g.addColorStop(1, 'rgba(255,211,77,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16 + f * 22, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(x, y, 2.6 + f * 3.4, 0, 7); ctx.fill();
    });
  }
  // PAPI: two white, two red = on glidepath
  const papiY = topY + 66;
  ['#ffffff', '#ffffff', '#ff3b30', '#ff3b30'].forEach((c, i) => {
    const x = cx - topW - 86 + i * 24;
    const g = ctx.createRadialGradient(x, papiY, 0, x, papiY, 20);
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, papiY, 20, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, papiY, 4.4, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#ffd34d'; ctx.font = '900 17px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('RWY 27 · PAPI ●●○○ ON GLIDE', cx - 196, topY - 8);
}

function landmarks(ctx, course, horizon, t) {
  const th = course.theme;
  if (th === 'fjord' || th === 'ice') {
    ridge(ctx, horizon + 66, 150, course.mid, 41, true);
    // steep fjord cliffs framing the water on both sides
    ctx.fillStyle = '#0a1e3e';
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, horizon - 60); ctx.lineTo(150, horizon + 6);
    ctx.lineTo(300, horizon + 92); ctx.lineTo(210, H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, H); ctx.lineTo(W, horizon - 84); ctx.lineTo(1110, horizon - 6);
    ctx.lineTo(980, horizon + 96); ctx.lineTo(1080, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(240,248,255,0.85)';
    [[0, horizon - 60, 150, horizon + 6], [W, horizon - 84, 1110, horizon - 6]].forEach(([x0, y0, x1, y1]) => {
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1 - (x1 - x0) * 0.3, y1 + 16);
      ctx.lineTo(x0 + (x1 - x0) * 0.25, y0 + 22); ctx.closePath(); ctx.fill();
    });
    townLights(ctx, horizon + 104, 7, 40, 430);
    townLights(ctx, horizon + 110, 8, 900, 1240);
  } else if (th === 'snowpeak' || th === 'summit') {
    ridge(ctx, horizon + 54, 190, course.mid, 53, true);
    // summit station with blinking beacon
    ctx.fillStyle = '#101c38'; ctx.fillRect(896, horizon - 96, 54, 34);
    ctx.fillStyle = '#ffd34d'; ctx.fillRect(906, horizon - 86, 10, 10); ctx.fillRect(926, horizon - 86, 10, 10);
    ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(923, horizon - 96); ctx.lineTo(923, horizon - 132); ctx.stroke();
    if (Math.sin(t * 3) > 0) { ctx.fillStyle = '#ff5c5c'; ctx.beginPath(); ctx.arc(923, horizon - 136, 5, 0, 7); ctx.fill(); }
  } else if (th === 'coast' || th === 'harbour') {
    townLights(ctx, horizon + 58, 11);
    lighthouse(ctx, 1052, horizon + 66, t);
    if (th === 'harbour') {
      ctx.strokeStyle = '#0a142c'; ctx.lineWidth = 7;
      [240, 420].forEach((x) => {
        ctx.beginPath(); ctx.moveTo(x, horizon + 60); ctx.lineTo(x, horizon - 66);
        ctx.lineTo(x + 130, horizon - 66); ctx.lineTo(x + 104, horizon - 22); ctx.stroke();
      });
      ['#ff5cc8', '#5ce1ff', '#ffd34d'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.font = '900 19px Verdana, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(['MAIL', 'HOTEL', '港'][i], 150 + i * 210, horizon + 26);
      });
    }
  } else if (th === 'runway') {
    townLights(ctx, horizon + 40, 17, 40, 620);
    runway(ctx, 850, horizon);
  } else if (th === 'volcano') {
    ctx.fillStyle = course.mid;
    ctx.beginPath(); ctx.moveTo(760, horizon + 40); ctx.lineTo(960, horizon - 168);
    ctx.lineTo(1160, horizon + 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 5;
    [[960, 940], [960, 990], [960, 1010]].forEach(([x0, x1], i) => {
      ctx.beginPath(); ctx.moveTo(x0, horizon - 160);
      ctx.quadraticCurveTo(x1, horizon - 70, x1 + (i - 1) * 46, horizon + 38); ctx.stroke();
    });
    ctx.fillStyle = 'rgba(200,200,215,0.4)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.ellipse(960 + i * 26, horizon - 186 - i * 17, 30 + i * 13, 13 + i * 4, 0, 0, 7); ctx.fill();
    }
  } else if (th === 'desert') {
    const r = seeded(23);
    for (let i = 0; i < 9; i++) {
      const y = horizon + 22 + i * 17;
      ctx.fillStyle = i % 2 ? '#8a5c34' : '#75502e';
      ctx.beginPath(); ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 120) ctx.quadraticCurveTo(x + 60, y - 20 - r() * 22, x + 120, y);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffd9a0';
    [300, 360, 420].forEach((x, i) => {
      ctx.beginPath(); ctx.moveTo(x, horizon + 74); ctx.lineTo(x + 26, horizon + 38); ctx.lineTo(x + 52, horizon + 74); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff9a5c'; ctx.beginPath(); ctx.arc(x + 62, horizon + 70, 4 + i, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd9a0';
    });
  } else if (th === 'jungle') {
    const r = seeded(31);
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = horizon + 26 + r() * 130, s = 12 + r() * 30;
      ctx.fillStyle = i % 3 ? '#0c4a34' : '#14663f';
      ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(240,255,250,0.75)';
    ctx.fillRect(1006, horizon - 60, 34, 150);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(1023, horizon + 96, 58, 15, 0, 0, 7); ctx.fill();
  }
}

function drawRing(ctx, x, y, r, colour, label, pulse) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 1.55);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.78, colour + '55');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.55, 0, 7); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = Math.max(4, r * 0.10);
  ctx.shadowColor = colour; ctx.shadowBlur = 22 * pulse;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(2, r * 0.035);
  ctx.beginPath(); ctx.arc(x, y, r * 0.93, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + pulse * 0.4;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.max(2.4, r * 0.045), 0, 7); ctx.fill();
  }
  if (label) {
    ctx.fillStyle = 'rgba(5,12,28,0.8)';
    ctx.beginPath(); ctx.roundRect(x - 44, y + r + 10, 88, 26, 8); ctx.fill();
    ctx.strokeStyle = colour; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 15px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x, y + r + 28);
  }
  ctx.restore();
}

export function ringScreenPos(state, ahead) {
  const ring = state.rings[state.ringIdx + ahead];
  if (!ring) return null;
  const dist = state.dist + ahead * 46;
  return {
    x: 640 + (ring.ox - state.plane.x * 0.72) * 400,
    y: 238 - (ring.oy - state.plane.y * 0.55) * 240,
    r: 4300 / (dist + 18), ring, dist,
  };
}

export function drawScene(ctx, state) {
  const course = courseOf(state);
  const t = state.frozen ? 12.5 : state.time;
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  const horizon = 292 - state.plane.pitch * 46;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 60);
  sky.addColorStop(0, course.sky[0]); sky.addColorStop(0.55, course.sky[1]); sky.addColorStop(1, course.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(-20, -20, W + 40, H + 40);
  STARS.forEach((s) => {
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + s.tw));
    ctx.fillStyle = '#eaf4ff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
  });
  ctx.globalAlpha = 1;
  // celestial body
  const cx = course.celestial === 'sun' ? 900 : 300, cy = course.celestial === 'sun' ? horizon - 66 : 104;
  const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 150);
  cg.addColorStop(0, course.celestial === 'sun' ? 'rgba(255,200,110,0.95)' : 'rgba(220,240,255,0.8)');
  cg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, 7); ctx.fill();
  ctx.fillStyle = course.celestial === 'sun' ? '#ffd9a0' : '#eef6ff';
  ctx.beginPath(); ctx.arc(cx, cy, course.celestial === 'sun' ? 40 : 30, 0, 7); ctx.fill();
  if (course.celestial === 'moon') {
    ctx.fillStyle = 'rgba(180,200,225,0.55)';
    [[-9, -6, 6], [8, 9, 4.5], [11, -12, 3.6]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill();
    });
  }
  aurora(ctx, t, course.aurora);
  ridge(ctx, horizon + 26, 118, course.far, 13 + state.courseIdx, course.theme !== 'desert');
  water(ctx, course, horizon + 30, t);
  landmarks(ctx, course, horizon, t);
  if (course.weather === 'mist') {
    ctx.fillStyle = 'rgba(235,255,245,0.20)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(200 + i * 240 + Math.sin(t + i) * 24, horizon + 30 + i * 16, 300, 17, 0, 0, 7); ctx.fill();
    }
  }
  // rings, far to near
  for (let ahead = 4; ahead >= 0; ahead--) {
    const p = ringScreenPos(state, ahead);
    if (!p || p.r < 6) continue;
    const colour = p.ring.bonus ? '#5cff9d' : course.ring;
    drawRing(ctx, p.x, p.y, p.r, colour,
      ahead === 0 ? `RING ${state.ringIdx + 1}` : null,
      0.75 + 0.25 * Math.sin(t * 4));
  }
  // burst particles from the last ring
  state.particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.colour;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 7); ctx.fill();
  });
  ctx.globalAlpha = 1;
  // aircraft / cockpit
  const planeX = 640 + state.plane.x * 330;
  const planeY = 318 - state.plane.y * 120;
  if (state.camera === 'cockpit') {
    drawCockpit(ctx, state);
  } else if (state.shot === 'coast') {
    // contrails behind the side-profile plane
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5;
    [-14, 16].forEach((dy) => {
      ctx.beginPath(); ctx.moveTo(300, 292 + dy);
      ctx.quadraticCurveTo(150, 282 + dy * 2, -10, 262 + dy * 3); ctx.stroke();
    });
    drawSidePlane(ctx, 430, 292, 118, state.plane.bank, t);
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 6;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(planeX + side * 168, planeY + 14);
      ctx.quadraticCurveTo(planeX + side * 250, planeY + 66, planeX + side * 330, planeY + 128);
      ctx.stroke();
    });
    drawChasePlane(ctx, planeX, planeY, state.shot === 'landing' ? 118 : 176, state.plane.bank, t);
  }
  // weather overlays
  if (course.weather === 'rain') {
    ctx.strokeStyle = 'rgba(174,222,255,0.55)'; ctx.lineWidth = 1.8;
    RAIN.forEach((d) => {
      const y = state.frozen ? d.y : (d.y + t * d.v) % (H + 40);
      const x = d.x + y * 0.16;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); ctx.stroke();
    });
  } else if (course.weather === 'snow' || course.weather === 'ash') {
    ctx.fillStyle = course.weather === 'snow' ? 'rgba(255,255,255,0.9)' : 'rgba(210,200,200,0.7)';
    SNOW.forEach((d) => {
      const y = state.frozen ? d.y : (d.y + t * d.v) % (H + 20);
      const x = d.x + Math.sin(t * 2 + d.y) * 14;
      ctx.beginPath(); ctx.arc(x, y, d.r, 0, 7); ctx.fill();
    });
  }
  ctx.restore();
  // vignette
  const vg = ctx.createRadialGradient(640, 240, 380, 640, 240, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,6,18,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
