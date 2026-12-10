// Motor de la Baraja de las Estaciones: reglas, generador y curva de dificultad, sin DOM (se prueba con node test.js).
// Carta del tablero: { row, x, r (1..13, 0 = comodín), s (palo 0..3, -1 comodín), cov: [índices que la tapan], lock, vine (pareja o -1), wild }.
// Estado: { cards, gone: [bool], stock: [{r,s}] (se roba del final), waste: [{r,s}] (arriba = último), open: [bool x4] palos abiertos, streak, best, blind }.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const SUITS = 4, MAX_ACROSS = 7; // como mucho 7 cartas de ancho: en 375 px cada carta mide ≥ 44 px
const up = r => r % 13 + 1, down = r => (r + 11) % 13 + 1; // el As enlaza con el Rey
const fits = (a, b) => a === 0 || b === 0 || up(a) === b || down(a) === b;
const free = (st, i) => st.cards[i].cov.every(j => st.gone[j]);
const topCard = st => st.waste[st.waste.length - 1];
// motivo por el que no se puede jugar la carta i ('' = se puede): la interfaz lo usa para explicar el toque
function why(st, i) {
  const c = st.cards[i];
  if (st.gone[i]) return 'gone';
  if (!free(st, i)) return 'covered';
  if (c.lock && !st.open[c.s]) return 'lock';               // candado: se abre al jugar del tablero una carta de su palo
  if (c.vine >= 0 && !st.gone[c.vine] && !free(st, c.vine)) return 'vine'; // enredadera: las dos atadas tienen que estar destapadas
  if (!fits(c.r, topCard(st).r)) return 'fit';
  return '';
}
const canPlay = (st, i) => !why(st, i);
function play(st, i) {
  if (why(st, i)) return false;
  const c = st.cards[i]; st.gone[i] = true; st.waste.push({ r: c.r, s: c.s });
  if (c.s >= 0) st.open[c.s] = true;
  st.streak++; st.best = Math.max(st.best, st.streak); return true;
}
function draw(st) { if (!st.stock.length) return false; st.waste.push(st.stock.pop()); st.streak = 0; return true }
const won = st => st.gone.every(Boolean);
const stuck = st => !won(st) && !st.stock.length && !st.cards.some((_, i) => canPlay(st, i));
// las cartas no cambian tras repartir: se comparten entre copias
const clone = st => ({ ...st, gone: st.gone.slice(), stock: st.stock.slice(), waste: st.waste.slice(), open: st.open.slice() });
// juega una solución (índice de carta o -1 = robar) con las mismas funciones que la interfaz
function replay(st0, sol) { const s = clone(st0); for (const m of sol) if (!(m < 0 ? draw(s) : play(s, m))) return null; return won(s) ? s : null }

// ---------- formas del tablero (filas de posiciones x; una carta ocupa 2 unidades de ancho) ----------
const centered = n => Array.from({ length: n }, (_, m) => 2 * m - (n - 1));
function colinas(n, h, extra) { // n picos de altura h que comparten la carta del borde, más filas extra debajo
  const span = 2 * (h - 1), mid = (n - 1) * span / 2, rows = [];
  for (let k = 0; k < h; k++) { const xs = new Set(); for (let p = 0; p < n; p++) for (let m = 0; m <= k; m++) xs.add(p * span - k + 2 * m - mid); rows.push([...xs].sort((a, b) => a - b)) }
  for (let e = 0, w = rows[h - 1].length; e < extra; e++) { w = w >= MAX_ACROSS ? w - 1 : w + 1; rows.push(centered(w)) }
  return rows;
}
const hexa = (a, k) => [...Array.from({ length: k - a + 1 }, (_, i) => a + i), ...Array.from({ length: k - a }, (_, i) => k - 1 - i)].map(centered); // de a cartas a k y vuelta
const muro = (w, n, s = 0) => Array.from({ length: n }, (_, i) => centered((i + s) % 2 ? w - 1 : w));
// SHAPES[forma][tier] = variantes de tamaño parecido; levelSpec las va turnando para que niveles seguidos no repitan tablero
const SHAPES = {
  colinas: [[[2, 3, 0], [1, 4, 0], [3, 2, 1], [2, 2, 1], [4, 2, 0]], [[3, 3, 0], [1, 5, 0], [2, 3, 1], [4, 2, 1]], [[2, 4, 0], [3, 2, 2], [2, 2, 3], [1, 5, 1]],
    [[2, 4, 1], [3, 2, 3], [2, 3, 2], [2, 2, 4]], [[3, 3, 2], [1, 4, 3], [4, 2, 3], [2, 3, 3]], [[2, 4, 2], [3, 2, 4], [1, 4, 4], [4, 2, 4]],
    [[3, 3, 3], [4, 2, 4], [1, 5, 3], [2, 3, 4]]].map(t => t.map(a => () => colinas(...a))),
  diamante: [[[1, 3], [2, 3]], [[1, 4], [2, 4]], [[1, 4], [2, 4], [3, 5]], [[1, 5], [2, 5], [4, 6]], [[1, 5], [4, 6], [5, 7], [3, 6]],
    [[1, 5], [5, 7], [3, 6]], [[3, 6], [5, 7], [1, 5], [2, 6]]].map(t => t.map(a => () => hexa(...a))),
  muro: [[[6, 3], [6, 3, 1]], [[7, 3], [7, 3, 1]], [[7, 3], [7, 3, 1], [6, 4]], [[7, 4], [7, 4, 1], [6, 5], [6, 5, 1]], [[7, 4], [7, 4, 1], [6, 5], [6, 5, 1]],
    [[7, 5], [7, 5, 1], [6, 6], [6, 6, 1]], [[7, 5], [7, 5, 1], [6, 6], [6, 6, 1]]].map(t => t.map(a => () => muro(...a))),
};

// ---------- generador: construye una partida ganadora hacia delante y la comprueba con play()/draw() ----------
// p: { shape, tier, variant, wilds, locks, vines, blind, slack, run: [mín, extra] }
function deal(p, r) {
  const vs = SHAPES[p.shape][p.tier], cards = [];
  vs[(p.variant || 0) % vs.length]().forEach((xs, row) => xs.forEach(x => cards.push({ row, x, r: 1, s: 0, cov: [], lock: false, vine: -1, wild: false })));
  cards.forEach(c => c.cov = cards.map((d, j) => d.row === c.row + 1 && Math.abs(d.x - c.x) <= 1 ? j : -1).filter(j => j >= 0));
  const plain = i => !cards[i].wild && !cards[i].lock && cards[i].vine < 0, idx = cards.map((_, i) => i);
  const pick = ok => { const c = idx.filter(ok); return c.length ? c[Math.floor(r() * c.length)] : -1 };
  for (let k = 0; k < p.wilds; k++) { const i = pick(plain); if (i >= 0) cards[i].wild = true }
  // cada candado lleva un palo distinto, reservado: ninguna carta de ese palo sale antes de que el candado quede destapado
  const lockSuits = [0, 1, 2, 3].sort(() => r() - .5).slice(0, Math.min(3, p.locks));
  for (const s of lockSuits) { const i = pick(i => plain(i) && cards[i].cov.length); if (i >= 0) Object.assign(cards[i], { lock: true, s }) }
  const mate = i => cards.findIndex((d, j) => plain(j) && d.row === cards[i].row && d.x === cards[i].x + 2);
  for (let k = 0; k < p.vines; k++) { const i = pick(i => plain(i) && mate(i) >= 0); if (i >= 0) { const j = mate(i); cards[i].vine = j; cards[j].vine = i } }

  const st = { cards, gone: cards.map(() => false), stock: [], waste: [], open: [false, false, false, false], streak: 0, best: 0, blind: !!p.blind };
  const rand = () => ({ r: 1 + Math.floor(r() * 13), s: Math.floor(r() * SUITS) }), runLen = () => p.run[0] + Math.floor(r() * (p.run[1] + 1));
  const first = rand(), seq = [], sol = []; let cur = first, run = runLen(), left = cards.length;
  while (left) {
    const pool = [0, 1, 2, 3].filter(s => !cards.some((d, j) => d.lock && d.s === s && !st.gone[j] && !free(st, j)));
    const cand = idx.filter(i => !st.gone[i] && free(st, i) && (cards[i].vine < 0 || st.gone[cards[i].vine] || free(st, cards[i].vine)) && (!cards[i].lock || st.open[cards[i].s]));
    if (cand.length && run > 0) {
      const i = cand[Math.floor(r() * cand.length)], c = cards[i];
      if (c.wild) { c.r = 0; c.s = -1 }
      else { c.r = cur.r === 0 ? 1 + Math.floor(r() * 13) : r() < .5 ? up(cur.r) : down(cur.r);
        if (!c.lock) c.s = pool[Math.floor(r() * pool.length)] }
      st.gone[i] = true; if (c.s >= 0) st.open[c.s] = true; cur = c; sol.push(i); run--; left--;
    } else { if (seq.length > 120) return null; cur = rand(); seq.push(cur); sol.push(-1); run = runLen() }
  }
  st.gone = cards.map(() => false); st.open = [false, false, false, false];
  st.stock = [...Array.from({ length: p.slack }, rand), ...seq.reverse()]; st.waste = [first];
  return replay(st, sol) ? Object.assign(st, { solution: sol }) : null;
}
function generate(p, seed) {
  for (let t = 0; t < 40; t++) { const st = deal(p, rng(seed * 31 + t * 7919)); if (st) return st }
  return generate({ ...p, locks: 0, vines: 0 }, seed + 1); // sin reglas que bloqueen siempre sale
}

// ---------- curva de dificultad ----------
const WORLD_LEN = 30;
const MECH_AT = { wild: 1, blind: 2, lock: 3, shapes: 4, vine: 5, short: 6, mix: 7, big: 8 };
const MODE_TUNE = { facil: { off: 0, undos: 5, slack: 10 }, medio: { off: 20, undos: 3, slack: 6 }, dificil: { off: 45, undos: 1, slack: 4 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.min(10, Math.floor((l - 1) / WORLD_LEN)), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1, d = l + M.off, has = m => w >= MECH_AT[m];
  const f = Math.min(1, d / 300), mix = has('mix') ? 1 : 0, k = l % 3;
  return { world: w, boss, tier: Math.min(boss ? 6 : 5, Math.floor(d / 50) + (boss ? 1 : 0) + (has('big') ? 1 : 0)),
    shape: has('shapes') && k ? (k === 1 ? 'diamante' : 'muro') : 'colinas', variant: has('shapes') ? Math.floor((l - 1) / 3) : l - 1,
    wilds: has('wild') ? 1 + (boss ? 1 : 0) : 0, blind: has('blind'),
    locks: has('lock') ? 1 + Math.floor(f * 2) + mix : 0, vines: has('vine') ? 1 + Math.floor(f * 2) + mix : 0,
    slack: Math.max(1, M.slack - (has('short') ? 2 : 0) - Math.floor(f * 2)), run: d < 60 ? [3, 4] : [2, 4], undos: M.undos };
}
function makeLevel(l, mode, seed) {
  const p = levelSpec(l, mode), st = generate(p, seed);
  let runMax = 0; for (let k = 0, n = 0; k < st.solution.length; k++) { n = st.solution[k] < 0 ? 0 : n + 1; runMax = Math.max(runMax, n) }
  st.spec = p; st.goal = Math.min(runMax, 5 + Math.floor(p.world / 3)); // racha para la tercera estrella
  return st;
}
if (typeof module !== 'undefined') module.exports = { rng, fits, free, why, canPlay, play, draw, won, stuck, clone, replay, topCard, SHAPES, deal, generate, levelSpec, makeLevel, WORLD_LEN, MECH_AT, MODE_TUNE };
