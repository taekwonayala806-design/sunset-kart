// Sunset Kart — kart drawing (canvas vector art, rear 3/4 view) + AI rivals.
'use strict';
const RIVALS = [
  { name: 'MIO',  body: '#ff4d6d', suit: '#ffe45e', helmet: '#ff8fab', skill: 0.97 },
  { name: 'KAI',  body: '#00c2a8', suit: '#083b4c', helmet: '#7bf1d3', skill: 0.99 },
  { name: 'ZED',  body: '#7b2ff7', suit: '#f7f7ff', helmet: '#c77dff', skill: 1.0 },
  { name: 'PIP',  body: '#ffb703', suit: '#023047', helmet: '#ffd60a', skill: 0.95 },
  { name: 'RUE',  body: '#4361ee', suit: '#ffbe0b', helmet: '#90e0ef', skill: 0.98 },
  { name: 'NOA',  body: '#ef476f', suit: '#06d6a0', helmet: '#ffffff', skill: 0.96 },
  { name: 'JUN',  body: '#2ec4b6', suit: '#e71d36', helmet: '#fdfffc', skill: 0.94 },
];
const PLAYER = { name: 'YOU', body: '#ff7b00', suit: '#14213d', helmet: '#ffd60a', skill: 1 };

function drawKart(ctx, x, y, scale, c, steer, bounce, boost) {
  const w = 190 * scale, h = 150 * scale;
  if (w < 4) return;
  ctx.save(); ctx.translate(x, y + bounce * scale);
  // shadow
  ctx.fillStyle = 'rgba(20,5,40,.35)';
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.55, h * 0.10, 0, 0, 7); ctx.fill();
  // boost flames
  if (boost) for (const s of [-1, 1]) {
    const fx = s * w * 0.20, fl = h * (0.55 + Math.random() * 0.35);
    const g = ctx.createLinearGradient(0, -h * 0.16, 0, -h * 0.16 + fl);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, '#ff8500'); g.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(fx - w * 0.07, -h * 0.18); ctx.lineTo(fx + w * 0.07, -h * 0.18); ctx.lineTo(fx, -h * 0.16 + fl); ctx.closePath(); ctx.fill();
  }
  // rear wheels
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#16121f';
    roundRect(ctx, s * w * 0.46 - w * 0.11, -h * 0.34, w * 0.22, h * 0.34, w * 0.07); ctx.fill();
    ctx.fillStyle = '#e9e4f5';
    ctx.beginPath(); ctx.ellipse(s * w * 0.46, -h * 0.17, w * 0.055, h * 0.085, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.body;
    ctx.beginPath(); ctx.ellipse(s * w * 0.46, -h * 0.17, w * 0.028, h * 0.045, 0, 0, 7); ctx.fill();
  }
  // body / rear wing
  ctx.fillStyle = shade(c.body, -28);
  roundRect(ctx, -w * 0.42, -h * 0.52, w * 0.84, h * 0.20, w * 0.06); ctx.fill();
  ctx.fillStyle = c.body;
  roundRect(ctx, -w * 0.40, -h * 0.50, w * 0.80, h * 0.34, w * 0.09); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  roundRect(ctx, -w * 0.40, -h * 0.50, w * 0.80, h * 0.07, w * 0.03); ctx.fill();
  // exhausts
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#3a3348'; ctx.beginPath();
    ctx.ellipse(s * w * 0.20, -h * 0.20, w * 0.075, h * 0.055, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0d0a14'; ctx.beginPath();
    ctx.ellipse(s * w * 0.20, -h * 0.20, w * 0.045, h * 0.033, 0, 0, 7); ctx.fill();
  }
  // driver torso + arms to wheel
  ctx.fillStyle = c.suit;
  roundRect(ctx, -w * 0.19, -h * 0.86, w * 0.38, h * 0.42, w * 0.12); ctx.fill();
  ctx.strokeStyle = c.suit; ctx.lineWidth = w * 0.09; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * w * 0.17, -h * 0.78);
    ctx.lineTo(s * w * 0.26 + steer * w * 0.05, -h * 0.58); ctx.stroke();
  }
  // steering wheel
  ctx.strokeStyle = '#221a33'; ctx.lineWidth = w * 0.045;
  ctx.beginPath(); ctx.ellipse(steer * w * 0.05, -h * 0.58, w * 0.17, h * 0.10, 0, 0, 7); ctx.stroke();
  // helmet
  const hx = steer * w * 0.07;
  ctx.fillStyle = c.helmet;
  ctx.beginPath(); ctx.arc(hx, -h * 0.94, w * 0.155, 0, 7); ctx.fill();
  ctx.fillStyle = c.body;
  ctx.beginPath(); ctx.arc(hx, -h * 0.94, w * 0.155, Math.PI * 1.15, Math.PI * 1.85); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  roundRect(ctx, hx - w * 0.028, -h * 1.095, w * 0.056, h * 0.155, w * 0.025); ctx.fill();
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
