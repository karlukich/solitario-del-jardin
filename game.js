// Baraja de las Estaciones: tablero, toques y animaciones. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const NS = 'http://www.w3.org/2000/svg', CW = 1.84, CH = 2.5, ROW = 1.3; // tamaño de carta y paso entre filas (unidades del SVG)
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUIT_NAMES = ['flor', 'hoja', 'gota', 'sol'];
// palos del jardín dibujados en una caja de ±1
const SUIT = [
  `${[0, 1, 2, 3, 4].map(i => `<circle cx="${(Math.cos(i * 1.257 - 1.57) * .52).toFixed(2)}" cy="${(Math.sin(i * 1.257 - 1.57) * .52).toFixed(2)}" r=".4"/>`).join('')}<circle r=".3" fill="#FFE066"/>`,
  `<path d="M0 -1C.78 -.5 .78 .5 0 1C-.78 .5 -.78 -.5 0 -1z"/><path d="M0 -.7V.8" stroke="#fff" stroke-width=".1" opacity=".7"/>`,
  `<path d="M0 -1C.5 -.3 .72 .05 .72 .35A.72 .72 0 0 1 -.72 .35C-.72 .05 -.5 -.3 0 -1z"/><ellipse cx="-.25" cy=".3" rx=".13" ry=".24" fill="#fff" opacity=".6"/>`,
  `<circle r=".46"/><g stroke-width=".16" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<path d="M${(Math.cos(a) * .64).toFixed(2)} ${(Math.sin(a) * .64).toFixed(2)}L${(Math.cos(a) * .94).toFixed(2)} ${(Math.sin(a) * .94).toFixed(2)}"/>` }).join('')}</g>`,
];
const suit = (s, x, y, k) => `<g class="su" transform="translate(${x} ${y}) scale(${k})" style="fill:var(--s${s});stroke:var(--s${s})">${SUIT[s]}</g>`;
const STAR = 'M0 -1L.29 -.4L.95 -.31L.47 .15L.59 .81L0 .5L-.59 .81L-.47 .15L-.95 -.31L-.29 -.4z';
let st, svgEl, pos = [], stockAt, wasteAt, hist = [], undos = 0, usedUndo = false, busy = false;

// cara de una carta {r,s} centrada en 0,0
function face(c) {
  if (c.r === 0) return `<rect class="face" style="fill:url(#solRain) #FFF3BF" x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" rx=".2"/><path class="wst" transform="translate(-.55 -.75) scale(.3)" d="${STAR}"/>` +
    [0, 1, 2, 3].map(s => suit(s, s % 2 ? .38 : -.38, s < 2 ? .05 : .75, .3)).join('');
  return `<rect class="face" x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" rx=".2"/>` +
    `<text class="rk" x="-.5" y="-.5" style="fill:color-mix(in srgb, var(--s${c.s}) 70%, #1B1F3B)">${RANKS[c.r]}</text>` + suit(c.s, .5, -.78, .27) + suit(c.s, 0, .5, .58);
}
const back = () => `<rect class="back" x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" rx=".2"/><rect class="backin" x="${-CW / 2 + .16}" y="${-CH / 2 + .16}" width="${CW - .32}" height="${CH - .32}" rx=".12"/>` +
  `<g class="backfl" transform="scale(.42)">${SUIT[0]}</g>`;
const lockIcon = s => `<g class="lk" transform="translate(.48 -.74)"><path d="M-.18 -.05v-.14a.18 .18 0 0 1 .36 0v.14" fill="none"/><rect x="-.27" y="-.06" width=".54" height=".42" rx=".08" style="fill:${s < 0 ? '#868E96' : `var(--s${s})`}"/><circle cy=".14" r=".07" fill="#fff"/></g>`;

function place() {
  const xs = st.cards.map(c => c.x), minX = Math.min(...xs), rows = Math.max(...st.cards.map(c => c.row)) + 1;
  const bw = Math.max(...xs) - minX + 2, W = Math.max(bw, 6.4), off = (W - bw) / 2, Hb = (rows - 1) * ROW + CH;
  pos = st.cards.map(c => [c.x - minX + 1 + off, c.row * ROW + CH / 2]);
  const sy = Hb + .8 + CH / 2, H = sy + CH / 2 + .1; stockAt = [W / 2 - 1.4, sy]; wasteAt = [W / 2 + 1.3, sy];
  const box = svgEl.getBoundingClientRect(), A = box.height / box.width || 1.4, vbW = Math.max(W + .3, H / A), vbH = vbW * A;
  svgEl.setAttribute('viewBox', `${-(vbW - W) / 2} ${-(vbH - H) / 2} ${vbW} ${vbH}`);
}
function render(o = {}) {
  const show = (i, c) => !free(st, i) && st.blind ? back() + (c.lock && !st.open[c.s] ? lockIcon(-1) : '') : face(c) + (c.lock && !st.open[c.s] ? lockIcon(c.s) : '');
  let h = st.cards.map((c, i) => st.gone[i] ? '' : `<g class="card${free(st, i) ? '' : ' cov'}${o.fresh && o.fresh.includes(i) ? ' new' : ''}" data-i="${i}" transform="translate(${pos[i][0]} ${pos[i][1]})">${show(i, c)}</g>`).join('');
  st.cards.forEach((c, i) => { if (c.vine > i && !st.gone[i] && !st.gone[c.vine]) { const [x1, y1] = pos[i], [x2] = pos[c.vine], y = y1 - .3, m = (x1 + x2) / 2;
    h += `<g class="vine"><path d="M${x1} ${y}Q${(x1 + m) / 2} ${y - .4} ${m} ${y}T${x2} ${y}"/><ellipse class="leaf" cx="${m - .35}" cy="${y - .15}" rx=".22" ry=".11" transform="rotate(-30 ${m - .35} ${y - .15})"/><ellipse class="leaf" cx="${m + .35}" cy="${y + .12}" rx=".22" ry=".11" transform="rotate(30 ${m + .35} ${y + .12})"/></g>` } });
  const n = st.stock.length, wt = st.waste.length - (o.hideTop ? 1 : 0);
  h += `<g class="card pile${n ? '' : ' empty'}" data-i="-1" transform="translate(${stockAt[0]} ${stockAt[1]})">${n ? back() + `<text class="cnt" y=".3">${n}</text>` : `<rect class="slot" x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" rx=".2"/>`}</g>`;
  if (wt > 1) h += `<g class="under" transform="translate(${wasteAt[0] - .28} ${wasteAt[1]}) rotate(-6)">${face(st.waste[wt - 2])}</g>`;
  if (wt > 0) h += `<g class="top" transform="translate(${wasteAt[0]} ${wasteAt[1]})">${face(st.waste[wt - 1])}</g>`;
  svgEl.innerHTML = `<defs><linearGradient id="solRain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD6E7"/><stop offset=".5" stop-color="#FFF3BF"/><stop offset="1" stop-color="#D0EBFF"/></linearGradient></defs>` + h;
}
const ICON_DECK = '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="12" height="16" rx="2"/><path d="M5 7v12a2 2 0 0 0 2 2h9"/></svg>';
const ICON_RUN = '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>';
function hud() {
  const n = st.cards.length, g = st.gone.filter(Boolean).length;
  S.hud({ progress: g / n, count: `${g}/${n}`, badge: undos, actionOff: !undos || !hist.length, low: st.stock.length <= 2,
    meter: `<span aria-label="Cartas en el mazo">${ICON_DECK}${st.stock.length}</span> <span aria-label="Racha">${ICON_RUN}${st.streak}</span>` });
}
// una carta vuela hasta el montón de abajo; el estado lógico ya cambió
function fly(from, html, flipFrom, then) {
  if (S.reduce) { render(); return then() }
  busy = true; render({ hideTop: true });
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'flying'); g.innerHTML = flipFrom ? back() : html; svgEl.appendChild(g);
  const t0 = performance.now(), dur = 280, [xa, ya] = from, [xb, yb] = wasteAt; let flipped = !flipFrom;
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = k * k * (3 - 2 * k);
    if (!flipped && e >= .5) { flipped = true; g.innerHTML = html }
    const sx = flipFrom ? Math.max(.05, Math.abs(1 - 2 * e)) : 1;
    g.setAttribute('transform', `translate(${xa + (xb - xa) * e} ${ya + (yb - ya) * e - Math.sin(Math.PI * e) * .8}) scale(${sx} 1)`);
    if (k < 1) return requestAnimationFrame(step); busy = false; then() };
  requestAnimationFrame(step);
}
const freeSet = () => st.cards.map((_, i) => i).filter(i => !st.gone[i] && free(st, i));
function after(freeBefore) {
  const fresh = freeSet().filter(i => !freeBefore.includes(i)); render({ fresh }); hud();
  if (won(st)) { const stars = 1 + (st.best >= st.goal ? 1 : 0) + (usedUndo ? 0 : 1);
    const more = [st.best < st.goal ? `juega ${st.goal} seguidas sin robar` : '', usedUndo ? 'gana sin deshacer' : ''].filter(Boolean).join(' y ');
    return S.end(true, { stars, sub: `Racha máxima: ${st.best} cartas seguidas.${more ? ` Para otra estrella, ${more}.` : ''}` }) }
  if (stuck(st)) { if (undos && hist.length) S.tip('Se acabó el mazo y no quedan jugadas: deshaz alguna jugada o pulsa Reiniciar.');
    else S.end(false, { why: 'stuck', title: '¡Sin cartas!', sub: 'Se acabó el mazo sin jugadas. Consejo: antes de robar, juega todas las cartas que puedas.' }) }
}
function tap(i) {
  if (S.done || busy) return;
  if (i < 0) { // robar del mazo
    if (!st.stock.length) { S.sfx('bump'); S.buzz(20); return S.tip('El mazo está vacío.') }
    hist.push(clone(st)); const fb = freeSet(); draw(st); S.sfx('tap'); S.buzz(6);
    return fly(stockAt, face(topCard(st)), true, () => after(fb));
  }
  const c = st.cards[i], w = why(st, i);
  if (w === 'gone') return;
  if (w === 'covered') { S.sfx('soft'); return S.tip('Esa carta está tapada: primero juega las que tiene encima.') }
  if (w) { S.sfx('bump'); S.buzz([20, 30, 20]); S.shake();
    if (w === 'lock') S.tip(`Candado: se abre al jugar del tablero una carta de ${SUIT_NAMES[c.s]}.`);
    if (w === 'vine') S.tip('Enredadera: su compañera también tiene que estar destapada.');
    if (w === 'fit') S.tip(`No va: tiene que ser una más o una menos que la del montón (${RANKS[topCard(st).r]}).`);
    return }
  hist.push(clone(st)); const fb = freeSet(), opened = st.open.slice();
  play(st, i); S.stat('cards'); S.statMax('racha', st.streak); S.sfx('pop'); S.buzz(8);
  const unlocked = st.open.some((o, s) => o && !opened[s] && st.cards.some((d, j) => d.lock && d.s === s && !st.gone[j]));
  fly(pos[i], face(c), false, () => {
    if (unlocked) { S.sfx('crack'); S.tip('¡Clic! Se ha abierto un candado.') }
    else if (st.streak === 5 || st.streak === 10 || st.streak === 15) { S.sfx('clear'); S.tip(`¡Racha de ${st.streak}!`) }
    after(fb);
  });
}
function undo() {
  if (!undos || !hist.length || busy || S.done) return;
  st = hist.pop(); undos--; usedUndo = true; S.sfx('spin'); render(); hud(); S.tip('');
}

return {
  key: 'solitario', title: 'Baraja de las Estaciones', logo: 'Baraja de las<br>Estaciones', tagline: 'Recoge la baraja que el viento esparció',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Toca una carta libre que sea una más o una menos que la del montón de abajo. Si no hay, toca el mazo.',
  modeInfo: { facil: '5 deshacer · mazo holgado', medio: '3 deshacer', dificil: '1 deshacer · mazo justo' },
  actionLabel: 'Deshacer', actionIcon: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  stats: [{ key: 'cards', label: 'cartas recogidas' }, { key: 'racha', label: 'racha más larga' }],
  medals: [
    { id: 'c1k', name: 'Mil cartas', desc: 'Recoge 1.000 cartas', ok: s => s.cards >= 1000 },
    { id: 'c10k', name: 'Baraja infinita', desc: 'Recoge 10.000 cartas', ok: s => s.cards >= 10000 },
    { id: 'r10', name: 'Buena racha', desc: 'Juega 10 cartas seguidas sin robar', ok: s => s.racha >= 10 },
    { id: 'r20', name: 'Imparable', desc: 'Juega 20 cartas seguidas sin robar', ok: s => s.racha >= 20 },
  ],
  // colores: flor, hoja, gota, sol y dorso
  skins: [
    { id: 'jardin', name: 'Jardín', colors: ['#E64980', '#2F9E44', '#1C7ED6', '#F08C00', '#2B8A3E'], need: null },
    { id: 'pastel', name: 'Pastel', colors: ['#F783AC', '#69DB7C', '#74C0FC', '#FFA94D', '#B197FC'], need: { stars: 30 } },
    { id: 'otono', name: 'Otoño', colors: ['#C2255C', '#5C940D', '#1864AB', '#E8590C', '#8B5A2B'], need: { stars: 100 } },
    { id: 'noche', name: 'Noche', colors: ['#F06595', '#40C057', '#4DABF7', '#FAB005', '#364FC7'], need: { medal: 'd7' } },
    { id: 'acuarela', name: 'Acuarela', colors: ['#FF8787', '#51CF66', '#339AF0', '#FCC419', '#E599F7'], need: { medal: 'w5' } },
    { id: 'joyas', name: 'Joyas', colors: ['#A61E4D', '#087F5B', '#1864AB', '#E67700', '#5F3DC4'], need: { medal: 'w10' } },
  ],
  introSprite: (c, i) => `<svg viewBox="-1.2 -1.5 2.4 3"><rect x="-1" y="-1.35" width="2" height="2.7" rx=".22" fill="#FFFDF7" stroke="${c}" stroke-width=".08"/><g transform="translate(0 .1) scale(.62)" fill="${c}" stroke="${c}" stroke-width="0">${SUIT[i % 4]}</g></svg>`,
  build(ctx) {
    // el diario turna 9 niveles parecidos (uno por día) para que el tablero cambie de forma
    const s = ctx.seed, day = ctx.daily ? Math.floor(Date.UTC(s / 1e4 | 0, (s / 100 | 0) % 100 - 1, s % 100) / 864e5) % 9 : 0;
    st = makeLevel(ctx.level + day, ctx.mode, ctx.seed); hist = []; usedUndo = false; busy = false;
    undos = ctx.daily ? 3 : st.spec.undos;
    ctx.el.innerHTML = '<svg id="cards" role="img" aria-label="Cartas del jardín"></svg>'; svgEl = ctx.el.firstChild;
    svgEl.addEventListener('pointerup', e => { const g = e.target.closest('.card'); if (g) tap(+g.dataset.i) });
    place(); render(); hud();
    return {};
  },
  action: undo, dbg: () => st,
  skin(k) { if (svgEl) { k.colors.slice(0, 4).forEach((c, s) => svgEl.style.setProperty('--s' + s, c)); svgEl.style.setProperty('--back', k.colors[4]) } },
  leave() { busy = false },
};
})();
