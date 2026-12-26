/* Pictures. Each record has a symbol (a cut-out that stands on the record, drawn in a 200 x 200 box
   centred on 0,0) and a cover (400 x 400) that puts it in a scene. The top 100 or so of a cover is
   kept quiet because the title sits there. c holds the record's colours. */
const range = n => [...Array(n).keys()];
const line = (d, col, w, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const rect = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const at = (x, y, s, inner, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${inner}</g>`;
const glow = (x, y, r) => dot(x, y, r * 2.3, 'url(#halo)') + dot(x, y, r, 'url(#sun)');

const satellite = c => {
  const wing = s => rect(s < 0 ? -98 : 34, -21, 64, 42, 4, c.mid) + line(range(2).map(i => `M${s * (55 + i * 21)} -19v38`).join('') + `M${s * 37} 0h${s * 58}`, c.lit, 3) + rect(s < 0 ? -36 : 24, -5, 12, 10, 0, c.cream);
  return wing(-1) + wing(1) + rect(-25, -34, 50, 64, 8, c.cream) + rect(-14, -23, 28, 18, 3, c.lit) + `<path d="M-24 34h48a24 20 0 0 1-48 0z" fill="${c.lit}"/>` + line('M0 54v12', c.cream, 5) + dot(0, 68, 6, c.cream);
};
const chip = c => {
  const pins = range(5).map(i => { const p = -52 + i * 26; return `M${p} -92v24M${p} 92v-24M-92 ${p}h24M92 ${p}h-24`; }).join('');
  return line(pins, c.cream, 9) + rect(-72, -72, 144, 144, 12, c.dark) + rect(-46, -46, 92, 92, 8, 'url(#sun)') + dot(-58, -58, 5, c.lit) + line('M-32 18h16v-36h16v36h16v-36h16', c.dark, 8);
};
const card = (c, x, y, turn, crown) => at(x, y, 1, rect(-34, -52, 68, 104, 9, crown ? c.lit : c.dark, `stroke="${crown ? c.cream : c.lit}" stroke-width="5"`) + (crown
  ? `<path d="M-22 18v-38l13 15 9-24 9 24 13-15v38z" fill="${c.dark}"/>` : `<path d="M0-28l18 28-18 28-18-28z" fill="none" stroke="${c.lit}" stroke-width="5"/>`), turn);
const hand = c => card(c, -62, 10, -24) + card(c, -22, -4, -9) + card(c, 64, 12, 25) + card(c, 24, -14, 8, true);
const page = c => rect(-62, -84, 112, 168, 10, c.cream) + line('M-42 -54h50', c.mid, 9) + line('M-42 -24h72M-42 0h64M-42 24h72M-42 48h26', c.lit, 8) + line('M-4 38v20', c.dark, 5);
const pencil = c => `<g transform="rotate(40)"><path d="M-10 -78h20v112L0 60l-10-26z" fill="${c.mid}"/><path d="M-10 34h20L0 60z" fill="${c.cream}"/><path d="M-4 49h8L0 60z" fill="${c.dark}"/><rect x="-10" y="-90" width="20" height="15" rx="4" fill="${c.dark}"/></g>`;
const timer = (c, r) => dot(0, 0, r, c.dark, `stroke="${c.cream}" stroke-width="${r * .12}"`) + `<path d="M0 0V${-r * .8}A${r * .8} ${r * .8} 0 0 1 ${r * .76} ${r * .25}z" fill="${c.lit}"/>`;
// Honu, the Nexus robot, simplified from its CAD model and drawn in that picture's own coordinates:
// two wide rear wheels, two smaller steered ones under geared plates, an open chassis with a box inside
const honu = c => {
  const poly = (pts, fill, more = '') => `<path d="M${pts}z" fill="${fill}" stroke="${c.dark}" stroke-width="9" stroke-linejoin="round" ${more}/>`;
  const wheel = (x, y, R, dx, dy) => { const face = (px, py, r, fill, more = '') => `<ellipse cx="${px}" cy="${py}" rx="${r}" ry="${r * .69}" transform="rotate(61 ${px} ${py})" fill="${fill}" ${more}/>`, ex = R * .485, ey = R * .875;
    return face(x + dx, y + dy, R, c.dark) + `<path d="M${x - ex} ${y - ey}l${dx} ${dy}L${x + dx + ex} ${y + dy + ey}L${x + ex} ${y + ey}z" fill="${c.dark}"/>`
      + range(3).map(i => { const k = (i + 1) / 4, t = -1.9 + i * .55, px = R * (cos(t) * .485 - sin(t) * -.69 * -.875), py = R * (cos(t) * .875 + sin(t) * .69 * .485); return line(`M${x + px * -1 + dx * .2} ${y - py + dy * .2}l${dx * .6} ${dy * .6}`, c.mid, 8, 'opacity=".55"'); }).join('')
      + face(x, y, R - 5, c.mid, `stroke="${c.dark}" stroke-width="10"`) + face(x, y, R * .7, c.dark) + face(x, y, R * .36, c.lit) + face(x, y, R * .1, c.dark); };
  const gear = (x, y) => `<ellipse cx="${x}" cy="${y + 12}" rx="48" ry="28" fill="${c.dark}"/><ellipse cx="${x}" cy="${y}" rx="46" ry="26" fill="${c.lit}" stroke="${c.dark}" stroke-width="6"/>`;
  const turtle = `<g transform="matrix(.87 .5 0 1 752 672)" fill="${c.cream}"><ellipse rx="42" ry="31"/><circle cx="54" cy="-4" r="13"/><path d="M22 -26q22-26 36-24q-6 24-20 34zM22 26q22 26 36 24q-6-24-20-34zM-26 -22q-16-18-26-14q0 16 14 24zM-26 22q-16 18-26 14q0-16 14-24z"/><path d="M-14 -16h28l12 16-12 16h-28l-12-16z" fill="none" stroke="${c.mid}" stroke-width="7"/></g>`;
  return `<g transform="scale(.158) translate(-900 -604)">` + wheel(910, 350, 146, 130, -72) + wheel(1345, 655, 105, 95, -52)
    + poly('640 525L880 385L1240 685L1030 830', c.dark) + poly('865 362L990 328L1355 530V580L1285 542L1222 580L1206 668L870 480', c.shade)
    + line('M690 512L882 412M745 552L940 447', c.lit, 17)
    + poly('840 537L930 577V690L840 630', c.lit) + poly('930 577L1105 478V600L930 690', c.sand2) + poly('840 537L1013 432L1105 478L930 577', c.cream)
    + line('M940 655L1200 505', c.dark, 34) + line('M940 655L1200 505', c.cream, 18)
    + poly('1245 460L1320 417L1475 508L1370 565', c.cream) + gear(1375, 505)
    + poly('598 532L672 518L1028 712V776L838 852L604 722', c.mid) + turtle
    + wheel(390, 663, 146, 130, -72) + wheel(867, 953, 105, 95, -52) + poly('748 748L868 680L1030 768L905 840', c.cream) + gear(918, 768) + '</g>';
};
// The base station: a solar panel on a mast, talking to the robot
const station = c => line('M0 -20V92M-22 92H22M0 40L-18 92M0 40L18 92', c.dark, 7) + `<path d="M-58 -8L44 -40L60 2L-42 36z" fill="${c.dark}" stroke="${c.cream}" stroke-width="6" stroke-linejoin="round"/>` + line('M-24 -19L-8 25M10 -29L26 13M-50 14L52 -19', c.lit, 3.5)
  + line('M52 -38V-74', c.dark, 5) + dot(52, -78, 7, c.dark) + line('M66 -90A18 18 0 0 1 66 -66M78 -101A34 34 0 0 1 78 -55', c.dark, 5);
// Carbon dioxide, with the sun as the carbon atom
const co2 = c => line('M-74 -9H74M-74 9H74', c.dark, 7) + [-76, 76].map(x => dot(x, 0, 29, c.dark) + `<ellipse cx="${x}" cy="0" rx="12" ry="15" fill="none" stroke="${c.cream}" stroke-width="6.5"/>`).join('')
  + dot(0, 0, 36, 'url(#sun)', `stroke="${c.dark}" stroke-width="5"`) + line('M11 -11A16 16 0 1 0 11 11', c.dark, 7.5);
const pylon = (x, y, s, col) => at(x, y, s, line('M-26 100L-8 0L0 -40L8 0L26 100M-34 -4H34M-26 20H26M-14 40L20 70M14 40L-20 70M-20 70L26 100M20 70L-26 100M-34 -4L0 -22L34 -4', col, 5));
// Kappa, Theta, Pi drawn as board traces, with a via at the ends. The theta is the sun
const greek = c => { const w = 15, k = 'M-104 -36V36M-60 -36L-96 0L-60 36', p = 'M54 -36H108M63 -36V36M99 -36V36';
  return line(k + p, c.dark, w) + dot(0, 0, 38, 'url(#sun)', `stroke="${c.dark}" stroke-width="13"`) + line('M-15 0H15', c.dark, 12) + [[-104, -36], [-104, 36], [-60, -36], [-60, 36], [63, 36], [99, 36]].map(([x, y]) => dot(x, y, 5, c.cream)).join(''); };
const towers = c => [[-80, 0, 44, c.dark], [-26, -34, 48, c.mid], [32, 22, 44, c.dark]].map(([x, y, w, f], b) => rect(x, y, w, 88 - y, 3, f)
  + range(Math.floor((80 - y) / 18)).map(r => range(3).map(k => rect(x + 7 + k * (w - 10) / 3, y + 9 + r * 18, (w - 22) / 3, 9, 1, (r * 2 + k + b) % 3 ? c.lit : c.cream)).join('')).join('')).join('')
  + line('M88 88V-74M-52 -74H98M88 -92L-52 -74M88 -92L98 -74M88 -92V-74', c.sign, 6) + line('M-34 -74v34', c.sign, 4) + rect(-46, -40, 24, 12, 2, c.sign) + rect(90, -74, 13, 20, 2, c.sign);

const SYMBOLS = [
  { // GPS-RTK: a satellite, the wide circle of ordinary GPS, and the one bright point left
    pop: c => line('M0 0V78', c.dark, 7) + `<ellipse cx="0" cy="84" rx="56" ry="17" fill="${c.dark}"/><ellipse cx="0" cy="84" rx="36" ry="10" fill="none" stroke="${c.lit}" stroke-width="3"/>` + dot(0, 84, 6, c.cream) + at(0, -34, .96, satellite(c), -18),
    cover: c => [[30, 120], [84, 104], [226, 118], [372, 96], [352, 244], [318, 296], [372, 330], [332, 376], [16, 206], [196, 98]].map(([x, y], i) => dot(x, y, i % 3 ? 2 : 3.2, c.cream)).join('') + line('M0 282H400M158 90V400', c.mid, 2.5) + dot(158, 282, 122, c.lit, `fill-opacity=".16" stroke="${c.lit}" stroke-width="4"`) + [82, 42].map(r => dot(158, 282, r, 'none', `stroke="${c.mid}" stroke-width="2.5"`)).join('')
      + line('M290 176L170 272', c.cream, 4, 'stroke-dasharray="1 12"') + glow(158, 282, 11) + at(306, 158, .86, satellite(c), 38) },
  { // RISC-V: the sun is the die, traces run out to the edge of the board
    pop: c => chip(c),
    cover: c => { let d = '', v = '';
      range(5).forEach(i => { const p = -44 + i * 22, o = (i - 2) * 26; d += `M200 250m${p} -76v-${20 + abs(i - 2) * 8}l${o} -26V${96 + (i % 2) * 22}M200 250m${p} 76v${14 + abs(i - 2) * 8}l${o} 26V400M200 250m-76 ${p}h-${20 + abs(i - 2) * 10}l-26 ${o}H${i % 2 ? 26 : 0}M200 250m76 ${p}h${20 + abs(i - 2) * 10}l26 ${o}H${i % 2 ? 374 : 400}`;
        v += dot(200 + p + o, 94 + (i % 2) * 22, 6, c.dark, `stroke="${c.lit}" stroke-width="4"`); if (i % 2) v += [20, 380].map(x => dot(x, 250 + p + o, 6, c.dark, `stroke="${c.lit}" stroke-width="4"`)).join(''); });
      return line(d, c.lit, 4) + v + dot(200, 250, 170, 'url(#halo)') + at(200, 250, .84, chip(c)); } },
  { // Power board: 12 V in on two thick traces, 5 V out on three, a bolt between
    pop: c => dot(0, 0, 76, 'url(#sun)') + `<path d="M18 -94L-52 14h42L-24 94L54 -22H8z" fill="${c.dark}"/>`,
    cover: c => line('M0 208H52L82 238H120M0 312H52L82 282H120', c.lit, 17) + line('M280 226H306L346 186H400M280 260H400M280 294H306L346 334H400', c.cream, 9)
      + rect(108, 160, 184, 200, 16, c.dark, `stroke="${c.lit}" stroke-width="5"`) + [[128, 180], [272, 180], [128, 340], [272, 340]].map(([x, y]) => dot(x, y, 8, c.mid, `stroke="${c.lit}" stroke-width="4"`)).join('') + glow(200, 260, 58) + at(200, 260, .82, `<path d="M18 -94L-52 14h42L-24 94L54 -22H8z" fill="${c.dark}"/>`) },
  { // COUP: one card turned over
    pop: c => at(-1, 20, .88, hand(c)),
    cover: c => range(12).map(i => { const a = PI + i * PI / 11.5, b = a + PI / 26; return `<path d="M210 330L${210 + 460 * cos(a)} ${330 + 460 * sin(a)}L${210 + 460 * cos(b)} ${330 + 460 * sin(b)}z" fill="${c.lit}" opacity=".2"/>`; }).join('') + at(196, 268, 1.5, hand(c)) },
  { // promptperday: a page part-way through, and the time left
    pop: c => at(-8, 0, 1, page(c)) + at(52, 28, .92, pencil(c)),
    cover: c => range(35).map(i => rect(22 + (i % 7) * 52, 112 + floor(i / 7) * 58, 44, 50, 6, c.cream, `opacity="${i < 17 ? .5 : .2}"`)).join('') + at(166, 276, 1.42, page(c)) + at(306, 178, 1, timer(c, 54)) + at(286, 330, 1.05, pencil(c)) },
  { // Cornell Nexus: Honu crossing the beach, with its base station behind
    pop: c => at(0, 22, 1, honu(c)),
    cover: c => glow(284, 140, 50) + rect(0, 156, 400, 58, 0, c.mid) + line('M0 174q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0M-20 196q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0', c.lit, 4) + rect(0, 214, 400, 186, 0, c.sand)
      + range(6).map(i => line(`M${124 - i * 25} ${334 - i * 15.2}l30 -17`, c.mid, 7, `opacity="${.6 - i * .07}"`)).join('')
      + at(62, 176, .86, station(c)) + at(246, 296, 1.4, honu(c)) },
  { // Energy Transition Club: carbon dioxide over the power lines
    pop: c => line('M0 30V92', c.dark, 7) + at(0, 6, 1, co2(c)),
    cover: c => dot(200, 170, 130, 'url(#halo)') + at(200, 166, 1.55, co2(c)) + rect(0, 360, 400, 40, 0, c.dark) + pylon(70, 288, .74, c.dark) + pylon(204, 288, .74, c.dark) + pylon(338, 288, .74, c.dark) + line('M-64 285Q3 316 45 285M95 285Q137 316 179 285M229 285Q271 316 313 285M363 285Q405 316 460 285', c.dark, 3) },
  { // Kappa Theta Pi: the letters
    pop: c => at(0, 48, .88, greek(c)),
    cover: c => range(8).map(i => dot(200, 206, 96 + i * 30, 'none', `stroke="${c.mid}" stroke-width="5" opacity="${.62 - i * .06}"`)).join('') + dot(200, 206, 130, 'url(#halo)') + at(199, 206, 1.55, greek(c)) },
  { // SCIIS Lab: three case studies going up under a crane
    pop: c => towers(c),
    cover: c => glow(116, 150, 48) + line(range(9).map(i => `M${i * 50} 100V400`).join('') + range(7).map(i => `M0 ${100 + i * 50}H400`).join(''), c.mid, 1.5, 'opacity=".35"') + at(196, 234, 1.5, towers(c)) + rect(0, 364, 400, 36, 0, c.dark) },
];
function colours(rec) { return { dark: rec.vinyl[0], mid: rec.vinyl[1], lit: rec.vinyl[2], cream: '#fff6e6', sand: rec.sky[3], shade: '#b23f58', sand2: '#e9b27c', sign: rec.sign || rec.vinyl[1] }; }
function picture(rec, i, pop) {
  const c = colours(rec), n = pop ? 200 : 400, art = SYMBOLS[i][pop ? 'pop' : 'cover'](c);
  const defs = `<radialGradient id="sun"><stop offset=".45" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffd091"/></radialGradient><radialGradient id="halo"><stop offset=".3" stop-color="#ffe2b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="sky" x2="0" y2="1">${rec.sky.slice(0, 3).map((s, k) => `<stop offset="${[0, .5, 1][k]}" stop-color="${s}"/>`).join('')}</linearGradient>`
    // A cream paper edge, so the cut-out reads against any record
    + `<filter id="edge" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="4"/><feGaussianBlur stdDeviation="1"/><feComponentTransfer result="a"><feFuncA type="linear" slope="6" intercept="-2"/></feComponentTransfer><feFlood flood-color="#fffaf0"/><feComposite in2="a" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const body = pop ? `<g filter="url(#edge)">${art}</g>` : rect(0, 0, 400, 400, 0, 'url(#sky)') + art;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n * 3}" height="${n * 3}" viewBox="${pop ? '-112 -112 224 224' : '0 0 400 400'}"><defs>${defs}</defs>${body}</svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
