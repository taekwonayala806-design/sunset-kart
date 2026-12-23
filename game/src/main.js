// Sunset Kart — Neon Coast Grand Prix. Complete kart racer: title grid,
// countdown, 3 laps vs 7 AI rivals, item boxes (boost / shield / banana),
// drift boost, boost pads, off-road slowdown, standings, finish podium.
'use strict';
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
buildTrack();
const TOTAL_LAPS = 3, MAX_SPEED = SEG_LEN * 60;
const keys = {};
let state = 'title';           // title | count | race | finish
let countT = 0, raceT = 0, msg = '', msgT = 0, shake = 0;
let skyOff = 0, hillOff = 0;

const player = { z: 0, x: 0, speed: 0, lap: 1, item: null, boostT: 0, shieldT: 0, spinT: 0, finished: 0, best: 0, lapStart: 0 };
let rivals = [];
function resetRace() {
  player.z = 0; player.x = -0.35; player.speed = 0; player.lap = 1;
  player.item = null; player.boostT = 0; player.shieldT = 0; player.spinT = 0;
  player.finished = 0; player.best = 0; player.lapStart = 0;
  rivals = RIVALS.map((r, i) => ({
    ...r, z: (i + 1) * SEG_LEN * 1.6, x: (i % 2 ? 0.45 : -0.45) + (i % 3) * 0.12,
    speed: 0, lap: 1, wob: Math.random() * 9, spinT: 0, finished: 0,
  }));
  for (const s of segments) for (const it of s.items) it.taken = false;
  raceT = 0;
}
resetRace();

addEventListener('keydown', e => {
  keys[e.key] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  if (e.key === 'Enter' && (state === 'title' || state === 'finish')) { resetRace(); state = 'count'; countT = 3.6; }
  if (e.key === ' ' && state === 'race') useItem();
});
addEventListener('keyup', e => keys[e.key] = false);
cv.addEventListener('click', () => { if (state === 'title' || state === 'finish') { resetRace(); state = 'count'; countT = 3.6; } });

function useItem() {
  if (!player.item) return;
  if (player.item === 'BOOST') { player.boostT = 2.2; say('TURBO BOOST!'); }
  if (player.item === 'SHIELD') { player.shieldT = 6; say('SHIELD UP!'); }
  if (player.item === 'BANANA') {
    const behind = rivals.filter(r => !r.finished && progress(r) < progress(player))
      .sort((a, b) => progress(b) - progress(a))[0];
    if (behind) { behind.spinT = 1.6; say('BANANA HIT ' + behind.name + '!'); }
    else say('BANANA DROPPED!');
  }
  player.item = null;
}
function say(t) { msg = t; msgT = 2; }
function progress(k) { return (k.lap - 1) * TRACK_LEN() + k.z; }
function standings() {
  return [{ ...PLAYER, p: progress(player), you: true },
    ...rivals.map(r => ({ ...r, p: progress(r) }))].sort((a, b) => b.p - a.p);
}
function fmt(t) { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + s.toFixed(2).padStart(5, '0'); }

let audio = null;
function beep(f, d, type, vol) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type || 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(vol || 0.05, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d);
  } catch (e) { /* silent */ }
}

function update(dt) {
  if (msgT > 0) msgT -= dt;
  if (state === 'count') {
    const before = Math.ceil(countT);
    countT -= dt;
    if (Math.ceil(countT) !== before && countT > 0) beep(440, 0.15);
    if (countT <= 0) { state = 'race'; say('GO!'); beep(880, 0.4, 'square', 0.08); }
    return;
  }
  if (state !== 'race') return;
  raceT += dt;
  const seg = findSegment(player.z);
  const speedPct = player.speed / MAX_SPEED;
  const dx = dt * 2.2 * Math.min(1, speedPct + 0.25);
  const steer = (keys.ArrowLeft ? -1 : 0) + (keys.ArrowRight ? 1 : 0);
  if (player.spinT > 0) { player.spinT -= dt; player.speed = Math.max(0, player.speed - MAX_SPEED * dt * 1.4); }
  else {
    player.x += steer * dx;
    player.x -= dx * speedPct * seg.curve * 0.32;   // centrifugal push
    const boosting = player.boostT > 0;
    if (boosting) player.boostT -= dt;
    const top = MAX_SPEED * (boosting ? 1.45 : 1);
    if (keys.ArrowUp) player.speed += MAX_SPEED * dt * (boosting ? 0.85 : 0.42);
    else player.speed -= MAX_SPEED * dt * 0.35;
    if (keys.ArrowDown) player.speed -= MAX_SPEED * dt * 1.1;
    if (keys.Shift && steer !== 0 && speedPct > 0.55) {  // drift: hold to charge a mini-turbo
      player.boostT = Math.max(player.boostT, 0.55);
      if (Math.random() < 0.3) beep(300 + Math.random() * 200, 0.05, 'sawtooth', 0.015);
    }
    if (Math.abs(player.x) > 1 && player.speed > MAX_SPEED * 0.32)  // sand slows you
      player.speed -= MAX_SPEED * dt * 1.5;
    player.speed = Math.max(0, Math.min(top, player.speed));
  }
  player.x = Math.max(-2.4, Math.min(2.4, player.x));
  const oldZ = player.z;
  player.z += player.speed * dt;
  skyOff += seg.curve * speedPct * dt * 60;
  hillOff += seg.curve * speedPct * dt * 110;
  if (seg.boost && Math.abs(player.x) < 0.8 && player.speed > 0) {
    if (player.boostT < 1.2) { player.boostT = 1.2; beep(1200, 0.2, 'sawtooth', 0.04); }
  }
  for (const it of seg.items) {
    if (!it.taken && Math.abs(player.x - it.offset) < 0.34 && !player.item) {
      it.taken = true;
      player.item = ['BOOST', 'SHIELD', 'BANANA'][Math.floor(Math.random() * 3)];
      say('ITEM: ' + player.item + '  (SPACE)'); beep(990, 0.18, 'triangle', 0.07);
    }
  }
  if (player.z >= TRACK_LEN()) {
    player.z -= TRACK_LEN();
    const lapTime = raceT - player.lapStart; player.lapStart = raceT;
    if (player.lap >= 1 && (!player.best || lapTime < player.best)) player.best = lapTime;
    player.lap++;
    if (player.lap > TOTAL_LAPS) {
      player.finished = raceT; state = 'finish'; beep(784, 0.5, 'triangle', 0.08);
    } else say(player.lap === TOTAL_LAPS ? 'FINAL LAP!' : 'LAP ' + player.lap + ' / ' + TOTAL_LAPS);
  }
  // rivals
  for (const r of rivals) {
    if (r.finished) continue;
    if (r.spinT > 0) { r.spinT -= dt; r.speed = Math.max(0, r.speed - MAX_SPEED * dt); }
    else {
      const rseg = findSegment(r.z);
      const rubber = progress(r) < progress(player) - TRACK_LEN() * 0.25 ? 1.05
        : progress(r) > progress(player) + TRACK_LEN() * 0.25 ? 0.95 : 1;
      const target = MAX_SPEED * 0.93 * r.skill * rubber * (1 - Math.min(0.22, Math.abs(rseg.curve) * 0.035));
      r.speed += Math.sign(target - r.speed) * MAX_SPEED * dt * 0.35;
      r.wob += dt;
      const lane = Math.sin(r.wob * 0.7) * 0.55 - rseg.curve * 0.06;
      r.x += (lane - r.x) * dt * 0.8;
    }
    r.z += r.speed * dt;
    if (r.z >= TRACK_LEN()) { r.z -= TRACK_LEN(); r.lap++; if (r.lap > TOTAL_LAPS) r.finished = raceT; }
    // bump player
    if (Math.abs(progress(r) - progress(player)) < SEG_LEN * 0.9 && Math.abs(r.x - player.x) < 0.32) {
      if (player.shieldT > 0) { r.spinT = Math.max(r.spinT, 1.2); }
      else if (player.speed > r.speed) { player.speed = r.speed * 0.92; shake = 0.25; }
    }
  }
  if (player.shieldT > 0) player.shieldT -= dt;
  if (shake > 0) shake -= dt;
}

function render() {
  drawSky(ctx, skyOff, hillOff);
  const base = findSegment(player.z);
  const basePct = (player.z % SEG_LEN) / SEG_LEN;
  const playerSeg = findSegment(player.z + CAM_H * CAM_DEPTH);
  const playerPct = ((player.z + CAM_H * CAM_DEPTH) % SEG_LEN) / SEG_LEN;
  const playerY = playerSeg.p1.world.y + (playerSeg.p2.world.y - playerSeg.p1.world.y) * playerPct;
  let maxY = H, x = 0, ddx = -(base.curve * basePct);
  const drawn = [];
  for (let n = 0; n < DRAW_DIST; n++) {
    const seg = segments[(base.index + n) % segments.length];
    seg.looped = seg.index < base.index;
    seg.fog = Math.exp(-FOG_D * n / DRAW_DIST);
    seg.clip = maxY;
    const camZ = player.z - (seg.looped ? TRACK_LEN() : 0);
    project(seg.p1, player.x * ROAD_W - x, playerY + CAM_H, camZ);
    project(seg.p2, player.x * ROAD_W - x - ddx, playerY + CAM_H, camZ);
    x += ddx; ddx += seg.curve;
    if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxY) continue;
    drawSegment(ctx, seg.p1.screen.x, seg.p1.screen.y, seg.p1.screen.w,
      seg.p2.screen.x, seg.p2.screen.y, seg.p2.screen.w,
      seg.color, seg.boost, seg.index < 3);
    maxY = seg.p1.screen.y;
    drawn.push(seg);
  }
  // sprites, items, rivals far -> near
  for (let n = drawn.length - 1; n >= 0; n--) {
    const seg = drawn[n];
    for (const sp of seg.sprites) {
      const sx = seg.p1.screen.x + seg.p1.screen.scale * sp.offset * ROAD_W * W / 2;
      drawSprite(ctx, sp.kind, sx, seg.p1.screen.y, seg.p1.screen.scale, sp.text);
    }
    for (const it of seg.items) if (!it.taken) {
      const sx = seg.p1.screen.x + seg.p1.screen.scale * it.offset * ROAD_W * W / 2;
      drawItemBox(ctx, sx, seg.p1.screen.y, seg.p1.screen.scale, raceT);
    }
    for (const r of rivals) {
      if (findSegment(r.z) !== seg) continue;
      const pct = (r.z % SEG_LEN) / SEG_LEN;
      const scale = seg.p1.screen.scale + (seg.p2.screen.scale - seg.p1.screen.scale) * pct;
      const sx = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * pct
        + scale * r.x * ROAD_W * W / 2;
      const sy = seg.p1.screen.y + (seg.p2.screen.y - seg.p1.screen.y) * pct;
      if (sy > 0 && sy < H + 60) {
        drawKart(ctx, sx, sy, scale * ROAD_W * W / 2 * 0.34 / 190, r, Math.sin(r.wob) * 0.4,
          Math.abs(Math.sin(raceT * 18 + r.wob)) * 3, r.spinT > 0);
        if (scale * W > 60) {
          ctx.fillStyle = 'rgba(20,8,40,.65)';
          const tw = ctx.measureText(r.name).width;
          ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
          roundRect(ctx, sx - 26, sy - scale * W * 0.42 - 22, 52, 20, 6); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillText(r.name, sx, sy - scale * W * 0.42 - 7);
        }
      }
    }
    // fog
    if (seg.fog < 0.98) {
      ctx.fillStyle = `rgba(255,158,125,${(1 - seg.fog) * 0.55})`;
      ctx.fillRect(0, seg.p2.screen.y, W, seg.p1.screen.y - seg.p2.screen.y);
    }
  }
  // player kart
  const steer = (keys.ArrowLeft ? -1 : 0) + (keys.ArrowRight ? 1 : 0);
  const bounce = player.speed > 0 ? Math.abs(Math.sin(raceT * 22)) * 4 : 0;
  const shx = shake > 0 ? (Math.random() - 0.5) * 10 : 0;
  if (player.shieldT > 0) {
    ctx.strokeStyle = 'rgba(125,249,255,.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(W / 2 + shx, H - 105, 150, 105, 0, 0, 7); ctx.stroke();
  }
  drawKart(ctx, W / 2 + shx, H - 28, 1.55, PLAYER, steer, bounce, player.boostT > 0);
  drawHUD();
  if (state === 'title') drawTitle();
  if (state === 'count') {
    ctx.fillStyle = 'rgba(20,8,40,.35)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe45e'; ctx.font = 'bold 170px Verdana'; ctx.textAlign = 'center';
    ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 10;
    const n = Math.max(1, Math.ceil(countT));
    ctx.strokeText(n, W / 2, H / 2 + 40); ctx.fillText(n, W / 2, H / 2 + 40);
  }
  if (state === 'finish') drawFinish();
}
function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(24,10,48,.72)'; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,228,94,.7)'; ctx.lineWidth = 2; ctx.stroke();
}
function drawHUD() {
  const st = standings();
  const pos = st.findIndex(s => s.you) + 1;
  panel(24, 24, 250, 118);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe45e'; ctx.font = 'bold 44px Verdana';
  ctx.fillText('LAP ' + Math.min(player.lap, TOTAL_LAPS) + '/' + TOTAL_LAPS, 44, 76);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Verdana';
  ctx.fillText('TIME ' + fmt(raceT), 44, 112);
  if (player.best) { ctx.font = '18px Verdana'; ctx.fillStyle = '#b79ce0'; ctx.fillText('BEST ' + fmt(player.best), 44, 136); }
  panel(W - 274, 24, 250, 118);
  ctx.textAlign = 'right'; ctx.fillStyle = '#7df9ff'; ctx.font = 'bold 58px Verdana';
  ctx.fillText(pos + (pos === 1 ? 'st' : pos === 2 ? 'nd' : pos === 3 ? 'rd' : 'th'), W - 44, 88);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Verdana';
  ctx.fillText(Math.round(player.speed / MAX_SPEED * 182) + ' km/h', W - 44, 126);
  // item slot
  panel(24, H - 128, 104, 104);
  ctx.textAlign = 'center';
  if (player.item) {
    ctx.font = '52px Verdana';
    ctx.fillText(player.item === 'BOOST' ? '🚀' : player.item === 'SHIELD' ? '🛡️' : '🍌', 76, H - 62);
    ctx.fillStyle = '#ffe45e'; ctx.font = 'bold 15px Verdana'; ctx.fillText(player.item, 76, H - 36);
  } else { ctx.fillStyle = '#8d7aa8'; ctx.font = 'bold 34px Verdana'; ctx.fillText('?', 76, H - 62); }
  // standings mini
  panel(W - 214, H - 268, 190, 244);
  ctx.textAlign = 'left'; ctx.font = 'bold 19px Verdana';
  st.forEach((s, i) => {
    ctx.fillStyle = s.body; ctx.fillRect(W - 196, H - 246 + i * 28, 16, 16);
    ctx.fillStyle = s.you ? '#ffe45e' : '#ffffff';
    ctx.fillText((i + 1) + '. ' + s.name, W - 172, H - 232 + i * 28);
  });
  // progress bar
  const prog = Math.min(1, progress(player) / (TRACK_LEN() * TOTAL_LAPS));
  ctx.fillStyle = 'rgba(24,10,48,.72)'; roundRect(ctx, W / 2 - 260, 26, 520, 22, 11); ctx.fill();
  const g = ctx.createLinearGradient(W / 2 - 260, 0, W / 2 + 260, 0);
  g.addColorStop(0, '#ff7b00'); g.addColorStop(1, '#ff4d6d');
  ctx.fillStyle = g; roundRect(ctx, W / 2 - 256, 30, 512 * prog, 14, 7); ctx.fill();
  ctx.font = '20px Verdana'; ctx.fillText('🏁', W / 2 + 238, 44);
  if (msgT > 0) {
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffe45e'; ctx.font = 'bold 54px Verdana';
    ctx.strokeStyle = '#7b2ff7'; ctx.lineWidth = 8;
    ctx.strokeText(msg, W / 2, 150); ctx.fillText(msg, W / 2, 150);
  }
}
function drawTitle() {
  ctx.fillStyle = 'rgba(18,6,36,.45)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 118px Verdana';
  ctx.strokeStyle = '#2b1055'; ctx.lineWidth = 16;
  ctx.strokeText('SUNSET KART', W / 2, 210);
  const g = ctx.createLinearGradient(0, 110, 0, 220);
  g.addColorStop(0, '#ffe45e'); g.addColorStop(1, '#ff4d6d');
  ctx.fillStyle = g; ctx.fillText('SUNSET KART', W / 2, 210);
  ctx.fillStyle = '#7df9ff'; ctx.font = 'bold 38px Verdana';
  ctx.fillText('— NEON COAST GRAND PRIX —', W / 2, 268);
  ctx.fillStyle = '#ffffff'; ctx.font = '26px Verdana';
  ctx.fillText('3 laps · 7 rivals · item boxes · drift boost · cross the line first!', W / 2, 340);
  ctx.fillStyle = '#ffe45e'; ctx.font = 'bold 34px Verdana';
  if (Math.floor(performance.now() / 600) % 2 === 0) ctx.fillText('▶  PRESS ENTER / CLICK TO RACE  ◀', W / 2, 640);
}
function drawFinish() {
  const st = standings();
  const pos = st.findIndex(s => s.you) + 1;
  ctx.fillStyle = 'rgba(18,6,36,.62)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px Verdana'; ctx.fillStyle = '#ffe45e';
  ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 10;
  const t = pos === 1 ? '🏆 YOU WIN!' : 'FINISH ' + pos + (pos === 2 ? 'nd' : pos === 3 ? 'rd' : 'th');
  ctx.strokeText(t, W / 2, 170); ctx.fillText(t, W / 2, 170);
  ctx.fillStyle = '#fff'; ctx.font = '30px Verdana';
  ctx.fillText('Time ' + fmt(player.finished) + (player.best ? '   ·   Best lap ' + fmt(player.best) : ''), W / 2, 222);
  panel(W / 2 - 240, 256, 480, 330);
  ctx.textAlign = 'left'; ctx.font = 'bold 30px Verdana';
  st.forEach((s, i) => {
    ctx.fillStyle = s.body; ctx.fillRect(W / 2 - 200, 282 + i * 38, 24, 24);
    ctx.fillStyle = s.you ? '#ffe45e' : '#ffffff';
    ctx.fillText((i + 1) + '.  ' + s.name + (i === 0 ? '  👑' : ''), W / 2 - 162, 306 + i * 38);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#7df9ff'; ctx.font = 'bold 30px Verdana';
  ctx.fillText('PRESS ENTER TO RACE AGAIN', W / 2, 660);
}
// demo mode for screenshots: ?demo=title|grid|race|finish auto-plays
const demo = new URLSearchParams(location.search).get('demo');
if (demo === 'race' || demo === 'finish' || demo === 'grid') {
  resetRace();
  if (demo === 'grid') { state = 'count'; countT = 2.4; }
  if (demo === 'race') {
    state = 'race'; raceT = 47.3; player.lap = 2; player.z = TRACK_LEN() * 0.31;
    player.x = 0.15; player.speed = MAX_SPEED * 0.94; player.item = 'BOOST'; player.boostT = 1.5;
    rivals.forEach((r, i) => { r.lap = 2; r.z = player.z + (i - 1) * SEG_LEN * 5; r.x = [-0.6, 0.55, -0.2, 0.75, -0.75, 0.25, 0][i]; r.speed = MAX_SPEED * 0.9; });
    say('FINAL LAP!');
  }
  if (demo === 'finish') {
    state = 'finish'; player.lap = 4; player.finished = 158.42; player.best = 51.07; raceT = 158.42;
    rivals.forEach((r, i) => { r.lap = 3; r.z = TRACK_LEN() * (0.9 - i * 0.04); });
  }
  keys.ArrowUp = demo === 'race';
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
