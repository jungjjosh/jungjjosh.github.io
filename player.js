/* Records. Projects are 12-inch LPs, experience is on 45s.
   sky:   top, middle, low, horizon.   vinyl: rim, middle, by the label.
   groove(u, a, i): how far ring i strays at angle a. u runs from 0 at the rim to 1 at the label.
   To use your own recording for a record, add  riff: 'riffs/name.mp3'  to its entry. */
const TAU = Math.PI * 2, { sin, cos, abs, max, min, floor, PI } = Math;
const square = x => (sin(x) >= 0 ? 1 : -1);
const RECORDS = [
  { crate: 'GPS-RTK', label: 'GPS-RTK', title: 'GPS-RTK Base Station',
    sum: 'A base station and rover that will tell our autonomous robot where it is. It takes position error from 1–2 m down to 1–2 cm.',
    say: 'The groove wanders at the rim and settles into a clean line by the label, the way the position fix does.',
    sky: ['#0f0c38', '#2b2370', '#7b3f86', '#ffab7d'], vinyl: ['#1d1450', '#8a3b86', '#ffa27a'], deck: '#c3b1e4',
    groove: (u, a, i) => 2.3 * (1 - u) ** 1.7 * (sin(3 * a + i * 1.9) + .7 * sin(7 * a + i * 4.1) + .5 * sin(13 * a + i * 2.3)) / 1.6 },
  { crate: 'RISC-V', label: 'TinyRV1', title: 'A RISC-V processor on an FPGA',
    sum: 'I designed the datapath and control unit for TinyRV1 on a three-person team. It runs at 12.5 MHz on real hardware.',
    say: 'The groove is a clock signal: 38 pulses a turn, one for each instruction in our test program.',
    sky: ['#231552', '#4f2a86', '#a04488', '#ffb08c'], vinyl: ['#2a1160', '#a83c8c', '#ffb184'], deck: '#cdaade', step: true, rings: 22,
    groove: (u, a) => .34 * square(38 * a) },
  { crate: 'Power board', label: '12 V to 5 V', title: 'Power board for a beach-cleaning robot',
    sum: 'The board turns the robot\'s 12 V supply into 5 V. I contributed to the schematic, layout and soldering.',
    say: 'The wave is 12 units tall at the rim and steps down to 5 near the label, drawn to scale.',
    sky: ['#451a5e', '#7d2e78', '#b0406e', '#ffbd8f'], vinyl: ['#3d1059', '#c23f7c', '#ffbd8a'], deck: '#e6b2cf', rings: 20,
    groove: (u, a) => (u < .56 ? 1.2 : .5) * sin(24 * a) },
  { crate: 'COUP', label: 'COUP', title: 'COUP online',
    sum: 'The bluffing card game Coup, in the browser, for 2 to 6 players. The server keeps every hand hidden and sends each move to all players live.',
    say: 'Six lines to a band, one for each player, weaving over and under each other.',
    links: [['Play the game', 'https://coupgameonline.onrender.com'], ['See the code', 'https://github.com/jungjjosh/coup']],
    sky: ['#6f1f5c', '#a03062', '#bd4456', '#ffc795'], vinyl: ['#4a0f4e', '#d0405f', '#ffc78c'], deck: '#f3b7b1', rings: 24, weave: 6,
    groove: (u, a, i) => 2.6 * sin(5 * a + (i % 6) * TAU / 6) },
  { crate: 'promptperday', label: 'promptperday', title: 'promptperday',
    sum: 'A daily writing app. Each day brings one question, a few minutes to think and five minutes to write.',
    say: 'Twelve rings, one for each month, with a mark for every day.',
    links: [['See the code', 'https://github.com/jungjjosh/promptperday']],
    sky: ['#f08a72', '#f79f7b', '#ffb98a', '#ffe0b0'], vinyl: ['#641457', '#cf3f69', '#ffc08a'], deck: '#4a1c56', rings: 12,
    marks: i => [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i] },
  { crate: 'Nexus', label: 'Nexus', title: 'Cornell Nexus', small: true, meta: 'Electrical subteam, social chair. Nov 2025 to present',
    sum: 'Electrical systems for a solar-powered, autonomous beach-cleaning robot, built by a team of more than 50.',
    say: 'Four swells roll around the record like surf, one for each subteam I run events for.',
    sky: ['#f7a277', '#fdb57f', '#ffc993', '#ffecc4'], vinyl: ['#7a1b4e', '#e05a5a', '#ffd08f'], deck: '#5a1f55', rings: 20,
    groove: (u, a, i) => 1.5 * sin(4 * a + i * .42) },
  { crate: 'ETC', label: 'Energy Transition', title: 'Energy Transition Club at Cornell', small: true, meta: 'Carbon capture analyst. Feb 2026 to present',
    sum: 'Research on carbon capture programs and on how data center growth affects electricity prices.',
    say: 'Each turn is a day of electricity demand, with a morning and an evening peak that grow toward the rim.',
    sky: ['#fbb97b', '#ffca88', '#ffdaa0', '#fff2d2'], vinyl: ['#8a2646', '#ee7350', '#ffdc9a'], deck: '#6b2450', rings: 18,
    groove: (u, a) => -.3 * 18 * (1 - u) * (1 - .72 * Math.exp(-(((a - 2.1) / .5) ** 2)) - Math.exp(-(((a - 4.9) / .62) ** 2))) },
  { crate: 'Kappa Theta Pi', label: 'Kappa Theta Pi', title: 'Kappa Theta Pi', small: true, meta: 'New member education advisor. Feb 2026 to present',
    sum: 'I review hardware and ECE projects for new members of Cornell\'s professional technology fraternity.',
    say: 'Long and short marks travel in pairs, an advisor beside a new member.',
    sky: ['#fdcf8a', '#ffdd9d', '#ffe8b8', '#fff8e2'], vinyl: ['#94304a', '#f28a4e', '#ffe4a6'], deck: '#7c2c4e', rings: 13, pairs: 20 },
  { crate: 'SCIIS Lab', label: 'SCIIS Lab', title: 'SCIIS Lab, NJIT', small: true, meta: 'Research intern. Summer 2024',
    sum: 'Analyzed sustainability and construction data across three case studies, with weekly research briefs.',
    say: 'Three bands of data, one for each case study.',
    sky: ['#bfe0f4', '#fff0c9', '#fff4d8', '#fffdf2'], vinyl: ['#27407f', '#5f8fc4', '#ffe6ad'], deck: '#2f4a86', rings: 3, bars: 72 },
];

const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgb = c => `rgb(${c.map(Math.round)})`;
const lerp = (a, b, t) => a + (b - a) * t, mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = r => RECORDS.indexOf(r) > 3; // dark type once the sky is bright

/* ---------- Drawing records ---------- */
// Everything is sized from R, the record's radius. The playing surface runs from .96R in to the label.
const inner = rec => (rec.small ? .47 : .37);
function drawGrooves(g, rec, R, line) {
  const n = rec.rings || 34, a0 = .945, a1 = inner(rec) + .035, gap = R * (a0 - a1) / n;
  g.lineWidth = line; g.lineCap = 'butt';
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, r = R * a0 - gap * (i + .5);
    g.strokeStyle = `rgba(255,${floor(lerp(196, 250, u))},${floor(lerp(190, 225, u))},${lerp(.5, .85, u)})`;
    if (rec.marks || rec.pairs) {
      const count = rec.marks ? rec.marks(i) : rec.pairs, each = TAU / count;
      g.lineWidth = gap * (rec.marks ? .52 : .3);
      for (let k = 0; k < count; k++) {
        const s = k * each + (rec.pairs ? i * .07 : 0);
        g.beginPath(); g.arc(0, 0, r, s, s + each * (rec.marks ? .34 : .5)); g.stroke();
        if (rec.pairs) { g.beginPath(); g.arc(0, 0, r, s + each * .62, s + each * .8); g.stroke(); }
      }
    } else if (rec.bars) {
      g.lineWidth = r * TAU / rec.bars * .42;
      for (let k = 0; k < rec.bars; k++) {
        const a = k / rec.bars * TAU, h = gap * .78 * (.35 + .65 * abs(sin(k * (.17 + i * .06) + i * 2) * cos(k * .39 + i)));
        const b = r - gap * .42;
        g.beginPath(); g.moveTo(cos(a) * b, sin(a) * b); g.lineTo(cos(a) * (b + h), sin(a) * (b + h)); g.stroke();
      }
    } else {
      const steps = rec.step ? 76 : 480;
      const amp = gap * (rec.weave ? .9 : 1), centre = rec.weave ? R * a0 - gap * (floor(i / 6) * 6 + 3) : r;
      g.beginPath();
      for (let k = 0; k <= steps; k++) {
        const a = k / steps * TAU;
        if (rec.step) { const q = r + (k % 2 ? 1 : -1) * gap * .3; g.lineTo(cos(a) * q, sin(a) * q); if (k < steps) g.arc(0, 0, q, a, a + TAU / steps); }
        else { const q = min(R * .965, centre + amp * rec.groove(u, a, i)); g.lineTo(cos(a) * q, sin(a) * q); }
      }
      g.closePath(); g.stroke();
    }
  }
}
function drawVinyl(g, rec, R) {
  const [rim, mid, near] = rec.vinyl, f = g.createRadialGradient(0, 0, R * .2, 0, 0, R);
  f.addColorStop(0, near); f.addColorStop(.28, near); f.addColorStop(.62, mid); f.addColorStop(1, rim);
  g.fillStyle = f; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  // The fine grooves every record has
  g.lineWidth = max(.5, R / 700); g.strokeStyle = 'rgba(20,4,50,.16)';
  for (let r = inner(rec) * R; r < R * .965; r += max(2.2, R / 150)) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  drawGrooves(g, rec, R, max(.45, R / 270));
}
function sized(cv, w, h = w) {
  const d = min(devicePixelRatio || 1, 2), s = min(1, 1900 / (w * d));
  cv.width = w * d * s; cv.height = h * d * s;
  const g = cv.getContext('2d'); g.scale(d * s, d * s); return g;
}
function drawDisc(cv, rec, size) {
  const g = sized(cv, size), R = size / 2; g.translate(R, R); drawVinyl(g, rec, R);
  if (cv.id === 'vinyl') return;
  const L = R * inner(rec) * .92, s = g.createRadialGradient(0, 0, 0, 0, 0, L);
  s.addColorStop(.4, '#fff0cf'); s.addColorStop(1, '#ffc078'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, L, 0, TAU); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, R * (rec.small ? .2 : .03), 0, TAU); g.fill();
}
/* ---------- Page pieces built from the records ---------- */
const PLAY = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l11 6-11 6z"/></svg>', STOP = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2h10v10H2z"/></svg>';
const row = $('#crate ul');
RECORDS.forEach((rec, i) => {
  if (i === 5) row.insertAdjacentHTML('beforeend', '<li class="gap" aria-hidden="true"></li>');
  const li = document.createElement('li'), b = document.createElement('button'), c = new Image();
  rec.cover = picture(rec, i); rec.pop = picture(rec, i, true); c.src = rec.cover; c.alt = '';
  b.type = 'button'; b.append(c, rec.crate); b.onclick = () => load(i); li.append(b); row.append(li);
  rec.button = b; rec.art = c;
});
row.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key], at = RECORDS.findIndex(r => r.button === document.activeElement);
  if (step && at >= 0) { e.preventDefault(); RECORDS[(at + step + RECORDS.length) % RECORDS.length].button.focus(); }
});
const toDeck = i => { $('#records').scrollIntoView(); load(i, true); };
document.querySelectorAll('[data-rec]').forEach(el => {
  const i = +el.dataset.rec, rec = RECORDS[i], b = document.createElement('button');
  b.type = 'button'; b.onclick = () => toDeck(i); b.setAttribute('aria-label', `Play the ${rec.crate} record`);
  if (rec.small) { b.className = 'plain'; b.textContent = 'Play this record'; el.children[1].append(b); const m = new Image(); m.src = rec.cover; m.alt = ''; el.children[0].replaceWith(m); return; }
  b.className = 'btn'; b.innerHTML = PLAY + 'Play this record';
  el.querySelector('.go').append(b, ...links(rec));
  const lp = el.querySelector('.lp'), v = document.createElement('canvas'), s = new Image(), t = document.createElement('b');
  lp.setAttribute('aria-hidden', 'true'); v.className = 'vinyl'; s.className = 'cover'; t.textContent = rec.label; t.style.setProperty('--c', day(rec) ? '#2a1038' : '#fff6ec');
  lp.append(v, s, t); drawDisc(v, rec, 440); s.src = rec.cover;
});
function links(rec) { return (rec.links || []).map(([t, h]) => Object.assign(document.createElement('a'), { textContent: t, href: h })); }

/* ---------- Layout ---------- */
const pin = $('#pin'), plane = $('#plane'), disc = $('#disc'), spin = $('#spin'), ground = $('#ground'), gc = ground.getContext('2d'), stars = $('#stars'), sc = stars.getContext('2d');
// Only touch a style when its value changes, so a still page stays cheap
const was = new Map(), paint = (el, k, v) => { const id = (el.id || 'root') + k; if (was.get(id) !== v) { was.set(id, v); el.style.setProperty(k, v); } };
const box = (el, x, y, w, h) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
let W, H, D0, hero, deck, shown = 0, crateH = 120, figures = [];
const PIVOT = [.7, -.33], ARM = .74, REACH = Math.hypot(...PIVOT);
// Angle that puts the needle r record-widths from the centre
const armAt = r => Math.atan2(-PIVOT[1], -PIVOT[0]) - Math.acos((ARM ** 2 + REACH ** 2 - r * r) / (2 * ARM * REACH));

function layout() {
  W = pin.clientWidth; H = pin.clientHeight;
  const wide = W >= 900 || W > H * 1.25, short = H < 560, room = min(1200, W - 40), left = (W - room) / 2;
  const lp = short ? 34 : wide ? min(92, H * .11) : 62;
  RECORDS.forEach(r => { const s = r.small ? lp * .74 : lp; r.art.style.width = r.art.style.height = s + 'px'; });
  crateH = $('#crate').offsetHeight;
  D0 = wide ? min(W * .68, H * (short ? .95 : .98)) : min(W * 1.02, H * .5);
  hero = { x: wide ? (short ? W * .8 : min(W * .76, left + room - D0 * .2)) : W * .5, y: H * (wide ? .74 : .86) };
  const free = H - crateH - 56, d = wide ? min(room * .37, free * .84) : min(W * .6, free * (W > 600 ? .5 : .37)), tilt = 38;
  deck = { s: d / D0, tilt, x: wide ? left + room - d * .93 : W / 2 - d * .11, y: wide ? 56 + free * .48 : 60 + d * .47 };
  const st = $('#story').style;
  if (wide) Object.assign(st, { left: left + 'px', top: '56px', height: free + 'px', width: (deck.x - d * .78 - left) + 'px' });
  else { const y = deck.y + d * .6; Object.assign(st, { left: '20px', top: y + 'px', width: W - 40 + 'px', height: H - crateH - y + 'px' }); }
  $('#scene').style.perspective = '1500px';
  box($('#deck'), -.62 * D0, -.57 * D0, 1.46 * D0, 1.14 * D0); box($('#platter'), -.525 * D0, -.525 * D0, 1.05 * D0, 1.05 * D0);
  box(disc, -D0 / 2, -D0 / 2, D0, D0);
  const f = D0 * .54; box($('#figure'), -f / 2, -f * .93 + D0 * .05, f, f); box($('#figshade'), -f * .4, D0 * .015, f * .8, D0 * .07);
  for (const el of [$('#arm'), $('#armshade')]) box(el, PIVOT[0] * D0, PIVOT[1] * D0, 1, 1);
  const L = ARM * D0, dark = '#1b1246';
  const rod = c => `<path d="M${-L * .16} 0H${L * .9}" stroke="${c || '#fff4e6'}" stroke-width="${L * .026}" stroke-linecap="round" fill="none"/><rect x="${-L * .2}" y="${-L * .05}" width="${L * .11}" height="${L * .1}" rx="${L * .02}" fill="${c || '#ffb184'}"/><rect x="${L * .88}" y="${-L * .034}" width="${L * .14}" height="${L * .068}" rx="${L * .014}" fill="${c || '#ffb184'}"/>`;
  $('#arm').innerHTML = `<circle r="${L * .1}" fill="${dark}"/><circle r="${L * .072}" fill="#fff4e6"/><g>${rod()}</g><circle r="${L * .034}" fill="${dark}"/>`;
  $('#armshade').innerHTML = `<g>${rod('rgba(24,8,56,.34)')}</g>`;
  const d2 = min(devicePixelRatio || 1, 2); ground.width = W * d2; ground.height = H * d2; gc.setTransform(d2, 0, 0, d2, 0, 0);
  stars.width = W * d2; stars.height = H * d2; sc.setTransform(d2, 0, 0, d2, 0, 0);
  // Constellations: [shape, opening-screen place, player place], each place is x, y, half-width
  const mid = $('#story').offsetTop + $('#story div').offsetHeight + 90, roomy = H - crateH - mid > 100;
  figures = short ? [] : wide
    ? [['guitar', [W * .665, H * .15, min(165, W * .12)], [left + room * .19, H * .15, min(150, H * .17)]], ['notes', [left + room - 40, H * .19, 34], [deck.x + d * .1, H * .115, 30]], ['note', [W * .06, H * .13, 26], [left + room * .2, H * .74, 26]]]
    : [['guitar', [W * .38, H * .125, min(105, W * .25)], [W * .4, mid + (H - crateH - mid) * .47, roomy ? min(130, W * .3) : 0]], ['notes', [W * .85, H * .13, 20], [W * .85, mid + (H - crateH - mid) * .43, roomy ? 26 : 0]]];
  dress(); lastP = -1; wake();
}
// Put record `shown` on the spindle
function dress() {
  const rec = RECORDS[shown], L = inner(rec) * .92;
  drawDisc($('#vinyl'), rec, D0); $('#figure').src = rec.pop;
  Object.assign($('#sun').style, { inset: 50 - L * 50 + '%', width: L * 100 + '%', height: L * 100 + '%' });
  $('#label span').textContent = rec.small ? '45 rpm' : '33⅓ rpm';
  $('#label').style.fontSize = D0 * (rec.small ? .046 : .036) + 'px';
}

/* ---------- Choosing a record ---------- */
let cur = 0, token = 0, needle = 'cue', creep = 0;
let sky = RECORDS[0].sky.map(hex), deckC = hex(RECORDS[0].deck), bright = 0, vin = RECORDS[0].vinyl.map(hex), settled = false;
function tell() {
  const r = RECORDS[cur], s = $('#story');
  s.querySelector('h2').textContent = r.title; s.querySelector('.meta').textContent = r.meta || '';
  s.querySelector('.sum').textContent = r.sum; s.querySelector('.groove').textContent = r.say;
  $('#extra').replaceChildren(...links(r));
  RECORDS.forEach((x, i) => x.button.setAttribute('aria-pressed', i === cur));
  pin.classList.toggle('day', day(r)); buttons();
  const b = r.button; if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' });
}
async function load(i, start) {
  if (start) { Sound.unlock(); Sound.on = true; }
  if (i === cur) { if (start) play(); return; }
  cur = i; const t = ++token; settled = false; Sound.stop(); tell(); needle = 'rest'; creep = 0; wake();
  if (!still) {
    await wait(320); if (t !== token) return;
    const ease = 'cubic-bezier(.5,0,.3,1)', off = `translate3d(${D0 * .5}px,${-D0 * .5}px,${D0 * .45}px)`;
    await disc.animate([{ opacity: 1 }, { opacity: 0, transform: off }], { duration: 380, easing: ease, fill: 'forwards' }).finished; if (t !== token) return;
  }
  shown = i; dress(); disc.getAnimations().forEach(a => a.cancel());
  if (!still) {
    const from = `translate3d(${-D0 * .1}px,${D0 * .75}px,${D0 * .4}px)`;
    await disc.animate([{ opacity: 0, transform: from }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished; if (t !== token) return;
  }
  needle = 'cue'; settled = true; if (Sound.on) play(); wake();
}
async function play() {
  Sound.on = true; buttons(); const t = token;
  if (await Sound.start(RECORDS[cur], cur) && t === token) needle = 'down';
  buttons(); wake();
}
function halt() { Sound.on = false; Sound.stop(); needle = 'cue'; buttons(); wake(); }
function buttons() {
  $('#play').innerHTML = Sound.on ? STOP + 'Stop music' : PLAY + 'Play music';
  const m = $('#mini'); m.hidden = !(Sound.on && scrollY > pin.parentNode.offsetHeight - H * .6); m.innerHTML = STOP + 'Stop the music';
}
$('#play').onclick = () => { Sound.unlock(); if (Sound.on) halt(); else { Sound.on = true; if (settled || cur === shown) play(); else buttons(); } };
$('#mini').onclick = halt;

/* ---------- Frame ---------- */
const STARLIGHT = [1, .85, .65, .5, .22, .2, .18, .16, .16];
let notes = [], nextNote = 0, clock = 0, dusk = 1, lastP = -1, lastT = 0, angle = .3, speed = 0, rise = 0, riseV = 0, arm = armAt(.58), lift = 1, running = false, size = 1, drift = 0;
const progress = () => { const p = min(1, max(0, scrollY / (H * .88))); return still ? +(p > .5) : p; };
function wake() { if (!running) { running = true; lastT = performance.now(); requestAnimationFrame(frame); } }
function frame(now) {
  const dt = min(.1, (now - lastT) / 1000), p = progress(), e = ramp(0, 1, p), rec = RECORDS[shown], goal = RECORDS[cur]; lastT = now;
  const k = still ? 1 : 1 - Math.exp(-dt * 3.4);
  sky = sky.map((c, i) => mix(c, hex(goal.sky[i]), k)); vin = vin.map((c, i) => mix(c, hex(goal.vinyl[i]), k));
  deckC = mix(deckC, hex(goal.deck), k); bright = lerp(bright, +day(goal), still ? 1 : 1 - Math.exp(-dt * 9));

  // Record: leaves the horizon, tips back, lands on the platter
  const x = lerp(hero.x, deck.x, e), y = lerp(hero.y, deck.y, e), s = lerp(1, deck.s, e), up = ramp(.3, .92, p);
  $('#scene').style.perspectiveOrigin = `${x}px ${y}px`;
  plane.style.transform = `translate3d(${x}px,${y}px,0) rotateX(${deck.tilt * e}deg) scale3d(${s},${s},${s})`;
  for (const id of ['#deck', '#platter', '#arm', '#armshade']) { const el = $(id); el.style.opacity = ramp(.3, .42, p); el.style.translate = `0 ${(1 - up) * 1.1 * D0}px`; }
  size = lerp(1, rec.small ? .68 : 1, e); disc.style.scale = size;
  $('#label').style.opacity = ramp(.6, .95, p);
  const hole = lerp(rec.small ? 0 : .02, rec.small ? .42 : .06, ramp(.4, .9, p)); Object.assign($('#hole').style, { width: hole * 100 + '%', height: hole * 100 + '%', opacity: ramp(.25, .5, p) }); $('#hole').className = rec.small ? 'big' : '';

  // The symbol folds up off the label like a pop-up book, and nods along to the music
  const upright = needle === 'rest' ? 0 : ramp(.72, .9, p);
  if (still) rise = upright; else for (let n = Math.ceil(dt * 120), h = dt / n, j = 0; j < n; j++) { riseV += ((upright - rise) * 130 - riseV * 15) * h; rise = max(0, rise + riseV * h); } // small steps keep the spring steady on slow frames
  const fig = $('#figure').style, full = rec.small ? .86 : 1; fig.opacity = min(1, rise * 3); $('#figshade').style.opacity = min(1, rise) * .4;
  fig.transform = `translateZ(${D0 * .012}px) rotateX(${-deck.tilt * rise}deg) scale(${full * (.35 + .65 * rise)}) scaleY(${1 + Sound.level() * .06})`;

  const want = still ? 0 : Sound.playing ? (rec.small ? 270 : 200) : 7;
  speed = lerp(speed, want, 1 - Math.exp(-dt * 2.2)); angle = (angle + speed * dt) % 360; spin.style.transform = `rotate(${angle}deg)`;
  $('#label').style.rotate = angle + 'deg'; drift += dt * .1;

  if (needle === 'down') creep = min(1, creep + dt / 120);
  const rim = .47 * size, end = (inner(rec) + .06) / 2 * size, to = armAt(needle === 'rest' ? .58 : lerp(rim, end, needle === 'down' ? creep : .04));
  arm = lerp(arm, to, still ? 1 : 1 - Math.exp(-dt * 6)); lift = lerp(lift, needle === 'down' ? 0 : 1, 1 - Math.exp(-dt * 7));
  const turn = `rotate(${arm * 180 / PI})`; $('#arm g').setAttribute('transform', turn); $('#armshade g').setAttribute('transform', turn);
  $('#arm').style.transform = `translateZ(${D0 * (.03 + .035 * lift)}px)`;
  $('#armshade').style.transform = `translate3d(${D0 * (.008 + .016 * lift)}px,${D0 * (.014 + .022 * lift)}px,1px)`;

  // Sky follows the horizon down, so the glow sinks out of view as the camera rises
  const hy = hero.y + e * H * .62;
  const halo = mix(sky[2], sky[3], lerp(.3, .1, e)).map(Math.round);
  const c = sky.map(rgb), ink = mix(hex('#fff6ec'), hex('#2a1038'), bright);
  paint($('#sky'), 'background', `radial-gradient(circle at ${x}px ${y}px,rgba(${halo},${lerp(.95, .5, e)}) ${D0 * .3}px,rgba(${halo},0) ${D0 * .85}px),linear-gradient(${c[0]},${c[1]} ${hy * .45}px,${c[2]} ${hy * .8}px,${c[3]} ${hy}px)`);
  ['--top', '--mid', '--low', '--glow'].forEach((v, i) => paint(document.documentElement, v, c[i]));
  paint(document.documentElement, '--ink', rgb(ink)); paint(document.documentElement, '--acc', rgb(mix(hex('#ffcfa8'), hex('#8a1743'), bright)));
  paint(document.documentElement, '--deck', rgb(deckC)); paint(document.documentElement, '--deckink', rgb(mix(hex('#1b1246'), hex('#fff1e2'), bright)));
  paint($('#sun'), '--level', Sound.level().toFixed(2));
  // Stars fade as the sky brightens, and turn from cream to plum so the constellations still show by day
  clock += still ? 0 : dt; sc.clearRect(0, 0, W, H);
  dusk = lerp(dusk, STARLIGHT[cur], k); const starC = rgb(mix(hex('#fff6ec'), hex('#8a2f58'), bright));
  drawField(sc, W, H, min(hy, H), e, starC, dusk, clock);
  for (const [name, a, b] of figures) { const q = a.map((v, i) => lerp(v, b[i], e)); if (q[2] > 6) drawShape(sc, name, q[0], q[1], q[2], starC, lerp(.95, .6, bright) * (1 - .8 * sin(PI * e)), clock); }

  // Notes drift up off the record while it plays
  if (Sound.playing && !still && p > .8 && (nextNote -= dt) < 0) { nextNote = .45 + Math.random() * .5; notes.push({ x: x + (Math.random() - .3) * D0 * s * .5, y: y - D0 * s * .1, t: 0, w: Math.random() * 6, k: .8 + Math.random() * .5, pair: Math.random() < .4 }); }
  notes = notes.filter(n => (n.t += dt) < 4);
  if (p < 1 || notes.length) { ground.style.visibility = 'visible'; drawGround(hy, x); } else ground.style.visibility = 'hidden';
  gc.fillStyle = gc.strokeStyle = rgb(mix(hex('#fff6ec'), hex('#6b1f4e'), bright));
  for (const n of notes) { gc.globalAlpha = min(1, n.t * 3, (4 - n.t) / 1.6) * ramp(.8, .95, p); drawNote(gc, n.x + sin(n.t * 1.9 + n.w) * 14 + n.t * 16, n.y - n.t * H * .085, n.k * (W < 600 ? .75 : 1), n.pair); }
  gc.globalAlpha = 1;

  if (p !== lastP) {
    const i = $('#intro'), a = 1 - ramp(.02, .36, p), b = ramp(.62, .92, p);
    i.style.opacity = a; i.style.transform = `translateY(${still ? 0 : -p * 70}px)`; i.style.visibility = a > .02 ? 'visible' : 'hidden';
    const pl = $('#player'); pl.style.opacity = b; pl.style.pointerEvents = b > .5 ? '' : 'none'; $('#crate').style.transform = `translateY(${(1 - b) * 60}%)`; lastP = p;
  }
  if (scrollY < pin.parentNode.offsetHeight) requestAnimationFrame(frame); else running = false;
}
// The ground is a vinyl sea: the grooves of the record on show, spreading out from the sun
function drawGround(hy, sx) {
  gc.clearRect(0, 0, W, H); if (hy >= H) return;
  const f = gc.createLinearGradient(0, hy, 0, H + 40);
  f.addColorStop(0, rgb(mix(vin[1], sky[3], .3))); f.addColorStop(.3, rgb(mix(vin[0], vin[1], .55))); f.addColorStop(1, rgb(mix(vin[0], [10, 6, 34], .25)));
  gc.fillStyle = f; gc.fillRect(0, hy, W, H - hy);
  gc.save(); gc.beginPath(); gc.rect(0, hy, W, H - hy); gc.clip();
  const n = 26, far = max(sx, W - sx) * 1.5, rec = RECORDS[shown];
  for (let i = 0; i < n; i++) {
    const v = ((i + 1) / n) ** 1.55, rx = lerp(D0 * .1, far, v), ry = (H - hero.y) * 1.25 * v + 3, u = 1 - v;
    const amp = rec.groove ? (rec.step ? .5 : .32) : 0, shine = gc.createLinearGradient(sx - rx, 0, sx + rx, 0), a = lerp(.95, .4, v);
    const lit = `${vin[2].map(Math.round)}`;
    shine.addColorStop(0, `rgba(${lit},.1)`); shine.addColorStop(.3, `rgba(${lit},${a * .35})`); shine.addColorStop(.5, `rgba(255,240,214,${a})`); shine.addColorStop(.7, `rgba(${lit},${a * .35})`); shine.addColorStop(1, `rgba(${lit},.1)`);
    gc.strokeStyle = shine; gc.lineWidth = .8 + v * 1.8; gc.beginPath();
    for (let k = 0; k <= 150; k++) {
      const t = k / 150 * PI, w = amp ? rec.groove(u * .8, (t + drift + TAU) % TAU, i) * amp * (4 + 15 * v) : 0;
      gc.lineTo(sx + cos(t) * (rx + w), hy + sin(t) * (ry + w));
    }
    gc.stroke();
  }
  gc.restore();
}

/* Keyboard: bring whichever half of the stage has focus into view */
$('#player').addEventListener('focusin', () => { if (progress() < .95) $('#records').scrollIntoView(); });
addEventListener('scroll', () => { wake(); buttons(); }, { passive: true });

/* The same constellations, beside the section headings */
document.querySelectorAll('h2[data-stars]').forEach(h => {
  const name = h.dataset.stars, s = SHAPES[name], flat = name === 'guitar', turn = s.turn * 180 / PI, svg = document.createElement('span');
  svg.className = 'mark ' + name; svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<svg viewBox="${flat ? '-105 -48 210 96' : '-90 -95 180 190'}"><g transform="rotate(${flat ? turn * .5 : turn})">` + s.path.map(p => line('M' + p.map(i => s.pts[i].map(v => v * 100).join(' ')).join('L'), 'currentColor', 1, 'opacity=".55" vector-effect="non-scaling-stroke"')).join('') + s.pts.map(([x, y], i) => dot(x * 100, y * 100, (s.big.includes(i) ? 3 : 1.6) * (flat ? 1 : 1.8), 'currentColor')).join('') + '</g></svg>';
  h.append(svg);
});

/* ---------- Strings between sections ---------- */
document.querySelectorAll('.strings').forEach(el => {
  const notes = el.dataset.notes.split(',').map(Number), at = [.36, .64];
  el.innerHTML = '<svg><path/><path/></svg>';
  const st = [...el.querySelectorAll('path')].map((path, i) => ({ path, i, a: 0, x: .5, t: 0 }));
  st.forEach((s, i) => { s.path.style.strokeWidth = max(1.1, 3.4 - (notes[i] - 40) * .095); });
  const draw = s => { const w = el.clientWidth, y = el.clientHeight * at[s.i]; s.path.setAttribute('d', `M0 ${y}Q${w * s.x} ${y + 2 * s.a * cos(s.t * 62)} ${w} ${y}`); };
  let live = false;
  const tick = () => { live = false; for (const s of st) { if (!s.a) continue; s.t += 1 / 60; s.a *= .965; if (s.a < .15) s.a = 0; draw(s); live = live || s.a > 0; } if (live) requestAnimationFrame(tick); };
  const pluck = (s, e) => {
    if (Sound.on) Sound.pluck(notes[s.i]); if (still) return;
    s.x = min(.9, max(.1, e.clientX / el.clientWidth)); s.a = 13; s.t = 0; if (!live) { live = true; requestAnimationFrame(tick); }
  };
  let last = null; const where = e => (e.clientY - el.getBoundingClientRect().top) / el.clientHeight;
  el.addEventListener('pointerenter', e => { last = where(e) < .5 ? 0 : 1; });
  el.addEventListener('pointermove', e => { const y = where(e); if (last !== null) st.forEach(s => { if ((last < at[s.i]) !== (y < at[s.i])) pluck(s, e); }); last = y; });
  el.addEventListener('pointerdown', e => { const y = where(e); pluck(st[+(abs(y - at[1]) < abs(y - at[0]))], e); });
  new ResizeObserver(() => st.forEach(draw)).observe(el);
});

tell(); settled = true;
new ResizeObserver(layout).observe(pin);
document.fonts?.ready.then(layout);
