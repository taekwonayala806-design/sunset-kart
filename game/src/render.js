// Sunset Kart — renderer: gradient sunset sky, sea, mountains, pseudo-3D road,
// roadside sprites, item boxes, HUD (lap, position, speed, minimap, standings).
'use strict';
const W = 1280, H = 720;
function poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath(); ctx.fill();
}
function drawSky(ctx, skyOff, hillOff) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, '#2b1055'); g.addColorStop(0.45, '#7597de');
  g.addColorStop(0.72, '#ff7e5f'); g.addColorStop(1, '#feb47b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun with retro stripes
  const sx = W * 0.5 - skyOff * 0.3, sy = H * 0.46, sr = 120;
  const sg = ctx.createLinearGradient(0, sy - sr, 0, sy + sr);
  sg.addColorStop(0, '#ffe45e'); sg.addColorStop(1, '#ff4d6d');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(43,16,85,.55)';
  for (let i = 0; i < 5; i++) ctx.fillRect(sx - sr, sy + 18 + i * 22, sr * 2, 5 + i * 2);
  // stars up top
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 60; i++) {
    const x = ((i * 173.3 - skyOff * 0.5) % W + W) % W, y = (i * 61.7) % (H * 0.3);
    ctx.fillRect(x, y, 2, 2);
  }
  // mountains (two parallax ridges)
  ridge(ctx, hillOff * 0.6, H * 0.52, 90, '#4a2a6e', 0.011);
  ridge(ctx, hillOff, H * 0.56, 60, '#33194f', 0.017);
  // sea band with sparkle
  const sea = ctx.createLinearGradient(0, H * 0.55, 0, H * 0.66);
  sea.addColorStop(0, '#ff9e7d'); sea.addColorStop(1, '#4361ee');
  ctx.fillStyle = sea; ctx.fillRect(0, H * 0.555, W, H * 0.09);
  ctx.fillStyle = 'rgba(255,240,200,.75)';
  for (let i = 0; i < 40; i++) {
    const x = ((i * 211.7 - hillOff * 1.4) % W + W) % W;
    ctx.fillRect(x, H * 0.565 + (i % 5) * 12, 26 - (i % 5) * 3, 2.5);
  }
}
function ridge(ctx, off, base, amp, color, freq) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, base);
  for (let x = 0; x <= W; x += 16) {
    const y = base - Math.abs(Math.sin((x + off) * freq)) * amp - Math.sin((x + off) * freq * 2.7) * amp * 0.3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, base + 40); ctx.lineTo(0, base + 40); ctx.closePath(); ctx.fill();
}
function project(p, camX, camY, camZ) {
  p.camera.x = (p.world.x || 0) - camX;
  p.camera.y = p.world.y - camY;
  p.camera.z = p.world.z - camZ;
  p.screen.scale = CAM_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(W / 2 + p.screen.scale * p.camera.x * W / 2);
  p.screen.y = Math.round(H / 2 - p.screen.scale * p.camera.y * H / 2);
  p.screen.w = Math.round(p.screen.scale * ROAD_W * W / 2);
}
function drawSegment(ctx, x1, y1, w1, x2, y2, w2, color, boost, finish) {
  const r1 = w1 / 6, r2 = w2 / 6, l1 = w1 / 32, l2 = w2 / 32;
  ctx.fillStyle = color ? '#f7c873' : '#eebd63';            // sand
  ctx.fillRect(0, y2, W, y1 - y2);
  poly(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, color ? '#ff4d6d' : '#ffffff');
  poly(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, color ? '#ff4d6d' : '#ffffff');
  poly(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, color ? '#4a4460' : '#554e6e');
  if (finish) { // chequered start/finish
    for (let i = 0; i < 8; i++) {
      const a1 = x1 - w1 + (2 * w1 * i / 8), a2 = x1 - w1 + (2 * w1 * (i + 1) / 8);
      const b1 = x2 - w2 + (2 * w2 * i / 8), b2 = x2 - w2 + (2 * w2 * (i + 1) / 8);
      poly(ctx, a1, y1, a2, y1, b2, y2, b1, y2, i % 2 ? '#14101f' : '#ffffff');
    }
  } else if (boost) {
    poly(ctx, x1 - w1 * 0.7, y1, x1 + w1 * 0.7, y1, x2 + w2 * 0.7, y2, x2 - w2 * 0.7, y2, '#00e5ff');
    poly(ctx, x1 - w1 * 0.45, y1, x1, y1, x2, y2, x2 - w2 * 0.45, y2, '#b3f6ff');
  } else if (color) {
    poly(ctx, x1 - l1, y1, x1 + l1, y1, x2 + l2, y2, x2 - l2, y2, 'rgba(255,255,255,.85)');
    poly(ctx, x1 - w1 * 0.55 - l1, y1, x1 - w1 * 0.55 + l1, y1, x2 - w2 * 0.55 + l2, y2, x2 - w2 * 0.55 - l2, y2, 'rgba(255,228,94,.8)');
    poly(ctx, x1 + w1 * 0.55 - l1, y1, x1 + w1 * 0.55 + l1, y1, x2 + w2 * 0.55 + l2, y2, x2 + w2 * 0.55 - l2, y2, 'rgba(255,228,94,.8)');
  }
}
function drawSprite(ctx, kind, x, y, scale, text) {
  const s = scale * W / 2;
  if (s < 2) return;
  ctx.save(); ctx.translate(x, y);
  if (kind === 'palm') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = Math.max(1, s * 0.05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.12, -s * 0.7, s * 0.3, -s * 1.25); ctx.stroke();
    ctx.strokeStyle = '#1d9e6c'; ctx.lineWidth = Math.max(1, s * 0.045);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.05 + i * 0.15);
      ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 1.25);
      ctx.quadraticCurveTo(s * 0.3 + Math.cos(a) * s * 0.55, -s * 1.25 - Math.sin(a) * s * 0.4,
        s * 0.3 + Math.cos(a) * s * 0.85, -s * 1.25 - Math.sin(a) * s * 0.28 + s * 0.22); ctx.stroke();
    }
    ctx.fillStyle = '#5b3a1a';
    ctx.beginPath(); ctx.arc(s * 0.24, -s * 1.18, s * 0.07, 0, 7); ctx.arc(s * 0.37, -s * 1.16, s * 0.06, 0, 7); ctx.fill();
  } else if (kind === 'lamp') {
    ctx.fillStyle = '#2c2140'; ctx.fillRect(-s * 0.02, -s * 1.5, s * 0.04, s * 1.5);
    const g = ctx.createRadialGradient(0, -s * 1.55, 0, 0, -s * 1.55, s * 0.34);
    g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -s * 1.55, s * 0.34, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(0, -s * 1.55, s * 0.07, 0, 7); ctx.fill();
  } else if (kind === 'sign') {
    ctx.fillStyle = '#2c2140'; ctx.fillRect(-s * 0.03, -s * 0.9, s * 0.06, s * 0.9);
    ctx.fillStyle = '#1b1030'; roundRect(ctx, -s * 0.85, -s * 1.55, s * 1.7, s * 0.68, s * 0.08); ctx.fill();
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = Math.max(1, s * 0.03); ctx.stroke();
    ctx.fillStyle = '#7df9ff'; ctx.font = `bold ${Math.max(6, s * 0.34)}px Verdana`;
    ctx.textAlign = 'center'; ctx.fillText(text || 'TURBO!', 0, -s * 1.08);
  } else if (kind === 'rock') {
    ctx.fillStyle = '#6b5b7e'; ctx.beginPath();
    ctx.moveTo(-s * 0.6, 0); ctx.lineTo(-s * 0.3, -s * 0.55); ctx.lineTo(s * 0.15, -s * 0.8);
    ctx.lineTo(s * 0.6, -s * 0.3); ctx.lineTo(s * 0.65, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d7aa8'; ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.55); ctx.lineTo(s * 0.15, -s * 0.8); ctx.lineTo(s * 0.2, -s * 0.2);
    ctx.lineTo(-s * 0.1, -s * 0.15); ctx.closePath(); ctx.fill();
  } else if (kind === 'umbrella') {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.1, -s * 0.95); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#ff4d6d' : '#ffffff'; ctx.beginPath();
      ctx.moveTo(s * 0.1, -s * 0.95);
      ctx.arc(s * 0.1, -s * 0.95, s * 0.75, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6);
      ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'gantry') {
    ctx.fillStyle = '#241539';
    ctx.fillRect(-s * 1.25, -s * 2.1, s * 0.1, s * 2.1);
    ctx.fillRect(s * 1.15, -s * 2.1, s * 0.1, s * 2.1);
    ctx.fillStyle = '#1b1030'; roundRect(ctx, -s * 1.3, -s * 2.45, s * 2.6, s * 0.42, s * 0.06); ctx.fill();
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#14101f'; ctx.fillRect(-s * 1.3 + i * s * 0.1625, -s * 2.45, s * 0.1625, s * 0.1); }
    ctx.fillStyle = '#ffe45e'; ctx.font = `bold ${Math.max(6, s * 0.26)}px Verdana`; ctx.textAlign = 'center';
    ctx.fillText('★ SUNSET GRAND PRIX ★', 0, -s * 2.12);
  }
  ctx.restore();
}
function drawItemBox(ctx, x, y, scale, t) {
  const s = scale * W / 2; if (s < 3) return;
  const bob = Math.sin(t * 4 + x) * s * 0.08, sz = s * 0.34;
  ctx.save(); ctx.translate(x, y - s * 0.42 + bob); ctx.rotate(Math.sin(t * 2.4) * 0.18);
  const g = ctx.createLinearGradient(-sz, -sz, sz, sz);
  g.addColorStop(0, '#7df9ff'); g.addColorStop(0.5, '#4361ee'); g.addColorStop(1, '#ff4d6d');
  ctx.fillStyle = g; roundRect(ctx, -sz, -sz, sz * 2, sz * 2, sz * 0.25); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1, sz * 0.09); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = `bold ${sz * 1.25}px Verdana`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, sz * 0.06);
  ctx.restore();
}
