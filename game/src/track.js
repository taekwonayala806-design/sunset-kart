// Sunset Kart — track definition: a closed coastal loop built from segments.
// Each segment: curve (bend), hill (elevation change), sprites (roadside),
// items (pickup boxes), boost pads.
'use strict';
const SEG_LEN = 200;          // world units per segment
const RUMBLE = 3;             // segments per rumble strip
const ROAD_W = 2100;          // half road width
const CAM_H = 1150, CAM_DEPTH = 0.84, DRAW_DIST = 140, FOG_D = 5;

const segments = [];
function lastY() { return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y; }
function addSegment(curve, y) {
  const n = segments.length;
  segments.push({
    index: n, curve,
    p1: { world: { y: lastY(), z: n * SEG_LEN }, camera: {}, screen: {} },
    p2: { world: { y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
    sprites: [], items: [], boost: false, color: Math.floor(n / RUMBLE) % 2,
    fog: 0, clip: 0, looped: false,
  });
}
function addRoad(enter, hold, leave, curve, dy) {
  const startY = lastY(), endY = startY + dy * SEG_LEN, total = enter + hold + leave;
  for (let n = 0; n < enter; n++) addSegment(curve * n / enter, startY + (endY - startY) * (n / total));
  for (let n = 0; n < hold; n++) addSegment(curve, startY + (endY - startY) * ((enter + n) / total));
  for (let n = 0; n < leave; n++) addSegment(curve * (1 - n / leave), startY + (endY - startY) * ((enter + hold + n) / total));
}
// deterministic pseudo-random for scenery placement
let seed = 1234567;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }

function buildTrack() {
  segments.length = 0; seed = 987654;
  addRoad(25, 25, 25, 0, 0);          // start straight (grid)
  addRoad(30, 30, 30, 2, 12);         // climb, gentle right
  addRoad(30, 30, 30, -3, -6);        // left sweeper down
  addRoad(20, 20, 20, 0, 18);         // hill crest
  addRoad(35, 35, 35, 4, -20);        // fast right descent
  addRoad(25, 25, 25, -2, 4);
  addRoad(30, 30, 30, -5, 10);        // hairpin left
  addRoad(20, 20, 20, 0, -14);        // drop to coast
  addRoad(30, 30, 30, 3, 6);
  addRoad(25, 25, 25, -4, 16);        // climb home
  addRoad(25, 25, 25, 1, -18);
  // close the loop back to start height
  const dy = -lastY() / SEG_LEN;
  addRoad(25, 25, 25, 0, dy);
  // scenery + pickups
  for (let i = 10; i < segments.length; i++) {
    const s = segments[i];
    if (i % 4 === 0) s.sprites.push({ kind: 'palm', offset: -2.6 - rnd() * 2 });
    if (i % 5 === 2) s.sprites.push({ kind: 'palm', offset: 2.6 + rnd() * 2 });
    if (i % 17 === 0) s.sprites.push({ kind: 'lamp', offset: -1.35 });
    if (i % 17 === 8) s.sprites.push({ kind: 'lamp', offset: 1.35 });
    if (i % 23 === 0) s.sprites.push({ kind: 'sign', offset: 2.1, text: ['NEON COAST', 'TURBO!', 'SUNSET GP', 'GO GO GO'][Math.floor(rnd() * 4)] });
    if (i % 29 === 0) s.sprites.push({ kind: 'rock', offset: -3.4 - rnd() * 3 });
    if (i % 31 === 0) s.sprites.push({ kind: 'umbrella', offset: 3.2 + rnd() * 2 });
    if (i % 40 === 20) { s.items.push({ offset: -0.55, taken: false }); s.items.push({ offset: 0, taken: false }); s.items.push({ offset: 0.55, taken: false }); }
    if (i % 90 === 45) s.boost = true;
  }
  // start gantry + finish line
  segments[2].sprites.push({ kind: 'gantry', offset: 0 });
  return segments;
}
function findSegment(z) {
  const n = segments.length;
  return segments[Math.floor(z / SEG_LEN) % n];
}
const TRACK_LEN = () => segments.length * SEG_LEN;
