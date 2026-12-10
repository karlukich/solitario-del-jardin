// node test.js: todos los niveles muestreados se pueden ganar con las reglas reales (play/draw, las mismas que la interfaz)
const E = require('./engine.js');
let fails = 0, worst = 0, worstAt = '';
const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of [...Array.from({ length: 45 }, (_, i) => 1 + i * 7), 30, 60, 150, 270, 300, 301, 450, 999]) {
    const t = Date.now(), st = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t;
    if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` }
    const end = E.replay(st, st.solution);
    chk(end, `${mode} ${l}: la solución no gana`);
    chk(end && end.stock.length >= st.spec.slack, `${mode} ${l}: no sobran ${st.spec.slack} cartas`);
    chk(Math.max(...st.cards.map(c => c.x)) - Math.min(...st.cards.map(c => c.x)) + 2 <= 14, `${mode} ${l}: tablero demasiado ancho`);
  }
// reglas de cada mundo
const S = (l, m = 'facil') => E.makeLevel(l, m, l * 7919), has = (st, f) => st.cards.some(f);
chk(!has(S(5), c => c.wild || c.lock || c.vine >= 0) && !S(5).blind, 'mundo 1 sin reglas extra');
chk(has(S(31), c => c.wild && c.r === 0), 'mundo 2: comodines');
chk(S(61).blind && !S(31).blind, 'mundo 3: bocabajo');
chk(has(S(91), c => c.lock), 'mundo 4: candados');
// el candado sigue cerrado cuando se destapa (si no, la regla no haría nada)
for (const mode of ['facil', 'dificil']) for (let l = 91; l <= 330; l += 3) { const st = E.makeLevel(l, mode, l * 7919), s = E.clone(st), seen = new Set();
  for (const m of st.solution) { s.cards.forEach((c, i) => { if (c.lock && !seen.has(i) && !s.gone[i] && E.free(s, i)) { seen.add(i); chk(!s.open[c.s], `${mode} ${l}: candado ya abierto al destaparse`) } }); m < 0 ? E.draw(s) : E.play(s, m) } }
for (const mode of ['facil', 'medio', 'dificil']) for (let w = 0; w < 10; w++) chk(E.levelSpec(w * 30 + 30, mode).tier > E.levelSpec(w * 30 + 29, mode).tier, `jefe más grande ${mode} mundo ${w + 1}`);
chk(S(121).spec.shape === 'diamante' && S(122).spec.shape === 'muro' && S(91).spec.shape === 'colinas', 'mundo 5: formas');
chk(has(S(151), c => c.vine >= 0), 'mundo 6: enredaderas');
chk(E.levelSpec(181).slack < E.levelSpec(178).slack, 'mundo 7: mazo corto');
chk(E.levelSpec(211).locks > E.levelSpec(208).locks, 'mundo 8: todo junto');
chk(E.levelSpec(241).tier > E.levelSpec(238).tier, 'mundo 9: tableros grandes');
chk(E.levelSpec(100, 'dificil').slack < E.levelSpec(100, 'facil').slack && E.levelSpec(100, 'dificil').undos < E.levelSpec(100, 'facil').undos, 'modos distintos');
// variedad: dos niveles seguidos nunca repiten la forma del tablero
{ const lay = l => E.makeLevel(l, 'medio', l * 7919).cards.map(c => c.row + ':' + c.x).join();
  let prev = lay(1); for (let l = 2; l <= 300; l++) { const cur = lay(l); chk(cur !== prev, `tablero repetido en ${l - 1} y ${l}`); prev = cur } }
// reglas sueltas sobre tableros a mano
const mk = (cards, top, stock = []) => ({ cards: cards.map(c => ({ row: 0, x: 0, cov: [], lock: false, vine: -1, wild: false, ...c })), gone: cards.map(() => false), stock, waste: [top], open: [false, false, false, false], streak: 0, best: 0 });
chk(E.fits(1, 13) && E.fits(13, 1) && E.fits(5, 4) && !E.fits(5, 7) && E.fits(0, 9) && E.fits(9, 0), 'encaje y As-Rey');
{ const s = mk([{ r: 5, s: 2, lock: true }, { r: 6, s: 2 }], { r: 4, s: 0 }); chk(E.why(s, 0) === 'lock', 'candado cerrado');
  s.waste.push({ r: 7, s: 1 }); chk(E.play(s, 1) && s.open[2], 'jugar abre el palo'); s.waste.push({ r: 4, s: 0 }); chk(E.play(s, 0), 'candado abierto'); }
{ const s = mk([{ r: 5, s: 0, vine: 1 }, { r: 6, s: 0, vine: 0, cov: [2] }, { r: 9, s: 0, row: 1 }], { r: 4, s: 0 });
  chk(E.why(s, 0) === 'vine', 'enredadera ata'); s.waste.push({ r: 8, s: 0 }); E.play(s, 2); s.waste.push({ r: 4, s: 0 }); chk(E.play(s, 0) && E.play(s, 1), 'enredadera suelta'); }
{ const s = mk([{ r: 2, s: 0 }], { r: 9, s: 0 }, [{ r: 1, s: 1 }]); chk(E.why(s, 0) === 'fit' && !E.stuck(s), 'no encaja pero hay mazo');
  E.draw(s); chk(E.play(s, 0) && E.won(s) && s.best === 1, 'robar y ganar'); }
{ const s = mk([{ r: 2, s: 0 }], { r: 9, s: 0 }); chk(E.stuck(s), 'sin mazo ni jugada = perder'); }
for (let w = 0; w < 10; w++) { const p = E.levelSpec(w * 30 + 1); console.log(`mundo ${w + 1}: ${p.shape} t${p.tier}, sobran ${p.slack}`, p.wilds ? 'comodín' : '', p.blind ? 'bocabajo' : '', p.locks ? 'candados ' + p.locks : '', p.vines ? 'enredaderas ' + p.vines : '') }
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
