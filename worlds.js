// Historia de la Baraja de las Estaciones: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (existe en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const FLOR = c => `${range(5, i => `<circle cx="${(Math.cos(i * 1.257) * 6).toFixed(1)}" cy="${(Math.sin(i * 1.257) * 6).toFixed(1)}" r="5" fill="${c}"/>`)}<circle r="3.6" fill="#FFE066"/>`;
const HOJA = c => `<path d="M0 -14 C11 -7 11 7 0 14 C-11 7 -11 -7 0 -14z" fill="${c}"/><path d="M0 -10 V12" stroke="#fff" stroke-width="1.4" opacity=".6"/>`;
const GOTA = c => `<path d="M0 -14 C7 -4 10 1 10 6 a10 10 0 0 1 -20 0 C-10 1 -7 -4 0 -14z" fill="${c}"/><ellipse cx="-3" cy="4" rx="2.4" ry="3.8" fill="#fff" opacity=".5"/>`;
const SOL = c => `<g stroke="${c}" stroke-width="2.6" stroke-linecap="round">${range(8, i => { const a = i * Math.PI / 4; return `<path d="M${(Math.cos(a) * 9).toFixed(1)} ${(Math.sin(a) * 9).toFixed(1)}L${(Math.cos(a) * 13).toFixed(1)} ${(Math.sin(a) * 13).toFixed(1)}"/>` })}</g><circle r="7" fill="${c}"/>`;
const CARD = (c, sym) => `<g transform="rotate(-8)"><rect x="-11" y="-15" width="22" height="30" rx="3.5" fill="#FFFDF7" stroke="${c}" stroke-width="1.6"/><g transform="scale(.6)">${sym}</g></g>`;
const SETA = c => `<path d="M-14 0 a14 12 0 0 1 28 0z" fill="${c}"/><circle cx="-6" cy="-5" r="2.4" fill="#fff"/><circle cx="5" cy="-7" r="2" fill="#fff"/><rect x="-4" y="0" width="8" height="12" rx="3" fill="#FFF3E0"/>`;
const TREE = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="0" width="6" height="22" fill="#8B5A2B"/><circle cy="-6" r="16" fill="${c}"/><circle cx="-10" cy="2" r="10" fill="${c}"/><circle cx="10" cy="2" r="10" fill="${c}"/></g>`;
const hills = (a, b) => `<path d="M0 118 Q100 82 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const flowers = (n, y, cs) => range(n, i => `<g transform="translate(${20 + i * (360 / n)} ${y + (i % 3) * 5}) scale(.55)"><path d="M0 0 V20" stroke="#2F9E44" stroke-width="3"/>${FLOR(cs[i % cs.length])}</g>`);
const VINE = `<path d="M-18 10 C-10 -6 -2 14 6 -2 S16 -8 18 -14" fill="none" stroke="#2F9E44" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="-8" cy="2" rx="4" ry="2.2" fill="#51CF66" transform="rotate(-30 -8 2)"/><ellipse cx="9" cy="-4" rx="4" ry="2.2" fill="#51CF66" transform="rotate(30 9 -4)"/>`;
const LOCK = c => `<path d="M-6 -2 v-5 a6 6 0 0 1 12 0 v5" fill="none" stroke="#868E96" stroke-width="2.6"/><rect x="-9" y="-2" width="18" height="15" rx="3" fill="${c}"/><circle cy="5" r="2.2" fill="#fff"/>`;

const WORLD_DATA = [
  { name: 'El Huerto de Pipa', c: '#51CF66', theme: ['#69DB7C', '#FFD43B', '#E64980'], news: 'lo básico',
    intro: 'Anoche, un remolino de viento revolvió el jardín y desparramó la Baraja de las Estaciones por todas partes. Pipa, la mariquita jardinera, te pide ayuda para recogerla. Toca una carta libre que sea una más o una menos que la del montón de abajo (el As va con el 2 y con el Rey). Si ninguna sirve, toca el mazo para sacar otra. ¡Limpia el tablero!',
    mid: 'Las lechugas asoman otra vez entre las cartas. Pipa cuenta en voz alta: «¡Seis, siete, ocho! Cuantas más seguidas, más estrellas».',
    outro: 'El huerto está limpio. En la valla, una carta con dibujo de arcoíris señala hacia el prado de las abejas…',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + range(6, i => `<g transform="translate(${40 + i * 64} ${126 + (i % 2) * 6})"><ellipse rx="16" ry="9" fill="#2F9E44"/><ellipse rx="10" ry="6" cy="-3" fill="#8CE99A"/></g>`) + `<path d="M0 104 H400" stroke="#C49A6C" stroke-width="3"/>` + range(11, i => `<rect x="${i * 38 + 6}" y="92" width="6" height="22" rx="2" fill="#C49A6C"/>`),
    decos: [FLOR('#FF8FAB'), CARD('#E64980', FLOR('#FF6B6B')), HOJA('#51CF66'), SOL('#FFC53D')],
    landmark: ['La caseta', `<rect x="-16" y="-4" width="32" height="22" fill="#FFE8CC"/><path d="M-20 -2 L0 -20 L20 -2z" fill="var(--t3)"/><rect x="-4" y="6" width="8" height="12" fill="#8B5A2B"/>`] },
  { name: 'El Prado de las Abejas', c: '#FAB005', theme: ['#FFD43B', '#69DB7C', '#845EF7'], news: 'comodines',
    intro: 'Entre las margaritas brillan cartas arcoíris: son comodines. Un comodín se puede jugar sobre cualquier carta, y sobre un comodín vale cualquier carta.',
    mid: 'Una abeja zumba: «El remolino pasó por aquí tarareando. Parecía buscar a alguien con quien jugar».',
    outro: 'El rastro de pétalos se pierde en un bosque húmedo donde la niebla lo tapa todo.',
    tip: 'Las cartas arcoíris son comodines: valen sobre cualquier carta.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #2b8a3e)') + flowers(10, 112, ['#fff', '#FFE066', '#FF8FAB']) + range(3, i => `<g transform="translate(${90 + i * 110} ${40 + i * 12})"><ellipse rx="7" ry="5" fill="#FFD43B"/><path d="M-3 -5 v10 M2 -5 v10" stroke="#333" stroke-width="2"/><ellipse cx="-2" cy="-7" rx="4" ry="3" fill="#fff" opacity=".8"/></g>`),
    decos: [CARD('#845EF7', `<path d="M0 -12 L3 -3 L12 -3 L5 3 L8 12 L0 6 L-8 12 L-5 3 L-12 -3 L-3 -3z" fill="#FFD43B"/>`), FLOR('#fff'), `<ellipse rx="9" ry="6" fill="#FFD43B"/><path d="M-3 -6 v12 M3 -6 v12" stroke="#333" stroke-width="2.2"/>`, HOJA('var(--t2)')],
    landmark: ['La colmena', `<g fill="#FAB005"><ellipse cy="-10" rx="10" ry="6"/><ellipse cy="-1" rx="14" ry="7"/><ellipse cy="9" rx="16" ry="7"/></g><circle cy="8" r="3" fill="#5C3A1E"/>`] },
  { name: 'El Bosque de las Setas', c: '#2F9E44', theme: ['#2F9E44', '#FF8787', '#6B4430'], news: 'cartas bocabajo',
    intro: 'La niebla del bosque esconde las cartas: las que tienen otra encima están bocabajo y no sabes cuáles son hasta destaparlas.',
    mid: 'Un erizo te ofrece una seta: «Ve despacio y destapa las cartas de una en una. La niebla se levanta sola».',
    outro: 'Al salir del bosque, un camino de piedras lleva a un rosal enorme cerrado con candados.',
    tip: 'Las cartas tapadas están bocabajo: se ven al destaparlas.',
    scene: () => `<path d="M0 128 Q200 108 400 128 V160 H0Z" fill="color-mix(in srgb, var(--t1) 60%, #10301a)"/>` + TREE(40, 92, 1.4, 'var(--t1)') + TREE(330, 88, 1.6, 'color-mix(in srgb, var(--t1) 70%, #0b2a14)') + range(5, i => `<g transform="translate(${100 + i * 50} ${128 - (i % 2) * 4}) scale(${.8 + (i % 3) * .2})">${SETA(i % 2 ? '#FF6B6B' : '#E8590C')}</g>`) + `<rect x="0" y="70" width="400" height="22" fill="#fff" opacity=".25"/>`,
    decos: [SETA('#FF6B6B'), CARD('#6B4430', `<path d="M-10 -14 h20 v28 h-20z" fill="#2F9E44" opacity=".5"/>`), HOJA('#2F9E44'), `<circle r="8" fill="#B08968"/><path d="M-6 -4 l-4 -6 M0 -7 v-7 M6 -4 l4 -6" stroke="#5C3A1E" stroke-width="2"/>`],
    landmark: ['La seta gigante', `<g transform="scale(1.4)">${SETA('#E03131')}</g>`] },
  { name: 'La Verja del Rosal', c: '#E64980', theme: ['#F783AC', '#51CF66', '#FFFFFF'], news: 'cartas con candado',
    intro: 'El rosal guarda sus cartas con candados. Una carta con candado se abre cuando juegas del tablero otra carta de su mismo palo (el candado lleva el color del palo).',
    mid: 'La rosa más vieja suspira: «Los candados los puse yo, para que el remolino no se llevara más cartas».',
    outro: 'Tras la verja hay un estanque redondo donde las cartas flotan formando figuras nuevas.',
    tip: 'El candado se abre al jugar del tablero una carta de su mismo palo.',
    scene: () => hills('var(--t2)', 'color-mix(in srgb, var(--t2) 70%, #1b4d1b)') + range(13, i => `<rect x="${i * 31 + 4}" y="70" width="5" height="60" rx="2" fill="#495057"/><circle cx="${i * 31 + 6.5}" cy="68" r="4" fill="#495057"/>`) + `<path d="M0 84 H400 M0 116 H400" stroke="#495057" stroke-width="3"/>` + range(8, i => `<g transform="translate(${25 + i * 50} ${80 + (i % 3) * 12}) scale(.5)">${FLOR('var(--t1)')}</g>`),
    decos: [FLOR('#F06595'), LOCK('#F783AC'), CARD('#E64980', FLOR('#F06595')), HOJA('#51CF66')],
    landmark: ['El rosal', `<path d="M0 18 V-2" stroke="#2F9E44" stroke-width="3"/><g transform="translate(0 -8) scale(.9)">${FLOR('#E64980')}</g>`] },
  { name: 'El Estanque de los Nenúfares', c: '#15AABF', theme: ['#66D9E8', '#51CF66', '#FFFFFF'], news: 'formas nuevas',
    intro: 'En el estanque las cartas flotan en figuras nuevas: diamantes y muros además de colinas. Mira bien qué cartas tapan a cuáles.',
    mid: 'Una rana croa desde su hoja: «¡El remolino me salpicó entero! Pero luego me pidió perdón… creo».',
    outro: 'Un hilo verde sale del agua y trepa hacia una pérgola cubierta de enredaderas.',
    tip: 'Ahora hay tableros con forma de diamante y de muro.',
    scene: () => `<ellipse cx="200" cy="130" rx="230" ry="34" fill="var(--t1)"/>` + range(5, i => `<g transform="translate(${60 + i * 70} ${124 + (i % 2) * 10})"><ellipse rx="18" ry="7" fill="#2F9E44"/><path d="M0 0 L18 -2 L16 4z" fill="var(--t1)"/></g>`) + `<path d="M-10 160 Q40 90 20 40 M390 160 Q360 100 380 50" stroke="#2F9E44" stroke-width="5" fill="none"/>`,
    decos: [`<ellipse rx="14" ry="6" fill="#2F9E44"/><g transform="translate(0 -4) scale(.5)">${FLOR('#FFC9DE')}</g>`, GOTA('#15AABF'), `<path d="M-6 6 a6 6 0 0 1 12 0z" fill="#51CF66"/><circle cx="-3" cy="0" r="2.4" fill="#fff"/><circle cx="3" cy="0" r="2.4" fill="#fff"/>`, CARD('#15AABF', GOTA('#15AABF'))],
    landmark: ['La rana', `<ellipse rx="14" ry="10" fill="#51CF66"/><circle cx="-7" cy="-9" r="5" fill="#51CF66"/><circle cx="7" cy="-9" r="5" fill="#51CF66"/><circle cx="-7" cy="-9" r="2.2" fill="#222"/><circle cx="7" cy="-9" r="2.2" fill="#222"/><path d="M-6 2 q6 4 12 0" stroke="#222" stroke-width="1.6" fill="none"/>`] },
  { name: 'La Pérgola de las Enredaderas', c: '#37B24D', theme: ['#8CE99A', '#B197FC', '#8B5A2B'], news: 'enredaderas',
    intro: 'Aquí las enredaderas atan las cartas de dos en dos. Una carta atada solo se puede jugar si su compañera también está destapada; al jugar una, la otra queda libre.',
    mid: 'Pipa tira de una rama: «Las enredaderas no son malas, solo abrazan fuerte. Destapa a las dos y se sueltan».',
    outro: 'Al final de la pérgola hay una casita de cristal llena de vapor: el invernadero.',
    tip: 'Las cartas atadas se juegan cuando las dos están destapadas.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #1b4d1b)') + range(5, i => `<rect x="${30 + i * 85}" y="40" width="8" height="90" fill="var(--t3)"/>`) + `<rect x="20" y="34" width="360" height="10" rx="4" fill="var(--t3)"/>` + range(9, i => `<g transform="translate(${30 + i * 42} ${52 + (i % 2) * 10})">${VINE}</g>`),
    decos: [VINE, `<g transform="scale(.6)">${FLOR('#B197FC')}</g>`, CARD('#37B24D', HOJA('#37B24D')), HOJA('#8CE99A')],
    landmark: ['La pérgola', `<rect x="-16" y="-10" width="4" height="28" fill="#8B5A2B"/><rect x="12" y="-10" width="4" height="28" fill="#8B5A2B"/><rect x="-20" y="-14" width="40" height="6" rx="2" fill="#8B5A2B"/><g transform="translate(0 -6) scale(.8)">${VINE}</g>`] },
  { name: 'El Invernadero', c: '#20C997', theme: ['#63E6BE', '#FF922B', '#FFFFFF'], news: 'mazo corto',
    intro: 'En el invernadero las cartas se secan y el mazo es más corto: tienes menos cartas para robar. Piensa bien antes de tocar el mazo.',
    mid: 'Entre los cactus aparece por fin el remolino, pequeñito y cansado: «Solo quería jugar a las cartas… y nadie quería jugar conmigo».',
    outro: 'Pipa invita al remolino a la fiesta de la cosecha. Pero antes hay que cruzar el laberinto de setos.',
    tip: 'El mazo trae menos cartas de sobra: no robes sin pensar.',
    scene: () => `<path d="M40 130 V60 L120 20 L280 20 L360 60 V130z" fill="#fff" opacity=".55"/><path d="M40 60 H360 M120 20 V130 M200 20 V130 M280 20 V130" stroke="#fff" stroke-width="3"/>` + range(6, i => `<g transform="translate(${70 + i * 52} 118)"><rect x="-10" y="0" width="20" height="14" fill="#E8590C"/><path d="M0 0 V-22" stroke="#2F9E44" stroke-width="5" stroke-linecap="round"/><path d="M0 -12 h-7 v-6 M0 -8 h7 v-6" stroke="#2F9E44" stroke-width="4" fill="none" stroke-linecap="round"/></g>`) + `<rect x="0" y="132" width="400" height="30" fill="var(--t1)"/>`,
    decos: [`<rect x="-8" y="4" width="16" height="10" fill="#E8590C"/><path d="M0 4 V-14" stroke="#2F9E44" stroke-width="5" stroke-linecap="round"/>`, SOL('#FF922B'), GOTA('#63E6BE'), CARD('#20C997', SOL('#FF922B'))],
    landmark: ['El invernadero', `<path d="M-18 16 V-2 L0 -16 L18 -2 V16z" fill="#fff" stroke="#20C997" stroke-width="2"/><path d="M0 -16 V16 M-18 4 H18" stroke="#20C997" stroke-width="2"/>`] },
  { name: 'El Laberinto de Setos', c: '#2B8A3E', theme: ['#40C057', '#FFD43B', '#E64980'], news: 'todo junto',
    intro: 'En el laberinto se juntan todas las reglas: comodines, niebla, candados, figuras nuevas, enredaderas y mazo corto. Y hay más candados y enredaderas que nunca. ¡Tú ya las conoces todas!',
    mid: 'El remolino sopla bajito para abrir camino entre los setos. Ahora juega de tu parte.',
    tip: 'Hay más candados y enredaderas: piensa qué abrir primero.',
    outro: 'Al otro lado del laberinto esperan las terrazas del jardín colgante, llenas de cartas.',
    scene: () => `<rect x="0" y="40" width="400" height="120" fill="color-mix(in srgb, var(--t1) 60%, #0b2a14)"/>` + range(6, i => `<rect x="${i * 70 - 10}" y="${50 + (i % 2) * 20}" width="${50 + (i % 3) * 10}" height="80" rx="8" fill="var(--t1)"/>`) + `<path d="M0 140 H400 V160 H0z" fill="#C49A6C"/>`,
    decos: [`<rect x="-14" y="-10" width="28" height="20" rx="6" fill="var(--t1)"/>`, LOCK('#FFD43B'), VINE, CARD('#2B8A3E', HOJA('#40C057'))],
    landmark: ['La fuente', `<path d="M-16 16 h32 l-4 -10 h-24z" fill="#ADB5BD"/><rect x="-3" y="-10" width="6" height="16" fill="#ADB5BD"/><g transform="translate(0 -14) scale(.5)">${GOTA('#74C0FC')}</g>`] },
  { name: 'El Jardín Colgante', c: '#7950F2', theme: ['#9775FA', '#69DB7C', '#FFFFFF'], news: 'tableros grandes',
    intro: 'Las terrazas del jardín colgante están cubiertas de cartas: aquí los tableros son los más grandes.',
    mid: 'Desde lo alto se ve todo el jardín ya recogido. Pipa se emociona: «¡Solo quedan las últimas terrazas!».',
    tip: 'Tableros más grandes: sin prisa, aquí no hay reloj.',
    outro: 'Con la baraja casi completa, todos bajan a la explanada: empieza la fiesta de la cosecha.',
    scene: () => range(3, i => `<rect x="${40 + i * 40}" y="${50 + i * 30}" width="${320 - i * 80}" height="14" rx="4" fill="var(--t3)" opacity=".8"/>${range(6 - i * 2, j => `<g transform="translate(${60 + i * 40 + j * 50} ${48 + i * 30}) scale(.45)">${FLOR(['#9775FA', '#F783AC', '#FFD43B'][j % 3])}</g>`)}`) + hills('var(--t2)', 'color-mix(in srgb, var(--t2) 60%, #1b4d1b)'),
    decos: [FLOR('#9775FA'), CARD('#7950F2', FLOR('#9775FA')), HOJA('#69DB7C'), `<path d="M-14 14 V0 H14 V14" fill="none" stroke="#fff" stroke-width="3"/><g transform="translate(0 -4) scale(.5)">${FLOR('#F783AC')}</g>`],
    landmark: ['La terraza', `<rect x="-20" y="6" width="40" height="8" rx="3" fill="#fff"/><rect x="-14" y="-6" width="28" height="8" rx="3" fill="#fff"/><g transform="translate(0 -12) scale(.5)">${FLOR('#9775FA')}</g>`] },
  { name: 'La Fiesta de la Cosecha', c: '#F76707', theme: ['#FF922B', '#FFD43B', '#E64980'], news: 'el gran final',
    intro: 'Todo el jardín celebra la cosecha. Quedan las últimas cartas de la Baraja de las Estaciones, y son las más difíciles. ¡Ánimo!',
    mid: 'El remolino reparte cartas a todo el mundo: «¡Ahora sí tengo con quién jugar!».',
    outro: 'La Baraja de las Estaciones está completa. Pipa, el remolino y todo el jardín juegan una partida bajo los farolillos. ¡Fin de la historia!',
    scene: () => hills('var(--t1)', 'var(--t3)') + `<path d="M0 30 Q100 60 200 30 T400 30" stroke="#5C3A1E" stroke-width="1.5" fill="none"/>` + range(8, i => `<circle cx="${25 + i * 50}" cy="${42 + Math.sin(i * 1.6) * 6}" r="7" fill="${['#FFD43B', '#FF6B6B', '#69DB7C', '#74C0FC'][i % 4]}"/>`) + range(4, i => `<g transform="translate(${60 + i * 95} 120)"><circle r="14" fill="#F76707"/><path d="M0 -14 v-6" stroke="#2F9E44" stroke-width="3"/></g>`),
    decos: [`<circle r="12" fill="#F76707"/><path d="M0 -12 v-6" stroke="#2F9E44" stroke-width="3"/>`, CARD('#F76707', SOL('#FFD43B')), FLOR('#FF6B6B'), SOL('#FFD43B')],
    landmark: ['El granero', `<rect x="-18" y="-4" width="36" height="22" fill="#C92A2A"/><path d="M-22 -2 L0 -20 L22 -2z" fill="#8B5A2B"/><path d="M-6 18 V6 H6 V18" fill="#fff"/>`] },
  { name: 'Jardín sin Fin', c: '#FAB005', theme: ['#FAB005', '#364FC7', '#FFF3BF'],
    intro: 'El jardín está recogido… pero siempre caen hojas nuevas. Partidas sin fin con todas las reglas mezcladas.',
    scene: () => range(30, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 110 + 6}" r="${1.5 + i % 3}" fill="${['#FF6B6B', '#FFD43B', '#74C0FC', '#69DB7C', '#fff'][i % 5]}"/>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [FLOR('#FF8FAB'), HOJA('#51CF66'), GOTA('#4C8DFF'), SOL('#FFC53D')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Pipa, la mariquita jardinera (estructura que animan las escenas del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g><g transform="scale(.72)">` +
  `<path d="M-6 -16 q-4 -8 -10 -9 M6 -16 q4 -8 10 -9" stroke="#1B1F3B" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-16" cy="-25" r="2.4" fill="#1B1F3B"/><circle cx="16" cy="-25" r="2.4" fill="#1B1F3B"/>` +
  `<circle cy="-10" r="10" fill="#1B1F3B"/><path d="M0 -4 a17 17 0 1 1 -0.1 0z" fill="#E03131" stroke="#fff" stroke-width="2.5"/><path d="M0 -4 V30" stroke="#1B1F3B" stroke-width="2"/>` +
  `<circle cx="-8" cy="6" r="3.4" fill="#1B1F3B"/><circle cx="8" cy="6" r="3.4" fill="#1B1F3B"/><circle cx="-9" cy="20" r="3" fill="#1B1F3B"/><circle cx="9" cy="20" r="3" fill="#1B1F3B"/>` +
  `<circle cx="-4" cy="-11" r="2.6" fill="#fff"/><circle cx="4" cy="-11" r="2.6" fill="#fff"/><circle cx="-4" cy="-11" r="1.3" fill="#1B1F3B"/><circle cx="4" cy="-11" r="1.3" fill="#1B1F3B"/><path d="M-3 -6 q3 2.5 6 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
  `<path d="M-4 -22 l4 -6 l4 6z" fill="#51CF66"/></g></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
