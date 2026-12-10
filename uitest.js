// node uitest.js: el juego completo (armazón + juego) en el simulador de página: ganar, deshacer, candado, perder, diario.
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('solitario'));
const tap = i => H.$('board').firstChild.dispatch('pointerup', { target: { closest: () => ({ dataset: { i } }) } });
const st = () => H.GAME.dbg();
// gana jugando la solución del generador con toques reales (-1 = mazo)
function win(level, daily = false) { H.play(level, daily); for (const m of st().solution) tap(m); return H.ended() && H.endTitle() }
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { const t = win(l); chk(t && !/Casi|Sin/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['solitario.p.Ana.max']) === 351, 'max avanza');
chk(JSON.parse(H.store['solitario.stats'] || H.store['solitario.p.Ana.stats'] || '{}').cards > 100, 'cuenta cartas');
// deshacer: devuelve el estado anterior y gasta uno
H.play(5); { const before = JSON.stringify(st().gone) + st().stock.length, b0 = +H.$('hints').textContent; tap(st().solution[0]); tap(st().solution[1]);
  H.click('bAction'); H.click('bAction'); chk(JSON.stringify(st().gone) + st().stock.length === before, 'deshacer restaura'); chk(+H.$('hints').textContent === b0 - 2, 'deshacer gasta') }
// toque inválido: carta tapada no hace nada
H.play(5); { const s = st(), cov = s.cards.findIndex((_, i) => !H.eval('free')(s, i)); const g = s.gone.slice(); tap(cov); chk(JSON.stringify(st().gone) === JSON.stringify(g), 'tapada no se juega') }
// candado: jugar la solución hasta que un candado quede destapado y cerrado; tocarlo no lo juega
H.play(100); { const s = st(); let i = -1;
  for (const m of s.solution) { i = st().cards.findIndex((c, j) => c.lock && !st().gone[j] && H.eval('free')(st(), j) && !st().open[c.s]); if (i >= 0) break; tap(m) }
  chk(i >= 0, 'candado destapado y cerrado en el mundo 4'); if (i >= 0) { tap(i); chk(!st().gone[i] && /Candado/.test(H.$('tip').textContent), 'candado cerrado no se juega') } }
// perder: el mazo tiene una sola carta que no encaja con ninguna destapada; al robarla, sin deshacer usado, se pierde
{ let ok = false;
  for (let l = 2; l < 29 && !ok; l++) { H.play(l); const s = st(), f = s.cards.map((_, i) => i).filter(i => H.eval('free')(s, i));
    const r = [...Array(13)].map((_, k) => k + 1).find(r => f.every(i => !H.eval('fits')(s.cards[i].r, r)));
    if (r) { ok = true; s.stock = [{ r, s: 0 }]; tap(-1); chk(!H.ended() && /deshaz/.test(H.$('tip').textContent), 'atascada con deshacer: aviso');
      for (let k = 0; k < 10 && !H.ended(); k++) { H.click('bAction'); tap(-1) } // gastar todos los deshacer
      chk(H.ended() && H.endTitle() === '¡Sin cartas!', 'perder sin cartas: ' + H.endTitle()) } }
  chk(ok, 'caso de perder encontrado') }
// reto diario y medallas
win(10, true); chk(JSON.parse(H.store['solitario.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['solitario.p.Ana.medals']).includes('first'), 'medallas');
chk(!Object.keys(H.store).some(k => !(k.startsWith('solitario.') || k === 'juegos.current')), 'no toca otros juegos');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
