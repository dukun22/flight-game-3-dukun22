// The Aurora Post mail plane: big, outlined, lit — chase view, side view,
// and the cockpit panel with working gauges. All vector art, drawn live.
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function glowDot(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.fill();
}

// Chase view from behind-above: wingspan ~2*s, fuselage pointing away.
export function drawChasePlane(ctx, x, y, s, bank, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(bank); ctx.scale(1, 0.84);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(6, s * 0.52, s * 1.02, s * 0.16, 0, 0, 7); ctx.fill();
  // main wing with mail-red tips
  const wing = ctx.createLinearGradient(-s, 0, s, 0);
  wing.addColorStop(0, '#b81f2d'); wing.addColorStop(0.18, '#f4e8d8');
  wing.addColorStop(0.5, '#fff6e6'); wing.addColorStop(0.82, '#f4e8d8');
  wing.addColorStop(1, '#b81f2d');
  ctx.fillStyle = wing; ctx.strokeStyle = '#2a1420'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-s, s * 0.10); ctx.quadraticCurveTo(-s * 0.45, -s * 0.10, -s * 0.14, -s * 0.06);
  ctx.lineTo(s * 0.14, -s * 0.06); ctx.quadraticCurveTo(s * 0.45, -s * 0.10, s, s * 0.10);
  ctx.quadraticCurveTo(s * 0.5, s * 0.24, 0, s * 0.22);
  ctx.quadraticCurveTo(-s * 0.5, s * 0.24, -s, s * 0.10); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // wing stripes + roundels
  ctx.fillStyle = '#1d4e89';
  [-0.72, 0.72].forEach((f) => { ctx.beginPath(); ctx.arc(s * f, s * 0.06, s * 0.085, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(s * f, s * 0.06, s * 0.04, 0, 7); ctx.fill(); ctx.fillStyle = '#1d4e89'; });
  // tailplane + fin
  ctx.fillStyle = '#f4e8d8'; ctx.strokeStyle = '#2a1420';
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, s * 0.46); ctx.lineTo(0, s * 0.38); ctx.lineTo(s * 0.42, s * 0.46);
  ctx.lineTo(s * 0.36, s * 0.56); ctx.lineTo(-s * 0.36, s * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
  const fin = ctx.createLinearGradient(0, -s * 0.1, 0, s * 0.5);
  fin.addColorStop(0, '#d92b3a'); fin.addColorStop(1, '#8f1420');
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-s * 0.05, s * 0.52); ctx.quadraticCurveTo(-s * 0.02, s * 0.02, s * 0.10, -s * 0.16);
  ctx.quadraticCurveTo(s * 0.16, s * 0.18, s * 0.07, s * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.13}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.fillText('✉', s * 0.03, s * 0.20);
  // fuselage
  const fus = ctx.createLinearGradient(-s * 0.16, 0, s * 0.16, 0);
  fus.addColorStop(0, '#cbb99e'); fus.addColorStop(0.35, '#fff6e6');
  fus.addColorStop(0.65, '#f7ead2'); fus.addColorStop(1, '#b39a78');
  ctx.fillStyle = fus;
  ctx.beginPath();
  ctx.moveTo(-s * 0.15, s * 0.54);
  ctx.quadraticCurveTo(-s * 0.17, -s * 0.05, -s * 0.07, -s * 0.34);
  ctx.quadraticCurveTo(0, -s * 0.44, s * 0.07, -s * 0.34);
  ctx.quadraticCurveTo(s * 0.17, -s * 0.05, s * 0.15, s * 0.54);
  ctx.quadraticCurveTo(0, s * 0.62, -s * 0.15, s * 0.54); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // mail stripe + canopy
  ctx.fillStyle = '#d92b3a'; ctx.fillRect(-s * 0.155, s * 0.30, s * 0.31, s * 0.07);
  const can = ctx.createLinearGradient(0, -s * 0.36, 0, -s * 0.02);
  can.addColorStop(0, '#bfe9ff'); can.addColorStop(0.5, '#2a6ea8'); can.addColorStop(1, '#123a5e');
  ctx.fillStyle = can;
  ctx.beginPath(); ctx.ellipse(0, -s * 0.16, s * 0.085, s * 0.17, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2a1420'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-s * 0.03, -s * 0.24, s * 0.025, s * 0.07, -0.4, 0, 7); ctx.fill();
  // propeller blur at the nose
  ctx.strokeStyle = 'rgba(240,240,255,0.5)'; ctx.lineWidth = s * 0.035;
  ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.30, s * 0.045, Math.sin(t * 40) * 0.12, 0, 7); ctx.stroke();
  glowDot(ctx, -s, s * 0.10, 5, 'rgba(255,60,60,0.9)');
  glowDot(ctx, s, s * 0.10, 5, 'rgba(60,255,140,0.9)');
  glowDot(ctx, 0, s * 0.58, 4, 'rgba(255,255,255,0.9)');
  ctx.restore();
}

// Side profile for the coastal low pass, nose pointing right.
export function drawSidePlane(ctx, x, y, s, bank, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(bank * 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, s * 0.62, s * 1.15, s * 0.13, 0, 0, 7); ctx.fill();
  const fus = ctx.createLinearGradient(0, -s * 0.3, 0, s * 0.35);
  fus.addColorStop(0, '#fff6e6'); fus.addColorStop(0.55, '#f7ead2'); fus.addColorStop(1, '#c3a87f');
  ctx.fillStyle = fus; ctx.strokeStyle = '#2a1420'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-s * 1.15, -s * 0.02);
  ctx.quadraticCurveTo(-s * 0.5, -s * 0.30, s * 0.25, -s * 0.26);
  ctx.quadraticCurveTo(s * 0.95, -s * 0.20, s * 1.18, s * 0.02);
  ctx.quadraticCurveTo(s * 1.05, s * 0.24, s * 0.4, s * 0.30);
  ctx.quadraticCurveTo(-s * 0.5, s * 0.34, -s * 1.15, s * 0.14);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d92b3a';
  ctx.beginPath(); ctx.moveTo(-s * 1.12, s * 0.10); ctx.lineTo(s * 1.05, s * 0.06);
  ctx.lineTo(s * 0.95, s * 0.20); ctx.lineTo(-s * 1.08, s * 0.22); ctx.closePath(); ctx.fill();
  // tail fin + tailplane
  const fin = ctx.createLinearGradient(0, -s * 0.75, 0, 0);
  fin.addColorStop(0, '#d92b3a'); fin.addColorStop(1, '#8f1420');
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-s * 1.18, -s * 0.02); ctx.quadraticCurveTo(-s * 1.22, -s * 0.62, -s * 0.92, -s * 0.72);
  ctx.quadraticCurveTo(-s * 0.78, -s * 0.30, -s * 0.72, -s * 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.22}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.fillText('✉', -s * 0.97, -s * 0.34);
  ctx.fillStyle = '#f4e8d8';
  ctx.beginPath(); ctx.moveTo(-s * 1.2, s * 0.12); ctx.lineTo(-s * 0.78, s * 0.30);
  ctx.lineTo(-s * 0.92, s * 0.40); ctx.lineTo(-s * 1.24, s * 0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
  // main wing (near, angled down toward viewer)
  const wing = ctx.createLinearGradient(0, 0, 0, s * 0.8);
  wing.addColorStop(0, '#fff6e6'); wing.addColorStop(1, '#d8c3a0');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, s * 0.10); ctx.lineTo(s * 0.42, s * 0.06);
  ctx.lineTo(s * 0.78, s * 0.72); ctx.lineTo(s * 0.30, s * 0.78);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b81f2d'; ctx.beginPath();
  ctx.moveTo(s * 0.62, s * 0.55); ctx.lineTo(s * 0.78, s * 0.72); ctx.lineTo(s * 0.30, s * 0.78);
  ctx.lineTo(s * 0.38, s * 0.60); ctx.closePath(); ctx.fill();
  // canopy + windows
  const can = ctx.createLinearGradient(0, -s * 0.42, 0, -s * 0.05);
  can.addColorStop(0, '#bfe9ff'); can.addColorStop(1, '#1d4e89');
  ctx.fillStyle = can;
  ctx.beginPath();
  ctx.moveTo(s * 0.18, -s * 0.24); ctx.quadraticCurveTo(s * 0.42, -s * 0.46, s * 0.68, -s * 0.26);
  ctx.lineTo(s * 0.70, -s * 0.14); ctx.lineTo(s * 0.20, -s * 0.14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1d4e89';
  [-0.42, -0.12].forEach((f) => { rr(ctx, s * f, -s * 0.16, s * 0.17, s * 0.15, 5); ctx.fill(); });
  ctx.fillStyle = '#2a1420'; ctx.font = `900 ${s * 0.15}px Georgia, serif`;
  ctx.fillText('AURORA POST', -s * 0.02, s * 0.02);
  // prop blur + spinner
  ctx.strokeStyle = 'rgba(240,240,255,0.55)'; ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.ellipse(s * 1.24, s * 0.0, s * 0.05, s * 0.52, Math.sin(t * 40) * 0.08, 0, 7); ctx.stroke();
  ctx.fillStyle = '#d92b3a'; ctx.beginPath(); ctx.arc(s * 1.2, 0, s * 0.07, 0, 7); ctx.fill(); ctx.stroke();
  glowDot(ctx, s * 0.72, s * 0.74, 5, 'rgba(60,255,140,0.9)');
  glowDot(ctx, -s * 1.2, -s * 0.02, 4, 'rgba(255,255,255,0.9)');
  ctx.restore();
}

function gauge(ctx, x, y, r, label, value, frac, colour) {
  ctx.fillStyle = '#0b1220'; ctx.strokeStyle = '#c8a24d'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.strokeStyle = i % 5 === 0 ? '#ffd34d' : '#8fa3bf'; ctx.lineWidth = i % 5 === 0 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78);
    ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke();
  }
  const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = colour; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); ctx.stroke();
  ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8f2ff'; ctx.textAlign = 'center';
  ctx.font = `800 ${Math.max(13, r * 0.34)}px Verdana, sans-serif`;
  ctx.fillText(value, x, y + r * 0.52);
  ctx.fillStyle = '#9fc3e8'; ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText(label, x, y - r - 7);
}

// Cockpit: windshield pillars, lit panel, yoke, throttle, radio stack.
export function drawCockpit(ctx, state) {
  const W = 1280, H = 480;
  ctx.fillStyle = '#10151f';
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 300); ctx.quadraticCurveTo(W / 2, 252, W, 300);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  const panel = ctx.createLinearGradient(0, 290, 0, H);
  panel.addColorStop(0, '#232c3d'); panel.addColorStop(1, '#0d1119');
  ctx.fillStyle = panel;
  ctx.beginPath(); ctx.moveTo(30, H); ctx.lineTo(70, 322); ctx.quadraticCurveTo(W / 2, 282, W - 70, 322);
  ctx.lineTo(W - 30, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c8a24d'; ctx.lineWidth = 2; ctx.stroke();
  // pillars
  ctx.fillStyle = '#141a26';
  [[0, 0, 150, 0, 300, 330, 60, 480, 0, 480], [W, 0, W - 150, 0, W - 300, 330, W - 60, 480, W, 480]].forEach((p) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath(); ctx.fill();
  });
  ctx.fillStyle = 'rgba(191,233,255,0.10)';
  ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(430, 0); ctx.lineTo(330, 320); ctx.lineTo(190, 320); ctx.closePath(); ctx.fill();
  // gauges
  gauge(ctx, 368, 392, 56, 'ALT FT', String(Math.round(state.alt)), state.alt / 6000, '#5cff9d');
  gauge(ctx, 514, 392, 56, 'SPEED KT', String(Math.round(state.speed)), state.speed / 240, '#ffd34d');
  gauge(ctx, 660, 392, 56, 'HDG DEG', String(Math.round(state.heading)).padStart(3, '0'), state.heading / 360, '#7ad7ff');
  gauge(ctx, 806, 392, 56, 'FUEL %', String(Math.round(state.fuel)), state.fuel / 100, state.fuel < 25 ? '#ff5c5c' : '#ffb35c');
  // warning lamps
  [['MAIL', '#5cff9d'], ['RING', '#ffd34d'], ['ICE', state.hull < 60 ? '#ff5c5c' : '#33475e']].forEach(([label, c], i) => {
    const x = 142 + i * 60, y = 352;
    ctx.fillStyle = '#0b1220'; rr(ctx, x - 27, y - 16, 54, 32, 6); ctx.fill();
    ctx.strokeStyle = '#c8a24d'; ctx.lineWidth = 1.5; ctx.stroke();
    glowDot(ctx, x, y - 4, 4, c);
    ctx.fillStyle = '#e8f2ff'; ctx.font = '800 13px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 13);
  });
  // radio stack
  ctx.fillStyle = '#0b1220'; rr(ctx, 918, 330, 190, 118, 8); ctx.fill();
  ctx.strokeStyle = '#c8a24d'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#5cff9d'; ctx.font = '800 24px "Courier New", monospace'; ctx.textAlign = 'left';
  ctx.fillText('118.70', 938, 364);
  ctx.fillStyle = '#ffd34d'; ctx.fillText('121.50', 938, 396);
  ctx.fillStyle = '#9fc3e8'; ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('TOWER   GUARD', 938, 422);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#33475e' : '#c8a24d'; ctx.beginPath(); ctx.arc(948 + i * 38, 436, 7, 0, 7); ctx.fill(); }
  // yoke
  ctx.save(); ctx.translate(560, 462); ctx.rotate(state.plane.bank * 0.7);
  ctx.strokeStyle = '#05080f'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(0, 26, 62, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.strokeStyle = '#3a465c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 26, 62, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.fillStyle = '#d92b3a'; ctx.beginPath(); ctx.arc(0, -34, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('✉', 0, -29);
  ctx.restore();
  // throttle quadrant
  ctx.fillStyle = '#0b1220'; rr(ctx, 1140, 348, 84, 112, 8); ctx.fill();
  ctx.strokeStyle = '#c8a24d'; ctx.stroke();
  ctx.strokeStyle = '#8fa3bf'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1182, 442); ctx.lineTo(1182, 366); ctx.stroke();
  const ty = 442 - state.throttle * 70;
  ctx.fillStyle = '#d92b3a'; rr(ctx, 1162, ty - 11, 40, 22, 7); ctx.fill();
  ctx.fillStyle = '#e8f2ff'; ctx.font = '800 13px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THR', 1182, 360);
}
