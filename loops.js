/* The music: one short original loop per record, worked out in the browser. No audio files.
   Each entry of LOOPS adds notes to a buffer that wraps around, so tails run over the join. */
const hz = m => 440 * 2 ** ((m - 69) / 12);

function makeLoop(index, rate) {
  const song = LOOPS[index], beat = 60 / song.bpm, N = Math.round(song.beats * beat * rate), out = [new Float32Array(N), new Float32Array(N)];
  let seed = 7 + index * 101; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 * 2 - 1;
  const put = (at, sig, gain, pan = 0) => {
    const s = Math.round(at * beat * rate), l = gain * Math.cos((pan + 1) * Math.PI / 4), r = gain * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < sig.length; i++) { const j = (s + i) % N; out[0][j] += sig[i] * l; out[1][j] += sig[i] * r; }
  };
  const env = (secs, fn) => { const n = Math.floor(secs * rate), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = fn(i / rate, i) * Math.min(1, (n - i) / (rate * .02)); return a; };
  // Plucked string (Karplus-Strong). tone 0 is a soft thumb, 1 is a hard pick
  const string = (midi, secs, tone = .5, cents = 0) => {
    const P = rate / hz(midi + cents / 100) - .5, n = Math.floor(P), c = (1 - (P - n)) / (1 + P - n), d = new Float32Array(n), keep = .5 * (1 - .9 / (P * .9 + 120));
    let lp = 0, sum = 0; for (let i = 0; i < n; i++) { lp += (rnd() - lp) * (.12 + tone * .8); d[i] = lp; sum += lp; }
    let pk = 0; for (let i = 0; i < n; i++) { d[i] -= sum / n; pk = Math.max(pk, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= pk;
    let p = 0, prev = 0, ax = 0, ay = 0;
    return env(secs, (t) => { const x = d[p], avg = (x + prev) * keep; prev = x; const y = c * avg + ax - c * ay; ax = avg; ay = y; d[p] = y; p = (p + 1) % n; return x * Math.min(1, t * 700); });
  };
  const I = {
    pluck: (at, m, len, g, pan, tone, cents) => put(at, string(m, len * beat, tone, cents), g, pan),
    pad: (at, m, len, g) => [-6, 7].forEach((ct, k) => { const f = hz(m + ct / 100), T = len * beat; put(at, env(T, t => (Math.sin(TWO * f * t) + .3 * Math.sin(TWO * 2 * f * t) + .1 * Math.sin(TWO * 3 * f * t)) * Math.sin(Math.PI * t / T) ** .8), g, k ? .5 : -.5); }),
    chip: (at, m, len, g, pan) => { const f = hz(m); put(at, env(len * beat, t => (Math.sin(TWO * f * t) + Math.sin(TWO * 3 * f * t) / 3 + Math.sin(TWO * 5 * f * t) / 6) * Math.min(1, t * 300) * Math.exp(-t * 5)), g, pan); },
    bell: (at, m, len, g, pan) => { const f = hz(m); put(at, env(len * beat, t => Math.min(1, t * 200) * (Math.sin(TWO * f * t) * Math.exp(-t * 2.2) + .35 * Math.sin(TWO * 3.01 * f * t) * Math.exp(-t * 6))), g, pan); },
    wood: (at, m, len, g, pan) => { const f = hz(m); put(at, env(len * beat, t => Math.min(1, t * 500) * (Math.sin(TWO * f * t) * Math.exp(-t * 7) + .3 * Math.sin(TWO * 3.93 * f * t) * Math.exp(-t * 26))), g, pan); },
    kick: (at, g) => put(at, env(.32, t => Math.sin(TWO * (48 * t + 7 * (1 - Math.exp(-t * 34)))) * Math.min(1, t * 400) * Math.exp(-t * 11)), g),
    tick: (at, g, pan) => { let h = 0; put(at, env(.05, t => { const w = rnd(), v = w - h; h = w; return v * Math.exp(-t * 95); }), g, pan); },
    snap: (at, g, pan) => { let a = 0, b = 0; put(at, env(.14, t => { const w = rnd(); a += (w - a) * .42; b += (a - b) * .16; return (a - b) * Math.exp(-t * 34) * 2; }), g, pan); },
    surf: (at, len, g, pan) => { let a = 0; const T = len * beat; put(at, env(T, t => { a += (rnd() - a) * (.03 + .16 * Math.sin(Math.PI * t / T)); return a * Math.sin(Math.PI * t / T) ** 2; }), g, pan); },
    hum: (at, m, len, g) => { const f = hz(m), T = len * beat; put(at, env(T, t => (Math.sin(TWO * f * t) + .5 * Math.sin(TWO * 2 * f * t) + .22 * Math.sin(TWO * 4 * f * t)) * Math.min(1, t * 2, (T - t) * 2)), g); },
  };
  song.write(I);
  // Remove any offset, then bring every loop to the same loudness
  let sq = 0, peak = 0;
  for (const c of out) { let m = 0; for (const v of c) m += v; m /= N; for (let i = 0; i < N; i++) { c[i] -= m; sq += c[i] * c[i]; } }
  const g = .13 / Math.sqrt(sq / (2 * N));
  for (const c of out) for (let i = 0; i < N; i++) { c[i] = Math.tanh(c[i] * g * 1.05); peak = Math.max(peak, Math.abs(c[i])); }
  return out;
}
const TWO = Math.PI * 2;

const LOOPS = [
  // GPS-RTK: the strings start slightly out of tune and settle on pitch by the end of the loop
  { bpm: 84, beats: 16, write(I) {
    const bars = [[50, 57, 62, 64, 66, 64, 62, 57], [47, 54, 62, 66, 69, 66, 62, 54], [43, 50, 59, 62, 69, 62, 59, 50], [45, 52, 57, 62, 64, 62, 57, 52]];
    bars.forEach((b, i) => { b.forEach((m, k) => { const n = i * 8 + k, off = 26 * (1 - n / 31) ** 1.6 * (n % 2 ? 1 : -1); I.pluck(n / 2, m, 3, k ? .5 : .75, k % 2 ? .35 : -.35, .4, off); }); I.pad(i * 4, b[0] + 12, 4.6, .07); I.pad(i * 4, b[4], 4.6, .05); });
  } },
  // RISC-V: one note per clock cycle over a steady tick
  { bpm: 125, beats: 16, write(I) {
    const a = [74, 69, 66, 69, 76, 69, 74, 78], b = [74, 71, 67, 71, 76, 71, 73, 69], bass = [38, 38, 43, 45];
    for (let k = 0; k < 32; k++) { I.chip(k / 2, (k % 16 < 8 ? a : b)[k % 8] - (k > 23 ? 5 : 0), .9, k % 4 ? .2 : .3, k % 2 ? .4 : -.4); I.tick(k / 2, k % 2 ? .22 : .1, .2); }
    for (let q = 0; q < 16; q++) { I.kick(q, q % 4 ? .5 : .75); I.pluck(q + .5, bass[q >> 2], .9, .6, 0, .25); }
    [62, 62, 67, 69].forEach((m, i) => I.pad(i * 4, m, 4.6, .05));
  } },
  // Power board: two loud bars of power chords, then the same chords stepped down
  { bpm: 96, beats: 16, write(I) {
    const at = [0, .75, 1.5, 2.5, 3], roots = [38, 43, 38, 45];
    roots.forEach((r, b) => { const loud = b < 2, o = b * 4;
      if (loud) at.forEach((t, k) => { [r, r + 7, r + 12].forEach((m, j) => I.pluck(o + t, m, 1.6, k ? .55 : .75, (j - 1) * .5, .85)); });
      else [r + 12, r + 19, r + 24, r + 28, r + 31, r + 28, r + 24, r + 19].forEach((m, k) => I.pluck(o + k / 2, m, 2.4, .42, k % 2 ? .4 : -.4, .3));
      for (let q = 0; q < 4; q++) { if (loud || q === 0) I.kick(o + q, loud ? .85 : .5); if (q % 2) I.snap(o + q, loud ? .7 : .25, .1); } });
  } },
  // COUP: four sly voices around the table, answering each other
  { bpm: 108, beats: 16, write(I) {
    const seat = [-.75, .7, -.3, .35], says = [[47, 50, 54, 53], [59, 62, 61, 58], [47, 49, 50, 52], [66, 65, 62, 58]];
    says.forEach((v, b) => v.forEach((m, k) => { I.pluck(b * 4 + k * .75, m, .7, .7, seat[b], .55); if (k === 3) I.pluck(b * 4 + 3.25, m - 1 + (b % 2) * 2, .5, .45, seat[b], .55); }));
    for (let q = 0; q < 16; q++) { if (q % 2) I.snap(q, .6, .15); I.tick(q + .66, .14, -.3); }
    [35, 42, 35, 42, 40, 35, 42, 42].forEach((m, k) => I.pluck(k * 2, m, 1.7, .6, 0, .2));
  } },
  // promptperday: seven unhurried notes, one for each day of the week
  { bpm: 66, beats: 14, write(I) {
    [69, 71, 74, 73, 69, 66, 64].forEach((m, d) => { I.bell(d * 2, m, 4, .4, d % 2 ? .3 : -.3); I.pluck(d * 2 + 1, m - 12, 3, .28, d % 2 ? -.4 : .4, .3); });
    [[50, 57, 66], [43, 59, 62], [47, 54, 62], [45, 57, 61]].forEach((c, i) => c.forEach(m => I.pad([0, 4, 8, 11][i], m, [4.8, 4.8, 3.8, 3.8][i], .11)));
  } },
  // Nexus: tremolo guitar with surf rolling in behind it
  { bpm: 132, beats: 16, write(I) {
    [[62, 66], [59, 64], [62, 67], [61, 57]].forEach((p, b) => p.forEach((m, h) => { for (let s = 0; s < 8; s++) I.pluck(b * 4 + h * 2 + s / 4, m, .6, s % 4 ? .38 : .55, -.25, .7); }));
    [38, 40, 43, 45].forEach((m, b) => [0, 1.5, 2, 3].forEach(t => I.pluck(b * 4 + t, m, 1, .6, .15, .3)));
    for (let q = 0; q < 16; q++) { if (q % 2) I.snap(q, .5); else I.kick(q, .7); I.tick(q + .5, .2, .3); }
    I.surf(0, 8, 1.1, -.4); I.surf(8, 8, 1.1, .4);
  } },
  // Energy Transition Club: a low mains-like hum under a climbing line
  { bpm: 90, beats: 16, write(I) {
    I.hum(0, 35, 16, .2);
    [59, 62, 66, 69, 71, 69, 66, 62, 57, 61, 64, 69, 73, 69, 64, 61].forEach((m, k) => I.pluck(k, m, 2.6, .5, k % 2 ? .4 : -.4, .45));
    [[59, 66], [62, 69], [57, 64], [61, 69]].forEach((c, i) => c.forEach(m => I.pad(i * 4, m, 4.8, .08)));
    for (let q = 0; q < 16; q += 2) { I.kick(q, .45); I.tick(q + 1, .16, .3); }
  } },
  // Kappa Theta Pi: a call, and a quieter answer an octave up
  { bpm: 112, beats: 16, write(I) {
    [[62, 66, 69], [67, 71, 69], [64, 67, 71], [69, 66, 64]].forEach((c, b) => c.forEach((m, k) => { I.pluck(b * 4 + k * .5, m, 1.8, .7, -.5, .6); I.bell(b * 4 + 2 + k * .5, m + 12, 1.6, .2, .55); }));
    [38, 43, 40, 45].forEach((m, b) => [0, 1.5, 2.5].forEach(t => I.pluck(b * 4 + t, m, 1.2, .6, 0, .25)));
    for (let q = 0; q < 16; q++) { if (q % 2) I.snap(q, .4); else I.kick(q, .6); I.tick(q + .5, .14, .3); }
  } },
  // SCIIS Lab: three layers, one for each case study
  { bpm: 100, beats: 12, write(I) {
    for (let b = 0; b < 3; b++) {
      [62, 69, 66, 69, 64, 69, 66, 69].forEach((m, k) => I.wood(b * 4 + k / 2, m, 1.4, .5, -.45));
      if (b > 0) [74, 78, 76].forEach((m, k) => I.wood(b * 4 + k * 4 / 3, m, 1.6, .42, .5));
      if (b > 1) [81, 78, 74, 76].forEach((m, k) => I.wood(b * 4 + k + .25, m, 1.4, .34, .1));
      I.pluck(b * 4, [38, 43, 45][b], 3.6, .7, 0, .25); I.pad(b * 4, [57, 59, 57][b], 4.8, .09); I.kick(b * 4, .4);
    }
  } },
];

/* ---------- Playback. Nothing makes a sound until Play is pressed ---------- */
const Sound = {
  on: false, playing: false, ctx: null, cache: [], ask: 0,
  unlock() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.meter = this.ctx.createAnalyser(); this.meter.fftSize = 512; this.wave = new Uint8Array(512);
      this.meter.connect(this.ctx.destination);
    }
    this.ctx.resume();
  },
  async start(rec, i) {
    const mine = ++this.ask; this.silence();
    try { this.cache[i] = this.cache[i] || await this.fetchOrMake(rec, i); } catch (e) { console.error(e); return false; }
    if (mine !== this.ask || !this.on) return false;
    const src = this.ctx.createBufferSource(), vol = this.ctx.createGain(), t = this.ctx.currentTime;
    src.buffer = this.cache[i]; src.loop = true; vol.gain.setValueAtTime(0, t); vol.gain.linearRampToValueAtTime(.9, t + .25);
    src.connect(vol).connect(this.meter); src.start(t + .1); this.now = { src, vol }; this.playing = true; return true;
  },
  async fetchOrMake(rec, i) {
    if (rec.riff) return this.ctx.decodeAudioData(await (await fetch(rec.riff)).arrayBuffer());
    const [l, r] = makeLoop(i, this.ctx.sampleRate), b = this.ctx.createBuffer(2, l.length, this.ctx.sampleRate);
    b.copyToChannel(l, 0); b.copyToChannel(r, 1); return b;
  },
  silence() {
    if (this.now) { const { src, vol } = this.now, t = this.ctx.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setTargetAtTime(0, t, .06); src.stop(t + .4); this.now = null; }
    this.playing = false;
  },
  stop() { this.ask++; this.silence(); },
  level() {
    if (!this.playing) return 0;
    this.meter.getByteTimeDomainData(this.wave); let s = 0; for (const v of this.wave) s += ((v - 128) / 128) ** 2;
    return Math.min(1, Math.sqrt(s / 512) * 4);
  },
  pluck(midi) {
    if (!this.ctx) return;
    const rate = this.ctx.sampleRate, n = Math.round(rate / hz(midi)), len = Math.floor(rate * 1.8), b = this.ctx.createBuffer(1, len, rate), d = b.getChannelData(0);
    let lp = 0; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * .5; d[i] = lp; }
    for (let i = n; i < len; i++) d[i] = (d[i - n] + d[Math.max(0, i - n - 1)]) * .498;
    for (let i = 0; i < len; i++) d[i] *= .5 * Math.min(1, (len - i) / 3000);
    const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.meter); s.start();
  },
};
