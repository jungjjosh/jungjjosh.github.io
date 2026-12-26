/* Stars behind the record, some of them joined into constellations: a guitar and a pair of notes.
   Points run from -1 to 1 across the shape; a path lists which points to join. */
const SHAPES = {
  guitar: { pts: [[-.94, 0], [-.86, -.21], [-.65, -.29], [-.45, -.18], [-.24, -.22], [-.06, -.13], [-.03, -.045], [.66, -.045], [.72, -.1], [.95, -.075], [.95, .075], [.72, .1], [.66, .045], [-.03, .045], [-.06, .13], [-.24, .22], [-.45, .18], [-.65, .29], [-.86, .21], [-.7, 0], [-.3, 0]],
    path: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 0], [19, 20]], big: [0, 2, 9, 17, 20], turn: -.25 },
  notes: { pts: [[-.62, .62], [-.36, .5], [-.36, -.5], [.6, -.74], [.6, .28], [.34, .4], [-.36, -.24], [.6, -.48]], path: [[0, 1, 2, 3, 4, 5], [6, 7]], big: [0, 5, 3], turn: 0 },
  note: { pts: [[-.4, .66], [-.08, .52], [-.08, -.8], [.22, -.42], [.42, .02]], path: [[0, 1, 2, 3, 4]], big: [0, 2], turn: .1 },
};
let starSeed = 41; const starRnd = () => (starSeed = starSeed * 16807 % 2147483647) / 2147483647;
const FIELD = [...Array(170)].map(() => ({ x: starRnd(), y: starRnd(), r: .7 + starRnd() ** 3 * 1.5, t: starRnd() * 7, s: .5 + starRnd() * 1.4 }));

function drawShape(g, name, x, y, size, colour, alpha, time = 0) {
  const s = SHAPES[name], c = Math.cos(s.turn), n = Math.sin(s.turn), at = s.pts.map(([a, b]) => [x + (a * c - b * n) * size, y + (a * n + b * c) * size]);
  g.strokeStyle = g.fillStyle = colour; g.lineWidth = 1.1; g.lineJoin = 'round'; g.globalAlpha = alpha * .6;
  for (const p of s.path) { g.beginPath(); p.forEach(i => g.lineTo(...at[i])); g.stroke(); }
  at.forEach(([a, b], i) => { g.globalAlpha = alpha * (.8 + .2 * Math.sin(time * 1.3 + i * 2)); const r = s.big.includes(i) ? 3.4 : 1.7; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); });
  g.globalAlpha = 1;
}
function drawField(g, W, H, floorY, pan, colour, alpha, time) {
  g.fillStyle = colour;
  for (const s of FIELD) {
    const y = s.y * H * 1.05 + pan * 40; if (y > floorY) continue;
    g.globalAlpha = alpha * (1 - .75 * y / floorY) * (.65 + .35 * Math.sin(time * s.s + s.t));
    g.beginPath(); g.arc(((s.x * W - pan * 90) % W + W) % W, y, s.r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
// One or two eighth notes, for the ones that drift off a playing record
function drawNote(g, x, y, k, pair) {
  const head = a => { g.beginPath(); g.ellipse(a, 0, 6.4, 4.8, -.4, 0, 7); g.fill(); };
  g.save(); g.translate(x, y); g.scale(k, k); g.lineWidth = 2.2; g.lineCap = 'round'; head(0);
  g.beginPath(); g.moveTo(5.6, -1); g.lineTo(5.6, -28);
  if (pair) { g.lineTo(24.6, -32); g.lineTo(24.6, -5); g.stroke(); g.beginPath(); g.moveTo(5.6, -27); g.lineTo(24.6, -31); g.lineWidth = 5; g.stroke(); head(19); }
  else { g.bezierCurveTo(7, -20, 17, -20, 13, -9); g.stroke(); }
  g.restore();
}
