// Simuladores del Módulo 1 "Explorando el Universo".
// Son experiencias visuales que se manipulan: sin gráficas ni tablas.
import React, { useEffect, useMemo, useRef, useState } from 'react';

type Props = { onUse: () => void };

export interface InfoSimulador {
  id: string;
  titulo: string;
  instruccion: string;
  reflexion: string[];
  Componente: React.FC<Props>;
}

// Generador pseudoaleatorio estable
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

function useUsoUnaVez(onUse: () => void) {
  const hecho = useRef(false);
  return () => { if (!hecho.current) { hecho.current = true; onUse(); } };
}

const Boton: React.FC<{ activo?: boolean; onClick: () => void; children: React.ReactNode }> = ({ activo, onClick, children }) => (
  <button type="button" onClick={onClick}
    className={`px-3 py-2 rounded-lg text-sm font-semibold border transition-colors ${activo ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-stone-700 border-stone-300 hover:border-amber-600'}`}>
    {children}
  </button>
);

const Mensaje: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-sm sm:text-base text-stone-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{children}</p>
);

// ---------------------------------------------------------------- 1
const ESTRELLAS = (() => { const r = rng(7); return Array.from({ length: 420 }, () => ({ x: r() * 400, y: r() * 260, b: r() ** 3 })); })();
const CRATERES = (() => { const r = rng(21); return Array.from({ length: 16 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 34; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 2 + r() * 6 }; }); })();

const OjoVsTelescopio: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const niveles = [
    { nombre: 'Mi ojo (pupila de 7 mm)', limite: 0.82, nitidez: 0, texto: 'Con tu pupila, que es como un frijol, solo juntas la luz de las estrellas más brillantes. La Luna se ve como una mancha.' },
    { nombre: 'Lupa de 5 cm', limite: 0.35, nitidez: 0.55, texto: 'Una lupa de 5 cm junta unas 50 veces más luz que tu ojo. ¡Aparecen muchas estrellas nuevas y se notan algunos cráteres!' },
    { nombre: 'Telescopio grande', limite: 0, nitidez: 1, texto: 'Una abertura grande junta muchísima luz: el cielo se llena de estrellas y los cráteres de la Luna se ven claritos.' },
  ];
  const [n, setN] = useState(0);
  const nv = niveles[n];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 260" className="w-full rounded-xl bg-[#060b1f]">
        {ESTRELLAS.filter((s) => s.b >= nv.limite).map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={0.6 + s.b * 1.6} fill="#fff" opacity={0.5 + s.b / 2} />
        ))}
        <g transform="translate(320 70)">
          <circle r="42" fill="#d9d4c7" style={{ filter: `blur(${(1 - nv.nitidez) * 5}px)` }} />
          {CRATERES.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="#9a9384" opacity={nv.nitidez * 0.9} />)}
        </g>
        <circle cx={60} cy={210} r={6 + n * 14} fill="none" stroke="#f2bd45" strokeWidth="2" />
        <text x={60} y={250} fill="#f2bd45" fontSize="11" textAnchor="middle">abertura</text>
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Tamaño de la abertura que junta la luz</label>
      <input type="range" min={0} max={2} step={1} value={n} onChange={(e) => { setN(+e.target.value); usar(); }} className="w-full accent-amber-700" />
      <div className="flex justify-between text-xs text-stone-600"><span>Ojo</span><span>Lupa</span><span>Telescopio</span></div>
      <Mensaje><b>{nv.nombre}.</b> {nv.texto}</Mensaje>
    </div>
  );
};

// ---------------------------------------------------------------- 2
const LuzQueNoVes: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const modos = {
    ojo: { nombre: 'Mis ojos (luz visible)', fondo: '#070b1c', texto: 'Ves estrellas y un poco de brillo, pero el polvo oscuro tapa lo que hay detrás. Tus ojos solo detectan la luz visible.', aparato: 'Ojo o telescopio óptico' },
    infra: { nombre: 'Cámara infrarroja', fondo: '#1c0805', texto: 'Con luz infrarroja el polvo ya no estorba: aparecen estrellas que estaban escondidas. Así trabaja el telescopio James Webb.', aparato: 'Telescopio James Webb' },
    radio: { nombre: 'Radiotelescopio', fondo: '#04121a', texto: 'Con ondas de radio se ven chorros enormes que salen del centro de la galaxia. Tus ojos nunca los podrían ver.', aparato: 'Radiotelescopio' },
    rx: { nombre: 'Telescopio de rayos X', fondo: '#0d0618', texto: 'Los rayos X muestran las zonas más calientes: el centro de la galaxia brilla con mucha fuerza.', aparato: 'Telescopio de rayos X (en el espacio)' },
  } as const;
  type K = keyof typeof modos;
  const [m, setM] = useState<K>('ojo');
  const [control, setControl] = useState<'ojo' | 'camara'>('ojo');
  const r = useMemo(() => rng(5), []);
  const puntos = useMemo(() => Array.from({ length: 160 }, () => { const a = r() * Math.PI * 2, d = r() ** 0.7 * 120; return { x: 200 + Math.cos(a) * d, y: 130 + Math.sin(a) * d * 0.45, oculta: Math.abs(Math.sin(a) * d * 0.45) < 14 && d > 25 }; }), [r]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(modos) as K[]).map((k) => <Boton key={k} activo={m === k} onClick={() => { setM(k); usar(); }}>{modos[k].nombre}</Boton>)}
      </div>
      <svg viewBox="0 0 400 260" className="w-full rounded-xl" style={{ background: modos[m].fondo }}>
        <defs>
          <radialGradient id="g-centro"><stop offset="0" stopColor={m === 'rx' ? '#e9d5ff' : m === 'infra' ? '#fdba74' : '#fff7d6'} /><stop offset="1" stopColor="transparent" /></radialGradient>
        </defs>
        {m !== 'radio' && <ellipse cx="200" cy="130" rx={m === 'rx' ? 30 : 60} ry={m === 'rx' ? 18 : 26} fill="url(#g-centro)" opacity={m === 'rx' ? 1 : 0.8} />}
        {(m === 'ojo' || m === 'infra') && puntos.filter((p) => m === 'infra' || !p.oculta).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={1.3} fill={m === 'infra' ? (p.oculta ? '#fde68a' : '#fb923c') : '#fff'} />
        ))}
        {m === 'ojo' && <ellipse cx="200" cy="130" rx="130" ry="9" fill="#05070f" opacity="0.9" />}
        {m === 'radio' && (
          <g>
            <circle cx="200" cy="130" r="6" fill="#67e8f9" />
            <path d="M200 130 C 240 100, 290 80, 340 60" stroke="#22d3ee" strokeWidth="6" fill="none" opacity="0.7" />
            <path d="M200 130 C 160 160, 110 180, 60 200" stroke="#22d3ee" strokeWidth="6" fill="none" opacity="0.7" />
            <circle cx="345" cy="58" r="26" fill="#0891b2" opacity="0.6" /><circle cx="55" cy="202" r="26" fill="#0891b2" opacity="0.6" />
          </g>
        )}
        {m === 'rx' && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={130 + i * 35} cy={110 + (i % 2) * 40} r={3} fill="#c4b5fd" />)}
      </svg>
      <Mensaje><b>{modos[m].nombre}:</b> {modos[m].texto} <span className="block mt-1 text-amber-900">Aparato: {modos[m].aparato}.</span></Mensaje>
      <div className="rounded-xl border border-stone-200 p-3 space-y-2 bg-white">
        <div className="text-sm font-semibold text-stone-700">Recuerda el experimento del control remoto</div>
        <div className="flex gap-2"><Boton activo={control === 'ojo'} onClick={() => { setControl('ojo'); usar(); }}>Lo miro con mis ojos</Boton><Boton activo={control === 'camara'} onClick={() => { setControl('camara'); usar(); }}>Lo miro con la cámara</Boton></div>
        <svg viewBox="0 0 200 70" className="w-48">
          <rect x="20" y="15" width="150" height="40" rx="12" fill="#292524" />
          <circle cx="170" cy="35" r="5" fill={control === 'camara' ? '#e9d5ff' : '#57534e'} />
          {control === 'camara' && <circle cx="170" cy="35" r="14" fill="#c084fc" opacity="0.45" />}
        </svg>
        <p className="text-sm text-stone-700">{control === 'ojo' ? 'No ves nada: el control manda luz infrarroja.' : 'La cámara sí detecta la luz infrarroja del control.'}</p>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- 3
const ZONAS = [
  { n: 'Radio', c: '#0e7490' }, { n: 'Microondas', c: '#0f766e' }, { n: 'Infrarrojo', c: '#b91c1c' },
  { n: 'Visible', c: 'url(#arcoiris)' }, { n: 'Ultravioleta', c: '#7e22ce' }, { n: 'Rayos X', c: '#4338ca' }, { n: 'Rayos gamma', c: '#1e1b4b' },
];
const QUIEN = ['Radiotelescopio', 'Radiotelescopio', 'Telescopio James Webb', 'Tus ojos y los telescopios ópticos', 'Telescopios en el espacio', 'Telescopios de rayos X en el espacio', 'Telescopios de rayos gamma en el espacio'];

const CuerdaDeOndas: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [v, setV] = useState(0);
  const [t, setT] = useState(0);
  useEffect(() => { let id = 0; const loop = () => { setT((x) => x + 1); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); return () => cancelAnimationFrame(id); }, []);
  const zona = Math.min(6, Math.floor(v / (100 / 7)));
  const largo = 260 - v * 2.4; // longitud de onda en px
  const pts = Array.from({ length: 201 }, (_, i) => { const x = i * 2; return `${x},${70 + Math.sin(((x - t * (1 + v / 30)) / largo) * Math.PI * 2) * 40}`; }).join(' ');
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 140" className="w-full rounded-xl bg-white border border-stone-200">
        <circle cx="4" cy="70" r="6" fill="#92400e" />
        <polyline points={pts} fill="none" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Rapidez con la que agitas la cuerda</label>
      <input type="range" min={0} max={99} value={v} onChange={(e) => { setV(+e.target.value); usar(); }} className="w-full accent-amber-700" />
      <div className="flex justify-between text-xs text-stone-600"><span>Despacio → ondas largas</span><span>Rápido → ondas cortas</span></div>
      <svg viewBox="0 0 400 46" className="w-full">
        <defs><linearGradient id="arcoiris"><stop offset="0" stopColor="#ef4444" /><stop offset=".25" stopColor="#f59e0b" /><stop offset=".5" stopColor="#22c55e" /><stop offset=".75" stopColor="#3b82f6" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
        {ZONAS.map((z, i) => (
          <g key={z.n} opacity={i === zona ? 1 : 0.35}>
            <rect x={i * 57 + 1} y={2} width={55} height={24} rx={5} fill={z.c} stroke={i === zona ? '#f59e0b' : 'none'} strokeWidth={3} />
            <text x={i * 57 + 28.5} y={40} textAnchor="middle" fontSize="9" fill="#44403c" fontWeight={i === zona ? 700 : 400}>{z.n}</text>
          </g>
        ))}
      </svg>
      <Mensaje>Tu onda está en la zona de <b>{ZONAS[zona].n}</b>. {zona === 3 ? '¡Esta sí la ven tus ojos!' : 'Tus ojos no la pueden ver.'} La detecta: <b>{QUIEN[zona]}</b>.</Mensaje>
    </div>
  );
};

// ---------------------------------------------------------------- 4
const LupasRefraccion: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [f, setF] = useState(20); // distancia focal en cm
  const [d, setD] = useState(10); // distancia lupa-hoja en cm
  const escala = 8; // px por cm
  const hojaX = 380; const lupaX = hojaX - d * escala; const focoX = lupaX + f * escala;
  const error = Math.abs(d - f);
  const enfocado = error < 0.75;
  const ys = [-30, -15, 0, 15, 30];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Boton activo={f === 20} onClick={() => { setF(20); usar(); }}>Lupa grande</Boton>
        <Boton activo={f === 5} onClick={() => { setF(5); usar(); }}>Lupa chica</Boton>
      </div>
      <svg viewBox="0 0 420 200" className="w-full rounded-xl bg-white border border-stone-200">
        <rect x="6" y="40" width="34" height="120" fill="#bae6fd" stroke="#0369a1" strokeWidth="3" />
        <line x1="23" y1="40" x2="23" y2="160" stroke="#0369a1" strokeWidth="2" /><line x1="6" y1="100" x2="40" y2="100" stroke="#0369a1" strokeWidth="2" />
        <text x="23" y="178" fontSize="10" textAnchor="middle" fill="#44403c">ventana</text>
        {ys.map((y, i) => {
          const yRay = 100 + y; const yHoja = 100 + y * (1 - d / f);
          return <g key={i}>
            <line x1="40" y1={yRay} x2={lupaX} y2={yRay} stroke="#f59e0b" strokeWidth="1.5" />
            <line x1={lupaX} y1={yRay} x2={hojaX} y2={yHoja} stroke="#f59e0b" strokeWidth="1.5" />
          </g>;
        })}
        <ellipse cx={lupaX} cy="100" rx="7" ry="48" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" opacity="0.9" />
        {focoX < hojaX + 30 && <circle cx={focoX} cy="100" r="3" fill="#dc2626" />}
        <rect x={hojaX} y="30" width="8" height="140" fill="#fafaf9" stroke="#78716c" />
        <g transform={`translate(${hojaX + 14} 100)`} style={{ filter: `blur(${Math.min(6, error * 0.9)}px)` }}>
          <rect x="0" y="-22" width="18" height="44" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" transform="scale(1,-1)" />
          <line x1="0" y1="0" x2="18" y2="0" stroke="#0369a1" strokeWidth="2" />
        </g>
        <text x={(lupaX + hojaX) / 2} y="192" fontSize="11" textAnchor="middle" fill="#44403c">{d.toFixed(1)} cm</text>
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Mueve la lupa (distancia a la hoja)</label>
      <input type="range" min={2} max={30} step={0.5} value={d} onChange={(e) => { setD(+e.target.value); usar(); }} className="w-full accent-amber-700" />
      <Mensaje>
        {enfocado
          ? <>¡Enfocado! La imagen de la ventana se ve clara y <b>al revés</b>. La distancia focal de esta lupa es <b>{f} cm</b>. La luz se dobló al pasar por el vidrio: eso es la refracción.</>
          : <>La imagen se ve borrosa. {d < f ? 'Aleja' : 'Acerca'} la lupa de la hoja. Fíjate cómo la lupa dobla los rayos de luz y los junta en un punto rojo.</>}
      </Mensaje>
    </div>
  );
};

// ---------------------------------------------------------------- 5
const ArmaTelescopio: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [grande, setGrande] = useState(20);
  const [chica, setChica] = useState(5);
  const [largo, setLargo] = useState(18);
  const [obj, setObj] = useState<'luna' | 'letrero'>('luna');
  const aumento = Math.round((grande / chica) * 10) / 10;
  const ideal = grande + chica;
  const error = Math.abs(largo - ideal);
  const ok = error < 1;
  return (
    <div className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="text-sm font-semibold text-stone-700">Lupa grande (adelante)</div>
          <div className="flex gap-2 flex-wrap">{[15, 20, 30].map((v) => <Boton key={v} activo={grande === v} onClick={() => { setGrande(v); usar(); }}>{v} cm</Boton>)}</div>
          <div className="text-sm font-semibold text-stone-700">Lupa chica (junto al ojo)</div>
          <div className="flex gap-2 flex-wrap">{[3, 5, 6].map((v) => <Boton key={v} activo={chica === v} onClick={() => { setChica(v); usar(); }}>{v} cm</Boton>)}</div>
          <div className="text-sm font-semibold text-stone-700">¿Qué quieres ver?</div>
          <div className="flex gap-2"><Boton activo={obj === 'luna'} onClick={() => setObj('luna')}>La Luna</Boton><Boton activo={obj === 'letrero'} onClick={() => setObj('letrero')}>Un letrero lejano</Boton></div>
        </div>
        <svg viewBox="-60 -60 120 120" className="w-full max-w-[260px] mx-auto rounded-full bg-[#060b1f] border-4 border-stone-800">
          <g style={{ filter: `blur(${Math.min(5, error * 0.7)}px)` }} transform={`rotate(180) scale(${0.35 + aumento * 0.13})`}>
            {obj === 'luna'
              ? <g><circle r="34" fill="#d9d4c7" />{CRATERES.map((c, i) => <circle key={i} cx={c.x * 0.9} cy={c.y * 0.9} r={c.r * 0.8} fill="#9a9384" />)}</g>
              : <g><rect x="-34" y="-14" width="68" height="28" fill="#15803d" rx="3" /><text y="5" textAnchor="middle" fontSize="13" fill="#fff" fontWeight="700">ALTO 20</text></g>}
          </g>
        </svg>
      </div>
      <label className="block text-sm font-semibold text-stone-700">Largo del tubo: {largo} cm</label>
      <input type="range" min={5} max={40} step={1} value={largo} onChange={(e) => { setLargo(+e.target.value); usar(); }} className="w-full accent-amber-700" />
      <svg viewBox="0 0 400 50" className="w-full">
        <rect x="20" y="12" width={Math.min(360, largo * 9)} height="26" rx="4" fill="#a16207" />
        <ellipse cx="20" cy="25" rx="5" ry="20" fill="#bae6fd" stroke="#0284c7" />
        <ellipse cx={20 + Math.min(360, largo * 9)} cy="25" rx="3" ry="10" fill="#bae6fd" stroke="#0284c7" />
      </svg>
      <Mensaje>
        Tu telescopio acerca <b>{aumento} veces</b> ({grande} ÷ {chica}). {ok
          ? <>¡Quedó <b>enfocado</b>! El largo ideal es {grande} + {chica} = {ideal} cm. La imagen se ve al revés: es normal, la luz se dobla.</>
          : <>Está <b>borroso</b>. {largo < ideal ? 'Alarga' : 'Acorta'} el tubo. Pista: suma las dos distancias focales.</>}
      </Mensaje>
    </div>
  );
};

// ---------------------------------------------------------------- 6
const VIAJE = [
  { n: 'La Luna', t: '1 segundo', p: 'Ves la Luna como era hace un segundo.', c: '#d6d3d1', r: 16 },
  { n: 'El Sol', t: '8 minutos', p: 'Ves el Sol como era hace 8 minutos. (¡Nunca lo mires directo!)', c: '#fbbf24', r: 26 },
  { n: 'Júpiter', t: 'unos 40 minutos', p: 'Ves Júpiter como era hace casi una clase entera.', c: '#d97706', r: 18 },
  { n: 'Próxima Centauri', t: 'unos 4 años', p: 'Es la estrella más cercana después del Sol. Su luz salió cuando ibas en primaria.', c: '#f87171', r: 9 },
  { n: 'Sirio', t: 'unos 9 años', p: 'La estrella más brillante de la noche. Su luz salió cuando eras muy pequeño.', c: '#e0f2fe', r: 11 },
  { n: 'Centro de nuestra galaxia', t: 'unos 26,000 años', p: 'Esa luz salió cuando todavía no existían las ciudades.', c: '#fde68a', r: 22 },
  { n: 'Galaxia de Andrómeda', t: 'unos 2.5 millones de años', p: 'Su luz salió antes de que existieran los seres humanos como nosotros.', c: '#c7d2fe', r: 24 },
  { n: 'Galaxias muy lejanas', t: 'más de 13,000 millones de años', p: 'Telescopios como el James Webb detectan luz que salió cuando el Universo era muy joven.', c: '#fca5a5', r: 14 },
];
const MirarElPasado: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [i, setI] = useState(0);
  const o = VIAJE[i];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 160" className="w-full rounded-xl bg-[#060b1f]">
        {ESTRELLAS.slice(0, 120).map((s, k) => <circle key={k} cx={s.x} cy={s.y * 0.6} r={0.7} fill="#fff" opacity={0.4} />)}
        <circle cx="30" cy="80" r="12" fill="#3b82f6" /><text x="30" y="110" fill="#bfdbfe" fontSize="10" textAnchor="middle">Tierra</text>
        <circle cx="340" cy="80" r={o.r} fill={o.c} />
        <line x1="45" y1="80" x2={340 - o.r - 4} y2="80" stroke="#fde68a" strokeWidth="2" strokeDasharray="6 6">
          <animate attributeName="stroke-dashoffset" from="0" to="24" dur="0.6s" repeatCount="indefinite" />
        </line>
        <text x="340" y={80 + o.r + 18} fill="#fff" fontSize="11" textAnchor="middle">{o.n}</text>
      </svg>
      <input type="range" min={0} max={VIAJE.length - 1} value={i} onChange={(e) => { setI(+e.target.value); usar(); }} className="w-full accent-amber-700" />
      <div className="flex justify-between text-xs text-stone-600"><span>Cerca</span><span>Muy, muy lejos</span></div>
      <Mensaje>La luz de <b>{o.n}</b> tarda <b>{o.t}</b> en llegar a tus ojos. {o.p}</Mensaje>
    </div>
  );
};

// ---------------------------------------------------------------- 7
const ESCENAS = [
  { t: 'Hace unos 13,800 millones de años', d: 'El Universo nació muy pequeño y muy caliente.' },
  { t: 'Se estira y se enfría', d: 'El Universo se hizo más grande y se fue enfriando. Todavía no había estrellas.' },
  { t: 'Las primeras estrellas', d: 'El gas se juntó por la gravedad y se encendieron las primeras estrellas.' },
  { t: 'Se forman las galaxias', d: 'Las estrellas se agruparon en galaxias, como nuestra Vía Láctea.' },
  { t: 'Nacen el Sol y la Tierra', d: 'Mucho después, hace unos 4,600 millones de años, se formaron el Sol y la Tierra.' },
  { t: 'Hoy', d: 'El Universo sigue creciendo, y cada vez más rápido. Lo sabemos por la luz que detectan los telescopios.' },
];
const HistoriaUniverso: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [i, setI] = useState(0);
  const r = useMemo(() => rng(11), []);
  const pts = useMemo(() => Array.from({ length: 70 }, () => ({ a: r() * Math.PI * 2, d: r() })), [r]);
  const radio = [10, 45, 70, 90, 95, 112][i];
  const fondo = ['#7c2d12', '#3b0764', '#0f172a', '#0b1023', '#0b1023', '#050816'][i];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 220" className="w-full rounded-xl transition-colors" style={{ background: fondo }}>
        <circle cx="200" cy="110" r={radio} fill={i === 0 ? '#fde047' : 'none'} stroke={i > 0 ? '#a5b4fc' : 'none'} strokeDasharray="4 6" opacity={i === 0 ? 1 : 0.5} />
        {i === 0 && <circle cx="200" cy="110" r="22" fill="#fb923c" opacity="0.5" />}
        {i === 1 && pts.map((p, k) => <circle key={k} cx={200 + Math.cos(p.a) * p.d * radio} cy={110 + Math.sin(p.a) * p.d * radio} r="1.5" fill="#c4b5fd" opacity="0.5" />)}
        {i >= 2 && pts.slice(0, i === 2 ? 15 : 70).map((p, k) => <circle key={k} cx={200 + Math.cos(p.a) * p.d * radio} cy={110 + Math.sin(p.a) * p.d * radio * 0.9} r={i === 2 ? 2.5 : 1.3} fill="#fff" />)}
        {i >= 3 && [[-50, -30], [45, 25], [-20, 50], [60, -45]].map(([x, y], k) => (
          <ellipse key={k} cx={200 + x} cy={110 + y} rx="16" ry="6" fill="#e0e7ff" opacity="0.6" transform={`rotate(${k * 40} ${200 + x} ${110 + y})`} />
        ))}
        {i >= 4 && <g><circle cx="250" cy="150" r="7" fill="#fbbf24" /><circle cx="264" cy="150" r="3" fill="#3b82f6" /></g>}
        {i === 5 && [0, 1, 2, 3].map((k) => <path key={k} d={`M${200 + Math.cos(k * 1.57 + 0.78) * 125} ${110 + Math.sin(k * 1.57 + 0.78) * 95} l${Math.cos(k * 1.57 + 0.78) * 18} ${Math.sin(k * 1.57 + 0.78) * 14}`} stroke="#fde68a" strokeWidth="3" markerEnd="" />)}
      </svg>
      <div className="flex items-center justify-between gap-2">
        <Boton onClick={() => { setI(Math.max(0, i - 1)); usar(); }}>← Antes</Boton>
        <span className="text-xs text-stone-600">Escena {i + 1} de {ESCENAS.length}</span>
        <Boton activo onClick={() => { setI(Math.min(ESCENAS.length - 1, i + 1)); usar(); }}>Después →</Boton>
      </div>
      <Mensaje><b>{ESCENAS[i].t}.</b> {ESCENAS[i].d}</Mensaje>
    </div>
  );
};

// ---------------------------------------------------------------- 8
const CANICAS = (() => { const r = rng(3); const tipos = [...Array(5).fill('v'), ...Array(27).fill('mo'), ...Array(68).fill('eo')] as ('v' | 'mo' | 'eo')[]; for (let i = tipos.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [tipos[i], tipos[j]] = [tipos[j], tipos[i]]; } return tipos; })();
const LoQueNoSeVe: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [grav, setGrav] = useState(false);
  const [exp, setExp] = useState(false);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Boton activo={grav} onClick={() => { setGrav(!grav); usar(); }}>Activar gravedad</Boton>
        <Boton activo={exp} onClick={() => { setExp(!exp); usar(); }}>Activar expansión</Boton>
      </div>
      <svg viewBox="0 0 300 300" className="w-full max-w-sm mx-auto rounded-xl bg-[#0b0a14]">
        {CANICAS.map((t, k) => {
          const x = 18 + (k % 10) * 29.5, y = 18 + Math.floor(k / 10) * 29.5;
          if (t === 'v') return <g key={k}><circle cx={x} cy={y} r="11" fill="#fde68a" /><circle cx={x} cy={y} r="15" fill="#fde68a" opacity="0.25" /></g>;
          if (t === 'mo') return <circle key={k} cx={x} cy={y} r="11" fill={grav ? '#7c3aed' : '#16131f'} stroke={grav ? '#c4b5fd' : '#1f1b2b'} strokeWidth="2" />;
          return <circle key={k} cx={x} cy={y} r="11" fill={exp ? '#0e7490' : '#16131f'} stroke={exp ? '#67e8f9' : '#1f1b2b'} strokeWidth="2" strokeDasharray={exp ? '3 3' : ''} />;
        })}
      </svg>
      <Mensaje>
        Imagina que el Universo es una caja con 100 canicas. Solo <b>5 brillan</b>: estrellas, planetas, polvo y nosotros.
        {grav && <> Al activar la gravedad aparecen <b>27 canicas moradas</b>: la materia oscura. No da luz, pero hace que las galaxias giren más rápido.</>}
        {exp && <> Al activar la expansión aparecen <b>68 canicas azules</b>: la energía oscura, que hace que el Universo crezca cada vez más rápido.</>}
        {!grav && !exp && <> ¿Y las demás? Activa los botones para descubrirlas.</>}
      </Mensaje>
    </div>
  );
};


// ================================================================
// Módulo "Física en movimiento"
// ================================================================
const Carrito: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-22" y="-20" width="44" height="18" rx="5" fill="#c2410c" />
    <rect x="-12" y="-30" width="22" height="12" rx="3" fill="#fdba74" />
    <circle cx="-12" cy="0" r="6" fill="#1c1917" /><circle cx="12" cy="0" r="6" fill="#1c1917" />
  </g>
);

const ControlaMovimiento: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [d, setD] = useState(1); // metros
  const [t, setT] = useState(4); // segundos
  const [aviso, setAviso] = useState('Mueve los controles y presiona «Calcular».');
  const [resultado, setResultado] = useState<string | null>(null);
  const [pos, setPos] = useState(0); // 0 a 1 del recorrido
  const anim = useRef(0);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const inicioX = 40, escala = 160; // px por metro
  const cambiarD = (v: number) => {
    usar(); setResultado(null); setPos(0);
    setAviso(v > d ? 'La velocidad media aumenta: recorre más distancia en el mismo tiempo.' : v < d ? 'La velocidad media disminuye: recorre menos distancia en el mismo tiempo.' : aviso);
    setD(v);
  };
  const cambiarT = (v: number) => {
    usar(); setResultado(null); setPos(0);
    setAviso(v > t ? 'La velocidad media disminuye: tarda más en recorrer la misma distancia.' : v < t ? 'La velocidad media aumenta: tarda menos en recorrer la misma distancia.' : aviso);
    setT(v);
  };
  const calcular = () => {
    usar(); cancelAnimationFrame(anim.current);
    const dur = t * 1000 * 0.5; // la animación va al doble de rapidez para no esperar tanto
    const t0 = performance.now();
    const paso = (ahora: number) => {
      const k = Math.min(1, (ahora - t0) / dur); setPos(k);
      if (k < 1) anim.current = requestAnimationFrame(paso);
    };
    anim.current = requestAnimationFrame(paso);
    const v = d / t;
    setResultado(`v = d ÷ t = ${d.toFixed(1)} m ÷ ${t.toFixed(1)} s = ${v.toFixed(2)} m/s`);
  };
  const metaX = inicioX + d * escala;
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 120" className="w-full rounded-xl bg-white border border-stone-200">
        <rect x="20" y="78" width="370" height="10" rx="3" fill="#d6d3d1" />
        {[0, 0.5, 1, 1.5, 2].map((m) => (
          <g key={m}><line x1={inicioX + m * escala} x2={inicioX + m * escala} y1="88" y2="96" stroke="#78716c" /><text x={inicioX + m * escala} y="110" fontSize="10" textAnchor="middle" fill="#57534e">{m} m</text></g>
        ))}
        <line x1={inicioX} x2={inicioX} y1="40" y2="78" stroke="#15803d" strokeWidth="2" strokeDasharray="4 3" />
        <text x={inicioX} y="34" fontSize="10" textAnchor="middle" fill="#15803d">salida</text>
        <line x1={metaX} x2={metaX} y1="40" y2="78" stroke="#b91c1c" strokeWidth="2" strokeDasharray="4 3" />
        <text x={metaX} y="34" fontSize="10" textAnchor="middle" fill="#b91c1c">meta</text>
        <Carrito x={inicioX + pos * d * escala} y={78} />
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Distancia: {d.toFixed(1)} m</label>
      <input type="range" min={0.5} max={2} step={0.1} value={d} onChange={(e) => cambiarD(+e.target.value)} className="w-full accent-amber-700" />
      <label className="block text-sm font-semibold text-stone-700">Tiempo: {t.toFixed(1)} s</label>
      <input type="range" min={1} max={10} step={0.5} value={t} onChange={(e) => cambiarT(+e.target.value)} className="w-full accent-amber-700" />
      <Boton activo onClick={calcular}>Calcular</Boton>
      <Mensaje>{aviso}{resultado && <span className="block mt-1 font-semibold">{resultado}</span>}</Mensaje>
    </div>
  );
};

const SUPERFICIES = {
  lisa: { nombre: 'Lisa', alcance: 1, color: '#e7e5e4', texto: 'En esta simulación el carrito recorre una distancia mayor.' },
  tela: { nombre: 'Tela', alcance: 0.6, color: '#bfdbfe', texto: 'El recorrido es intermedio en este ejemplo.' },
  rugosa: { nombre: 'Rugosa (lija)', alcance: 0.32, color: '#a8a29e', texto: 'La fricción se opone al movimiento y el carrito se detiene en menor distancia en este ejemplo.' },
} as const;
type Sup = keyof typeof SUPERFICIES;

const SuperficieFrena: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [sup, setSup] = useState<Sup>('lisa');
  const [pos, setPos] = useState(0);
  const [termino, setTermino] = useState(false);
  const anim = useRef(0);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const inicioX = 40, largo = 330;
  const elegir = (k: Sup) => { usar(); cancelAnimationFrame(anim.current); setSup(k); setPos(0); setTermino(false); };
  const iniciar = () => {
    usar(); cancelAnimationFrame(anim.current); setTermino(false);
    const alcance = SUPERFICIES[sup].alcance, dur = 600 + 1800 * alcance, t0 = performance.now();
    const paso = (ahora: number) => {
      const k = Math.min(1, (ahora - t0) / dur);
      setPos(alcance * (1 - (1 - k) * (1 - k))); // frena poco a poco
      if (k < 1) anim.current = requestAnimationFrame(paso); else setTermino(true);
    };
    anim.current = requestAnimationFrame(paso);
  };
  const s = SUPERFICIES[sup];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{(Object.keys(SUPERFICIES) as Sup[]).map((k) => <Boton key={k} activo={sup === k} onClick={() => elegir(k)}>{SUPERFICIES[k].nombre}</Boton>)}</div>
      <svg viewBox="0 0 400 110" className="w-full rounded-xl bg-white border border-stone-200">
        <defs>
          <pattern id="rugoso" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#a8a29e" /><circle cx="2" cy="2" r="1.2" fill="#57534e" /><circle cx="5" cy="4.5" r="1" fill="#78716c" /></pattern>
          <pattern id="tela" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#bfdbfe" /><path d="M0 3h6M3 0v6" stroke="#93c5fd" strokeWidth="1" /></pattern>
        </defs>
        <rect x="20" y="70" width="370" height="14" rx="3" fill={sup === 'rugosa' ? 'url(#rugoso)' : sup === 'tela' ? 'url(#tela)' : s.color} stroke="#a8a29e" />
        <line x1={inicioX} x2={inicioX} y1="30" y2="70" stroke="#15803d" strokeWidth="2" strokeDasharray="4 3" />
        <text x={inicioX} y="24" fontSize="10" textAnchor="middle" fill="#15803d">mismo impulso</text>
        {termino && <g><line x1={inicioX} x2={inicioX + pos * largo} y1="96" y2="96" stroke="#b45309" strokeWidth="2" /><text x={inicioX + (pos * largo) / 2} y="106" fontSize="10" textAnchor="middle" fill="#92400e">distancia recorrida</text></g>}
        <Carrito x={inicioX + pos * largo} y={70} />
      </svg>
      <Boton activo onClick={iniciar}>Iniciar prueba</Boton>
      <Mensaje>
        <b>Superficie {s.nombre.toLowerCase()}.</b> {termino ? s.texto : 'Presiona «Iniciar prueba». El impulso es el mismo en todas las superficies.'}
        {termino && <span className="block mt-1 text-stone-600">Los resultados reales pueden variar según el material y el impulso.</span>}
      </Mensaje>
    </div>
  );
};


// ================================================================
// Módulo "AguaMed NL"
// ================================================================
const MAGNITUDES = [
  { id: 'L', nombre: 'Longitud', unidad: 'metro', simbolo: 'm', icono: '📏' },
  { id: 't', nombre: 'Tiempo', unidad: 'segundo', simbolo: 's', icono: '⏱️' },
  { id: 'm', nombre: 'Masa', unidad: 'kilogramo', simbolo: 'kg', icono: '⚖️' },
  { id: 'T', nombre: 'Temperatura', unidad: 'kelvin', simbolo: 'K', icono: '🌡️' },
  { id: 'I', nombre: 'Corriente eléctrica', unidad: 'ampere', simbolo: 'A', icono: '🔌' },
  { id: 'n', nombre: 'Cantidad de sustancia', unidad: 'mol', simbolo: 'mol', icono: '🧪' },
  { id: 'Iv', nombre: 'Intensidad luminosa', unidad: 'candela', simbolo: 'cd', icono: '💡' },
] as const;
type MagId = typeof MAGNITUDES[number]['id'];

const MagnitudesSI: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [mag, setMag] = useState<MagId>('m');
  const [ml, setMl] = useState(500);
  const [tara, setTara] = useState(false);
  const [c, setC] = useState(25);
  const [mm, setMm] = useState(2);
  const [seg, setSeg] = useState(30);
  const [otro, setOtro] = useState(1);
  const M = MAGNITUDES.find((x) => x.id === mag)!;
  const fmt = (n: number, d = 3) => n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
  let valor = '', mensaje = '', control: React.ReactNode = null, dibujo: React.ReactNode = null;
  if (mag === 'm') {
    const kg = ml / 1000 + (tara ? 0 : 0.035);
    valor = `${fmt(kg)} kg`;
    mensaje = ml === 1000 && tara ? '¡Exacto! 1,000 mL (1 litro) de agua pura tienen una masa de 1.000 kg en el Sistema Internacional.'
      : tara ? `${ml} mL de agua tienen una masa de ${fmt(ml / 1000)} kg.` : 'La balanza también pesa la botella vacía (0.035 kg). Presiona «TARA» para descontarla.';
    control = <><label className="block text-sm font-semibold text-stone-700">Agua en la botella: {ml} mL</label>
      <input type="range" min={0} max={1000} step={50} value={ml} onChange={(e) => { usar(); setMl(+e.target.value); }} className="w-full accent-amber-700" />
      <Boton activo={tara} onClick={() => { usar(); setTara(!tara); }}>TARA {tara ? '(activada)' : ''}</Boton></>;
    dibujo = <g><rect x="120" y="140" width="160" height="22" rx="4" fill="#57534e" /><rect x="150" y="162" width="100" height="18" rx="3" fill="#1c1917" /><text x="200" y="176" fill="#4ade80" fontSize="12" textAnchor="middle" fontFamily="monospace">{valor}</text>
      <rect x="180" y={140 - 100} width="40" height="100" rx="8" fill="#e0f2fe" stroke="#0284c7" /><rect x="181" y={140 - ml / 10} width="38" height={ml / 10} fill="#38bdf8" opacity="0.8" /></g>;
  } else if (mag === 'T') {
    valor = `${fmt(c + 273.15, 2)} K`;
    mensaje = `En ciencia usamos el kelvin (K) sin el símbolo de grado. Fórmula: K = °C + 273.15. Ahora: ${c} °C = ${fmt(c + 273.15, 2)} K.`;
    control = <><label className="block text-sm font-semibold text-stone-700">Temperatura del agua: {c} °C</label>
      <input type="range" min={0} max={100} step={1} value={c} onChange={(e) => { usar(); setC(+e.target.value); }} className="w-full accent-amber-700" /></>;
    dibujo = <g><rect x="190" y="30" width="20" height="120" rx="10" fill="#fff" stroke="#78716c" /><rect x="194" y={145 - c * 1.1} width="12" height={c * 1.1} rx="6" fill="#dc2626" /><circle cx="200" cy="155" r="16" fill="#dc2626" /></g>;
  } else if (mag === 'L') {
    valor = `${fmt(mm / 1000, 4)} m`;
    mensaje = mm === 2 ? 'El orificio de 2 mm de tu tapa regadera equivale a 0.002 m en el SI.' : `${mm} mm equivalen a ${fmt(mm / 1000, 4)} m. Para pasar de milímetros a metros, divide entre 1,000.`;
    control = <><label className="block text-sm font-semibold text-stone-700">Diámetro del orificio: {mm} mm</label>
      <input type="range" min={0.5} max={10} step={0.5} value={mm} onChange={(e) => { usar(); setMm(+e.target.value); }} className="w-full accent-amber-700" /></>;
    dibujo = <g><circle cx="200" cy="95" r="60" fill="#e7e5e4" stroke="#78716c" /><circle cx="200" cy="95" r={mm * 4} fill="#0c0a09" /><rect x="60" y="165" width="280" height="14" fill="#fde68a" stroke="#a16207" />{Array.from({ length: 29 }, (_, i) => <line key={i} x1={64 + i * 10} x2={64 + i * 10} y1="165" y2={i % 5 ? 170 : 174} stroke="#a16207" />)}</g>;
  } else if (mag === 't') {
    valor = `${seg} s`;
    mensaje = `${seg} segundos = ${fmt(seg / 60, 2)} minutos. Para pasar de segundos a minutos, divide entre 60.`;
    control = <><label className="block text-sm font-semibold text-stone-700">Tiempo en el cronómetro: {seg} s</label>
      <input type="range" min={0} max={120} step={5} value={seg} onChange={(e) => { usar(); setSeg(+e.target.value); }} className="w-full accent-amber-700" /></>;
    dibujo = <g><circle cx="200" cy="100" r="62" fill="#fff" stroke="#44403c" strokeWidth="4" /><line x1="200" y1="100" x2={200 + 50 * Math.sin((seg % 60) / 60 * 2 * Math.PI)} y2={100 - 50 * Math.cos((seg % 60) / 60 * 2 * Math.PI)} stroke="#dc2626" strokeWidth="3" /><rect x="190" y="28" width="20" height="10" fill="#44403c" /></g>;
  } else {
    const usos = { I: 'Mide cuánta carga eléctrica pasa por un cable cada segundo. Un foco LED usa alrededor de 0.05 A.', n: 'Cuenta partículas muy pequeñas (átomos o moléculas). 18 g de agua son 1 mol de moléculas de agua.', Iv: 'Mide qué tan intensa es la luz en una dirección. Una vela da aproximadamente 1 cd.' } as const;
    valor = `${otro} ${M.simbolo}`;
    mensaje = usos[mag as 'I' | 'n' | 'Iv'];
    control = <><label className="block text-sm font-semibold text-stone-700">Valor: {otro} {M.simbolo}</label>
      <input type="range" min={1} max={10} step={1} value={otro} onChange={(e) => { usar(); setOtro(+e.target.value); }} className="w-full accent-amber-700" /></>;
    dibujo = <text x="200" y="120" fontSize="70" textAnchor="middle">{M.icono}</text>;
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{MAGNITUDES.map((x) => <Boton key={x.id} activo={mag === x.id} onClick={() => { usar(); setMag(x.id); }}>{x.icono} {x.nombre}</Boton>)}</div>
      <svg viewBox="0 0 400 190" className="w-full rounded-xl bg-white border border-stone-200">{dibujo}</svg>
      {control}
      <div className="rounded-xl bg-stone-900 text-white px-4 py-3 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm">{M.nombre} · unidad: <b>{M.unidad}</b> · símbolo: <b>{M.simbolo}</b></span>
        <span className="text-xl font-bold font-mono">{valor}</span>
      </div>
      <Mensaje>{mensaje}</Mensaje>
    </div>
  );
};

const BOQUILLAS = {
  sin: { nombre: 'Sin dosificador (Q1)', factor: 1 },
  regadera: { nombre: 'Tapa regadera (Q2)', factor: 0.5 },
  malla: { nombre: 'Filtro de malla (Q2)', factor: 0.4 },
} as const;
type Boq = keyof typeof BOQUILLAS;

const CaudalAhorro: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [boq, setBoq] = useState<Boq>('sin');
  const [ap, setAp] = useState(80);
  const [tiempo, setTiempo] = useState(0);
  const [vol, setVol] = useState(0);
  const [midiendo, setMidiendo] = useState(false);
  const [q1, setQ1] = useState<number | null>(null);
  const [q2, setQ2] = useState<number | null>(null);
  const [msg, setMsg] = useState('Elige una boquilla y presiona «Iniciar prueba de 10 s».');
  const anim = useRef(0);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const caudal = ap * BOQUILLAS[boq].factor; // mL/s (llave al 100 % = 100 mL/s)
  const terminado = !midiendo && tiempo >= 10;
  const qMedido = terminado ? Math.min(vol, 1000) / 10 : null;
  const iniciar = () => {
    usar(); cancelAnimationFrame(anim.current); setMidiendo(true); setMsg('Llenando la botella…');
    const t0 = performance.now(), dur = 2500; // 10 s simulados en 2.5 s
    const paso = (ahora: number) => {
      const k = Math.min(1, (ahora - t0) / dur), t = 10 * k;
      setTiempo(t); setVol(caudal * t);
      if (k < 1) { anim.current = requestAnimationFrame(paso); return; }
      setMidiendo(false);
      const v = caudal * 10;
      if (v > 1000) setMsg('¡La botella se desbordó! Baja la apertura de la llave para no pasar de 1,000 mL en 10 s.');
      else {
        const q = v / 10;
        const base = `Recolectaste ${Math.round(v)} mL en 10 s. Tu caudal es de ${q.toFixed(0)} mL/s (${(q * 60 / 1000).toFixed(1)} L/min).`;
        setMsg(boq === 'sin' ? `${base} Guárdalo como Q1.` : q1 ? `${base} Con Q1 = ${q1.toFixed(0)} mL/s lograrías ${Math.round((q1 - q) / q1 * 100)} % de ahorro. Guárdalo como Q2.` : `${base} Guárdalo como Q2.`);
      }
    };
    anim.current = requestAnimationFrame(paso);
  };
  const vaciar = () => { usar(); cancelAnimationFrame(anim.current); setMidiendo(false); setTiempo(0); setVol(0); setMsg('Botella vacía. Lista para otra prueba.'); };
  const guardar = (cual: 1 | 2) => {
    usar();
    if (cual === 2 && q1 === null) { setMsg('Primero realiza y guarda tu medición Sin Dosificador (Q1) para poder calcular el ahorro.'); return; }
    if (qMedido === null || vol > 1000) { setMsg('Primero termina una prueba de 10 s sin que se desborde la botella.'); return; }
    if (cual === 1) {
      if (boq !== 'sin') { setMsg('Q1 es la medición sin dosificador. Elige «Sin dosificador» y vuelve a medir.'); return; }
      setQ1(qMedido); setQ2(null); setMsg(`Q1 guardado: ${qMedido.toFixed(0)} mL/s (${(qMedido * 0.06).toFixed(1)} L/min). Ahora coloca un dosificador y mide Q2 con la misma apertura.`);
    } else {
      if (q1 === null) { setMsg('Primero realiza y guarda tu medición Sin Dosificador (Q1) para poder calcular el ahorro.'); return; }
      if (boq === 'sin') { setMsg('Q2 es la medición con dosificador. Elige la tapa regadera o el filtro de malla.'); return; }
      setQ2(qMedido);
      const ah = Math.round((q1 - qMedido) / q1 * 100);
      setMsg(`Tu caudal Q2 bajó a ${qMedido.toFixed(0)} mL/s (${(qMedido * 0.06).toFixed(1)} L/min). ¡Lograste un ${ah} % de ahorro!`);
    }
  };
  const ahorro = q1 && q2 !== null ? Math.round((q1 - q2) / q1 * 100) : null;
  const nivel = Math.min(vol, 1000) / 1000;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{(Object.keys(BOQUILLAS) as Boq[]).map((k) => <Boton key={k} activo={boq === k} onClick={() => { usar(); if (!midiendo) { setBoq(k); setTiempo(0); setVol(0); } }}>{BOQUILLAS[k].nombre}</Boton>)}</div>
      <svg viewBox="0 0 400 220" className="w-full rounded-xl bg-white border border-stone-200">
        <rect x="150" y="14" width="90" height="16" rx="5" fill="#a8a29e" /><rect x="200" y="30" width="16" height="22" fill="#a8a29e" />
        {boq !== 'sin' && <rect x={boq === 'malla' ? 197 : 196} y="50" width="24" height="8" rx="2" fill={boq === 'malla' ? '#64748b' : '#2563eb'} />}
        {midiendo && Array.from({ length: boq === 'regadera' ? 4 : 1 }, (_, i) => <line key={i} x1={boq === 'regadera' ? 202 + i * 4 : 208} x2={boq === 'regadera' ? 202 + i * 4 : 208} y1="58" y2={196 - 140 * nivel} stroke="#38bdf8" strokeWidth={boq === 'sin' ? 6 * ap / 100 + 1 : 2} opacity="0.85" />)}
        <rect x="168" y="56" width="80" height="142" rx="10" fill="#f0f9ff" stroke="#0284c7" strokeWidth="2" />
        <rect x="170" y={196 - 140 * nivel} width="76" height={140 * nivel} fill="#38bdf8" opacity="0.75" />
        {Array.from({ length: 10 }, (_, i) => <g key={i}><line x1="168" x2="180" y1={196 - 14 * (i + 1)} y2={196 - 14 * (i + 1)} stroke="#0c4a6e" /><text x="162" y={199 - 14 * (i + 1)} fontSize="8" textAnchor="end" fill="#0c4a6e">{(i + 1) * 100}</text></g>)}
        <rect x="290" y="16" width="96" height="34" rx="6" fill="#1c1917" /><text x="338" y="39" fill="#4ade80" fontSize="18" textAnchor="middle" fontFamily="monospace">{tiempo.toFixed(2)} s</text>
        <text x="12" y="210" fontSize="10" fill="#57534e">botella PET graduada (mL)</text>
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Apertura de la llave: {ap} % {ap === 80 && '(sugerida)'}</label>
      <input type="range" min={0} max={100} step={5} value={ap} disabled={midiendo} onChange={(e) => { usar(); setAp(+e.target.value); setTiempo(0); setVol(0); }} className="w-full accent-amber-700" />
      <div className="flex flex-wrap gap-2">
        <Boton activo onClick={iniciar}>▶ Iniciar prueba de 10 s</Boton>
        <Boton onClick={vaciar}>Vaciar botella</Boton>
        <Boton onClick={() => guardar(1)}>Guardar como Q1</Boton>
        <Boton onClick={() => guardar(2)}>Guardar como Q2</Boton>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Volumen', `${Math.round(Math.min(vol, 1000))} mL`], ['Caudal', qMedido !== null && vol <= 1000 ? `${qMedido.toFixed(0)} mL/s` : '—'], ['Ahorro', ahorro !== null ? `${ahorro} %` : '—']].map(([t, v]) => (
          <div key={t} className="rounded-xl border border-stone-200 bg-white py-2"><div className="text-xs text-stone-500">{t}</div><div className="text-lg font-bold">{v}</div></div>
        ))}
      </div>
      <p className="text-xs text-stone-500">Q1 guardado: {q1 !== null ? `${q1.toFixed(0)} mL/s` : '—'} · Q2 guardado: {q2 !== null ? `${q2.toFixed(0)} mL/s` : '—'}</p>
      <Mensaje>{msg}</Mensaje>
    </div>
  );
};

const PRESAS = ['Presa La Boca', 'Presa El Cuchillo', 'Presa Cerro Prieto'] as const;
const PresasNL: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [presa, setPresa] = useState<typeof PRESAS[number]>('Presa La Boca');
  const [alumnos, setAlumnos] = useState(500);
  const [seg, setSeg] = useState(30);
  const [ah, setAh] = useState(0.5);
  const Q1 = 80; // mL/s, caudal sin dosificador del ejemplo del módulo
  const litros = Math.round(alumnos * seg * Q1 * ah * 22 / 1000);
  const tinacos = Math.floor(litros / 1100);
  const nivel = Math.min(1, 0.35 + litros / 80000);
  const fmt = (n: number) => n.toLocaleString('es-MX');
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{PRESAS.map((p) => <Boton key={p} activo={presa === p} onClick={() => { usar(); setPresa(p); }}>{p}</Boton>)}</div>
      <svg viewBox="0 0 400 180" className="w-full rounded-xl bg-sky-100 border border-stone-200">
        <path d="M0 120 L60 40 L120 100 L170 30 L240 110 L300 45 L360 95 L400 60 L400 180 L0 180Z" fill="#78716c" opacity="0.5" />
        <path d="M0 140 L90 70 L150 120 L230 60 L310 125 L400 90 L400 180 L0 180Z" fill="#57534e" opacity="0.55" />
        <rect x="40" y={170 - 70 * nivel} width="250" height={70 * nivel} fill="#0ea5e9" opacity="0.8" />
        <rect x="290" y="95" width="22" height="80" fill="#a8a29e" stroke="#57534e" />
        <text x="165" y="22" fontSize="13" textAnchor="middle" fill="#1c1917" fontWeight="700">{presa}</text>
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Alumnos de tu secundaria: {fmt(alumnos)}</label>
      <input type="range" min={100} max={1500} step={50} value={alumnos} onChange={(e) => { usar(); setAlumnos(+e.target.value); }} className="w-full accent-amber-700" />
      <label className="block text-sm font-semibold text-stone-700">Segundos de lavabo por alumno al día: {seg} s</label>
      <input type="range" min={10} max={60} step={5} value={seg} onChange={(e) => { usar(); setSeg(+e.target.value); }} className="w-full accent-amber-700" />
      <div className="flex flex-wrap gap-2"><Boton activo={ah === 0.5} onClick={() => { usar(); setAh(0.5); }}>Tapa regadera (50 %)</Boton><Boton activo={ah === 0.6} onClick={() => { usar(); setAh(0.6); }}>Filtro de malla (60 %)</Boton></div>
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl border border-stone-200 bg-white py-3"><div className="text-xs text-stone-500">Litros ahorrados al mes</div><div className="text-2xl font-bold">{fmt(litros)} L</div></div>
        <div className="rounded-xl border border-stone-200 bg-white py-3"><div className="text-xs text-stone-500">Equivale a tinacos de 1,100 L</div><div className="text-2xl font-bold">{fmt(tinacos)}</div></div>
      </div>
      <Mensaje>¡Gran impacto! Con {fmt(alumnos)} alumnos, {seg} s diarios y {Math.round(ah * 100)} % de ahorro, tu escuela ahorraría <b>{fmt(litros)} litros al mes</b> ({fmt(tinacos)} tinacos llenos, en 22 días de clases), ayudando a cuidar el agua de la {presa.replace('Presa ', 'presa ')}. <span className="block mt-1 text-stone-600">Cálculo con una llave sin dosificador de 80 mL/s.</span></Mensaje>
    </div>
  );
};


// ================================================================
// Módulo "Electromagnetismo en acción"
// ================================================================
const PolosMagneticos: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [dist, setDist] = useState(120);
  const [girado, setGirado] = useState(false);
  // Imán izquierdo fijo: N | S (el polo S queda hacia el centro).
  // Imán derecho: normal S | N (polo S hacia el centro) o girado N | S (polo N hacia el centro).
  const caraDerecha = girado ? 'N' : 'S';
  const iguales = caraDerecha === 'S';
  const cerca = dist <= 50;
  const x2 = 210 + dist - 60;
  const msg = !cerca
    ? 'Acerca los imanes con la barra para ver qué pasa.'
    : iguales ? '¡Se repelen! Quedaron frente a frente dos polos iguales (sur con sur).'
      : '¡Se atraen! Quedaron frente a frente polos opuestos (sur con norte).';
  const empuje = cerca && iguales ? 18 : 0;
  const Iman = ({ x, izq, der }: { x: number; izq: string; der: string }) => (
    <g transform={`translate(${x} 80)`}>
      <rect x="0" y="0" width="60" height="40" fill={izq === 'N' ? '#dc2626' : '#2563eb'} />
      <rect x="60" y="0" width="60" height="40" fill={der === 'N' ? '#dc2626' : '#2563eb'} />
      <text x="30" y="27" fill="#fff" fontSize="18" fontWeight="700" textAnchor="middle">{izq}</text>
      <text x="90" y="27" fill="#fff" fontSize="18" fontWeight="700" textAnchor="middle">{der}</text>
    </g>
  );
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 200" className="w-full rounded-xl bg-white border border-stone-200">
        <Iman x={30 - empuje} izq="N" der="S" />
        <Iman x={x2 + empuje} izq={girado ? 'N' : 'S'} der={girado ? 'S' : 'N'} />
        {cerca && iguales && <><text x={160} y={70} fontSize="22" textAnchor="middle">⟵</text><text x={x2 + empuje + 10} y={70} fontSize="22" textAnchor="middle">⟶</text></>}
        {cerca && !iguales && <text x={(150 + x2) / 2} y={70} fontSize="22" textAnchor="middle">⟶⟵</text>}
        <text x="200" y="180" fontSize="12" fill="#57534e" textAnchor="middle">Rojo = polo norte (N) · Azul = polo sur (S)</text>
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Distancia entre los imanes</label>
      <input type="range" min={20} max={120} step={5} value={dist} onChange={(e) => { usar(); setDist(+e.target.value); }} className="w-full accent-amber-700" />
      <div className="flex flex-wrap gap-2">
        <Boton onClick={() => { usar(); setDist(30); }}>Acercar</Boton>
        <Boton onClick={() => { usar(); setDist(120); }}>Separar</Boton>
        <Boton activo={girado} onClick={() => { usar(); setGirado(!girado); }}>↻ Girar el imán derecho</Boton>
      </div>
      <Mensaje>{msg}</Mensaje>
    </div>
  );
};

const DISPOSITIVOS = [
  { id: 'tel', icono: '📱', nombre: 'Teléfono celular', x: 60, y: 150, info: 'Envía y recibe tu voz, mensajes y fotos como ondas electromagnéticas que viajan hasta una antena.' },
  { id: 'radio', icono: '📻', nombre: 'Radio', x: 150, y: 165, info: 'Recibe música y noticias que la estación transmite con ondas de radio.' },
  { id: 'tv', icono: '📺', nombre: 'Televisión', x: 250, y: 165, info: 'Recibe imagen y sonido que llegan por ondas electromagnéticas desde una antena o un satélite.' },
  { id: 'sat', icono: '🛰️', nombre: 'Satélite', x: 330, y: 40, info: 'Recibe señales desde la Tierra y las reenvía a lugares muy lejanos, sin ningún cable.' },
  { id: 'ant', icono: '📡', nombre: 'Antena', x: 70, y: 50, info: 'Emite y capta ondas electromagnéticas para conectar teléfonos, radios y televisiones.' },
] as const;

const ComunicacionEM: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [sel, setSel] = useState<string | null>(null);
  const d = DISPOSITIVOS.find((x) => x.id === sel);
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 210" className="w-full rounded-xl bg-sky-50 border border-stone-200">
        {d && DISPOSITIVOS.filter((x) => x.id !== d.id).map((x) => (
          <line key={x.id} x1={d.x} y1={d.y} x2={x.x} y2={x.y} stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 6" />
        ))}
        {d && [16, 30, 44].map((r) => <circle key={r} cx={d.x} cy={d.y} r={r} fill="none" stroke="#f59e0b" opacity={0.7 - r / 80} />)}
        {DISPOSITIVOS.map((x) => (
          <g key={x.id} onClick={() => { usar(); setSel(x.id); }} style={{ cursor: 'pointer' }}>
            <circle cx={x.x} cy={x.y} r="22" fill={sel === x.id ? '#fde68a' : '#fff'} stroke="#a8a29e" />
            <text x={x.x} y={x.y + 9} fontSize="24" textAnchor="middle">{x.icono}</text>
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap gap-2">{DISPOSITIVOS.map((x) => <Boton key={x.id} activo={sel === x.id} onClick={() => { usar(); setSel(x.id); }}>{x.icono} {x.nombre}</Boton>)}</div>
      <Mensaje>{d ? <><b>{d.nombre}.</b> {d.info} Todos usan ondas electromagnéticas, por eso no necesitan un cable directo.</> : 'Toca un aparato para ver qué información transmite.'}</Mensaje>
    </div>
  );
};

const OBJETOS_IMAN = {
  bocina: { nombre: 'Bocina', icono: '🔊', donde: 'Atrás del cono hay un imán y una bobina de alambre.', funcion: 'La corriente hace vibrar la bobina junto al imán; esa vibración mueve el cono y produce el sonido.' },
  cierre: { nombre: 'Cierre magnético', icono: '👜', donde: 'Dentro de las dos partes del broche hay imanes pequeños.', funcion: 'Los polos opuestos se atraen y mantienen cerrada la bolsa sin botones.' },
  adorno: { nombre: 'Adorno de refrigerador', icono: '🧲', donde: 'En la parte de atrás tiene una lámina o un imán plano.', funcion: 'Se pega a la puerta de acero del refrigerador y sostiene notas o dibujos.' },
} as const;

const ImanEnObjetos: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [k, setK] = useState<keyof typeof OBJETOS_IMAN>('bocina');
  const [ver, setVer] = useState(false);
  const o = OBJETOS_IMAN[k];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{(Object.keys(OBJETOS_IMAN) as (keyof typeof OBJETOS_IMAN)[]).map((x) => <Boton key={x} activo={k === x} onClick={() => { usar(); setK(x); setVer(false); }}>{OBJETOS_IMAN[x].icono} {OBJETOS_IMAN[x].nombre}</Boton>)}</div>
      <svg viewBox="0 0 400 180" className="w-full rounded-xl bg-white border border-stone-200">
        {k === 'bocina' && <g><rect x="140" y="30" width="120" height="120" rx="12" fill="#44403c" /><circle cx="200" cy="90" r="45" fill="#78716c" /><circle cx="200" cy="90" r="16" fill="#292524" />
          {ver && <><rect x="185" y="78" width="30" height="24" fill="#dc2626" stroke="#fff" strokeWidth="2" /><circle cx="200" cy="90" r="22" fill="none" stroke="#f59e0b" strokeWidth="3" /></>}</g>}
        {k === 'cierre' && <g><path d="M120 60 h160 l-20 100 h-120z" fill="#a16207" /><path d="M150 60 q50 -50 100 0" fill="none" stroke="#713f12" strokeWidth="6" /><rect x="185" y="62" width="30" height="16" rx="4" fill="#d6d3d1" />
          {ver && <><rect x="190" y="64" width="10" height="12" fill="#dc2626" /><rect x="200" y="64" width="10" height="12" fill="#2563eb" /></>}</g>}
        {k === 'adorno' && <g><rect x="110" y="20" width="180" height="150" rx="8" fill="#e7e5e4" stroke="#a8a29e" /><rect x="170" y="60" width="60" height="60" rx="10" fill="#f59e0b" /><text x="200" y="100" fontSize="28" textAnchor="middle">⭐</text>
          {ver && <rect x="178" y="68" width="44" height="44" rx="6" fill="none" stroke="#dc2626" strokeWidth="4" strokeDasharray="5 3" />}</g>}
      </svg>
      <Boton activo={ver} onClick={() => { usar(); setVer(!ver); }}>{ver ? 'Ocultar el imán' : '🔍 Mostrar dónde está el imán'}</Boton>
      <Mensaje>{ver ? <><b>{o.donde}</b> {o.funcion}</> : '¿Dónde crees que está el imán? Piensa antes de mostrarlo.'}</Mensaje>
    </div>
  );
};

const ElectroimanYLuz: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [on, setOn] = useState(false);
  const [luz, setLuz] = useState(false);
  const clips = [0, 1, 2, 3];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 200" className="w-full rounded-xl bg-white border border-stone-200">
        <rect x="30" y="60" width="40" height="60" rx="4" fill="#1c1917" /><rect x="40" y="52" width="8" height="8" fill="#78716c" /><rect x="54" y="52" width="8" height="8" fill="#78716c" />
        <text x="50" y="95" fill="#fde047" fontSize="12" textAnchor="middle">9 V</text>
        <path d={on ? 'M44 52 C44 20 120 20 130 70' : 'M44 52 C44 20 100 18 105 40'} fill="none" stroke="#b45309" strokeWidth="3" />
        <path d="M58 52 C58 30 120 140 130 100" fill="none" stroke="#b45309" strokeWidth="3" />
        <rect x="120" y="80" width="90" height="10" fill="#a8a29e" /><polygon points="210,80 225,85 210,90" fill="#a8a29e" />
        {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={130 + i * 9} cy="85" rx="4" ry="10" fill="none" stroke="#b45309" strokeWidth="2" />)}
        {on && [24, 34].map((r) => <ellipse key={r} cx="170" cy="85" rx={r + 40} ry={r} fill="none" stroke="#f59e0b" strokeDasharray="4 5" opacity="0.7" />)}
        {clips.map((i) => <rect key={i} x={on ? 222 + i * 4 : 150 + i * 18} y={on ? 92 + i * 12 : 172} width="6" height="14" rx="3" fill="none" stroke="#64748b" strokeWidth="2" />)}
        <g transform="translate(300 40)">
          <circle cx="40" cy="60" r="38" fill="#e5e7eb" stroke="#9ca3af" /><circle cx="40" cy="60" r="8" fill="#fff" stroke="#9ca3af" />
          {luz && ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'].map((c, i) => <path key={c} d={`M${6 + i * 5} ${40 + i * 4} q34 -30 68 0`} fill="none" stroke={c} strokeWidth="3" opacity="0.85" />)}
          <text x="40" y="118" fontSize="11" textAnchor="middle" fill="#57534e">CD</text>
        </g>
      </svg>
      <div className="flex flex-wrap gap-2">
        <Boton activo={on} onClick={() => { usar(); setOn(true); }}>🔌 Conectar</Boton>
        <Boton activo={!on} onClick={() => { usar(); setOn(false); }}>Desconectar</Boton>
        <Boton activo={luz} onClick={() => { usar(); setLuz(!luz); }}>🔦 {luz ? 'Apagar linterna' : 'Alumbrar el CD'}</Boton>
      </div>
      <Mensaje>
        {on ? 'Al pasar corriente por la bobina, el clavo se vuelve un imán y atrae los clips.' : 'Sin corriente, el clavo deja de ser imán y los clips caen.'}{' '}
        {luz && 'La luz blanca de la linterna se separa en colores al reflejarse en el CD: la luz también es una onda electromagnética.'}
        <span className="block mt-1 text-stone-600">Recuerda: en el salón solo el docente conecta la pila, y solo unos segundos.</span>
      </Mensaje>
    </div>
  );
};

const SITUACIONES = [
  { icono: '🧲', texto: 'Acercas el polo norte de un imán al polo norte de otro. ¿Qué pasa?', opciones: ['Se atraen', 'Se repelen', 'No pasa nada'], ok: 1, retro: 'Los polos iguales se repelen; los opuestos se atraen.' },
  { icono: '🥄', texto: '¿Cuál de estos objetos atrae un imán escolar?', opciones: ['Un clavo de hierro', 'Una cuchara de plástico', 'Un lápiz de madera'], ok: 0, retro: 'El hierro y algunos aceros son atraídos; el plástico y la madera no.' },
  { icono: '🔋', texto: 'Enrollas alambre en un clavo y lo conectas a una pila. ¿Qué ocurre?', opciones: ['El clavo se calienta y brilla', 'El clavo se vuelve un imán', 'El clavo se derrite'], ok: 1, retro: 'La corriente eléctrica produce un efecto magnético: es un electroimán.' },
  { icono: '📱', texto: '¿Cómo llega un mensaje de tu celular a otro teléfono?', opciones: ['Por un cable muy largo', 'Con ondas electromagnéticas', 'Con sonido muy fuerte'], ok: 1, retro: 'Los celulares usan ondas electromagnéticas, igual que la radio y la televisión.' },
  { icono: '💡', texto: '¿Qué acción ayuda a ahorrar electricidad en casa?', opciones: ['Dejar la TV encendida sin verla', 'Cambiar focos por focos LED', 'Abrir el refrigerador seguido'], ok: 1, retro: 'Los focos LED dan la misma luz con menos energía eléctrica.' },
];

const RepasoEM: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [comprobado, setComprobado] = useState(false);
  const s = SITUACIONES[i];
  return (
    <div className="space-y-3">
      <div className="text-xs text-stone-500">Situación {i + 1} de {SITUACIONES.length}</div>
      <div className="rounded-xl bg-white border border-stone-200 p-4 flex gap-3 items-center"><span className="text-4xl">{s.icono}</span><p className="font-semibold text-stone-800">{s.texto}</p></div>
      <div className="flex flex-col gap-2">{s.opciones.map((o, k) => <Boton key={k} activo={elegida === k} onClick={() => { usar(); setElegida(k); setComprobado(false); }}>{o}</Boton>)}</div>
      <div className="flex flex-wrap gap-2">
        <Boton onClick={() => { usar(); if (elegida !== null) setComprobado(true); }}>Comprobar</Boton>
        {comprobado && i < SITUACIONES.length - 1 && <Boton activo onClick={() => { setI(i + 1); setElegida(null); setComprobado(false); }}>Siguiente ▶</Boton>}
        {comprobado && i === SITUACIONES.length - 1 && <Boton onClick={() => { setI(0); setElegida(null); setComprobado(false); }}>Volver a empezar</Boton>}
      </div>
      <Mensaje>{!comprobado ? (elegida === null ? 'Elige una respuesta y presiona «Comprobar».' : 'Presiona «Comprobar».') : elegida === s.ok ? <>✅ ¡Correcto! {s.retro}</> : <>❌ Todavía no. {s.retro}</>}</Mensaje>
    </div>
  );
};


// ================================================================
// Módulo "Espacios frescos"
// ================================================================
const EstadosMateria: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [temp, setTemp] = useState(20); // °C, agua
  const [t, setT] = useState(0);
  const anim = useRef(0);
  useEffect(() => {
    let t0 = performance.now();
    const paso = (a: number) => { setT((a - t0) / 1000); anim.current = requestAnimationFrame(paso); };
    anim.current = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(anim.current);
  }, []);
  const estado = temp < 0 ? 'sólido' : temp < 100 ? 'líquido' : 'gas';
  const vib = 1 + Math.max(0, temp + 40) / 25;
  const N = 36;
  const pos = Array.from({ length: N }, (_, i) => {
    const fx = (i * 37.17) % 1, fy = (i * 91.73) % 1;
    const fila = Math.floor(i / 6), col = i % 6;
    const ph = i * 1.7;
    if (estado === 'sólido') return { x: 145 + col * 22 + vib * Math.sin(t * 9 + ph), y: 95 + fila * 18 + vib * Math.cos(t * 11 + ph) };
    if (estado === 'líquido') {
      const x = 105 + ((col * 32 + fy * 18 + t * (8 + temp / 6) * (i % 2 ? 1 : -1)) % 190 + 190) % 190;
      return { x, y: 125 + fila * 13 + 4 * Math.sin(t * 3 + ph) };
    }
    const v = 30 + temp / 3;
    const xx = ((fx * 280 + t * v * Math.cos(ph)) % 280 + 280) % 280, yy = ((fy * 150 + t * v * Math.sin(ph)) % 150 + 150) % 150;
    return { x: 60 + (xx > 140 ? 280 - xx : xx) * 2, y: 40 + (yy > 75 ? 150 - yy : yy) * 2 };
  });
  const msg = estado === 'sólido'
    ? 'Sólido (hielo): las partículas están muy juntas, en posiciones fijas, y solo vibran.'
    : estado === 'líquido'
      ? 'Líquido (agua): las partículas siguen juntas, pero se deslizan unas sobre otras. Por eso el líquido toma la forma del recipiente.'
      : 'Gas (vapor de agua): las partículas están muy separadas y se mueven libremente en todas direcciones.';
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 220" className="w-full rounded-xl bg-white border border-stone-200">
        <rect x="50" y="30" width="300" height="180" fill="none" stroke="#78716c" strokeWidth="3" />
        {pos.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="7" fill={temp < 0 ? '#7dd3fc' : temp < 100 ? '#3b82f6' : '#a5b4fc'} stroke="#1e3a8a" strokeWidth="1" />)}
        <rect x="290" y="8" width="104" height="22" rx="5" fill="#1c1917" /><text x="342" y="24" fill="#4ade80" fontSize="13" textAnchor="middle" fontFamily="monospace">{temp} °C</text>
      </svg>
      <label className="block text-sm font-semibold text-stone-700">Temperatura del agua: {temp} °C · estado: {estado}</label>
      <input type="range" min={-40} max={140} step={5} value={temp} onChange={(e) => { usar(); setTemp(+e.target.value); }} className="w-full accent-amber-700" />
      <div className="flex flex-wrap gap-2">
        <Boton onClick={() => { usar(); setTemp(-20); }}>❄️ Enfriar mucho</Boton>
        <Boton onClick={() => { usar(); setTemp(25); }}>🌡️ Temperatura ambiente</Boton>
        <Boton onClick={() => { usar(); setTemp(120); }}>🔥 Calentar mucho</Boton>
      </div>
      <Mensaje>{msg} Al subir la temperatura, las partículas se mueven más rápido. <span className="block mt-1 text-stone-600">El agua se congela a 0 °C y hierve a 100 °C (a nivel del mar).</span></Mensaje>
    </div>
  );
};

const ELEMENTOS_PATIO = {
  sombra: { nombre: 'Toldo de sombra', icono: '⛱️', msg: 'La sombra reduce la exposición directa a la radiación solar.' },
  arboles: { nombre: 'Árboles y plantas', icono: '🌳', msg: 'La vegetación puede aportar sombra, y la evaporación del agua de las hojas puede contribuir al enfriamiento.' },
  techo: { nombre: 'Techo claro', icono: '🏠', msg: 'Un techo de color claro refleja más luz del Sol. Considera las propiedades térmicas, la seguridad y la disponibilidad del material; la densidad por sí sola no determina su aislamiento.' },
} as const;
type ElemPatio = keyof typeof ELEMENTOS_PATIO;

const EspacioFresco: React.FC<Props> = ({ onUse }) => {
  const usar = useUsoUnaVez(onUse);
  const [on, setOn] = useState<Record<ElemPatio, boolean>>({ sombra: false, arboles: false, techo: false });
  const [ultimo, setUltimo] = useState<ElemPatio | null>(null);
  const [exacto, setExacto] = useState(false);
  const n = Object.values(on).filter(Boolean).length;
  const cambiar = (k: ElemPatio) => { usar(); setExacto(false); setOn({ ...on, [k]: !on[k] }); setUltimo(on[k] ? null : k); };
  const sol = n === 0 ? 'Mucha' : n === 1 ? 'Menos' : n === 2 ? 'Poca' : 'Muy poca';
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 220" className="w-full rounded-xl border border-stone-200" style={{ background: '#e0f2fe' }}>
        <circle cx="360" cy="34" r="20" fill="#facc15" />
        {[0, 1, 2].map((i) => <line key={i} x1={345 - i * 6} y1={52 + i * 4} x2={260 - i * 40} y2={150} stroke="#facc15" strokeWidth="3" opacity={on.sombra && i < 2 ? 0.15 : 0.7} />)}
        <rect x="0" y="150" width="400" height="70" fill={n >= 2 ? '#d6d3d1' : '#e7e5e4'} />
        <rect x="20" y="80" width="110" height="70" fill="#fef3c7" stroke="#a16207" />
        <polygon points="12,80 138,80 75,50" fill={on.techo ? '#f5f5f4' : '#7f1d1d'} stroke="#57534e" />
        {on.sombra && <g><line x1="190" y1="150" x2="190" y2="95" stroke="#57534e" strokeWidth="3" /><line x1="300" y1="150" x2="300" y2="95" stroke="#57534e" strokeWidth="3" /><rect x="180" y="88" width="130" height="10" fill="#f97316" /><ellipse cx="245" cy="168" rx="70" ry="10" fill="#57534e" opacity="0.35" /></g>}
        {on.arboles && [340, 160].map((x) => <g key={x}><rect x={x - 4} y="120" width="8" height="32" fill="#78350f" /><circle cx={x} cy="110" r="22" fill="#16a34a" /><ellipse cx={x + 6} cy="160" rx="28" ry="7" fill="#14532d" opacity="0.3" /></g>)}
        <text x="230" y="205" fontSize="11" textAnchor="middle" fill="#44403c">Patio escolar</text>
      </svg>
      <div className="flex flex-wrap gap-2">{(Object.keys(ELEMENTOS_PATIO) as ElemPatio[]).map((k) => <Boton key={k} activo={on[k]} onClick={() => cambiar(k)}>{ELEMENTOS_PATIO[k].icono} {on[k] ? 'Quitar' : 'Agregar'} {ELEMENTOS_PATIO[k].nombre.toLowerCase()}</Boton>)}</div>
      <div className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm">Exposición directa al Sol en el patio: <b>{sol}</b></div>
      <Boton onClick={() => { usar(); setExacto(true); }}>¿Cuántos grados baja exactamente?</Boton>
      <Mensaje>{exacto ? 'Este modelo es conceptual. Para conocer el cambio real se necesitan mediciones, por ejemplo con un termómetro en distintas zonas y a la misma hora.'
        : ultimo ? ELEMENTOS_PATIO[ultimo].msg : 'Agrega elementos al patio para hacerlo más fresco y lee qué aporta cada uno.'}</Mensaje>
    </div>
  );
};

// ----------------------------------------------------------------
export const SIMULADORES: Record<string, InfoSimulador> = {
  'ojo-vs-telescopio': { id: 'ojo-vs-telescopio', titulo: 'Ojo vs. telescopio', instruccion: 'Mueve la barra para cambiar el tamaño de la abertura que junta la luz. Observa las estrellas y la Luna.', reflexion: ['¿Qué cambió en el cielo cuando la abertura fue más grande?', '¿Por qué tu ojo solo ve las estrellas más brillantes?'], Componente: OjoVsTelescopio },
  'luz-que-no-ves': { id: 'luz-que-no-ves', titulo: 'La luz que no ves', instruccion: 'Elige con qué "anteojos" quieres mirar la misma galaxia.', reflexion: ['¿Qué aparato te dejó ver más cosas escondidas?', '¿Por qué los científicos usan varios telescopios para un mismo objeto?'], Componente: LuzQueNoVes },
  'cuerda-de-ondas': { id: 'cuerda-de-ondas', titulo: 'La cuerda de ondas', instruccion: 'Mueve la barra para agitar la cuerda despacio o rápido. Fíjate en qué zona cae tu onda.', reflexion: ['¿Qué pasa con las ondas cuando agitas más rápido?', '¿En qué zona está la única luz que ven tus ojos?'], Componente: CuerdaDeOndas },
  'lupas-refraccion': { id: 'lupas-refraccion', titulo: 'Lupas y refracción', instruccion: 'Elige una lupa y muévela hasta que la imagen de la ventana se vea clara en la hoja.', reflexion: ['¿A qué distancia enfocó cada lupa?', '¿Por qué la imagen se ve al revés?'], Componente: LupasRefraccion },
  'arma-telescopio': { id: 'arma-telescopio', titulo: 'Arma tu telescopio', instruccion: 'Escoge tus dos lupas y ajusta el largo del tubo hasta que la imagen quede enfocada.', reflexion: ['¿Qué combinación de lupas acerca más?', '¿Cómo sabes qué largo debe tener tu tubo?'], Componente: ArmaTelescopio },
  'mirar-el-pasado': { id: 'mirar-el-pasado', titulo: 'Mirar lejos es mirar el pasado', instruccion: 'Mueve la barra para viajar desde la Luna hasta las galaxias más lejanas.', reflexion: ['¿Por qué al mirar una estrella vemos el pasado?'], Componente: MirarElPasado },
  'historia-universo': { id: 'historia-universo', titulo: 'La historia del Universo', instruccion: 'Avanza escena por escena para recorrer la historia del Universo.', reflexion: ['¿Cómo era el Universo al principio y cómo es hoy?'], Componente: HistoriaUniverso },
  'fm-controla-movimiento': { id: 'fm-controla-movimiento', titulo: 'Controla el movimiento', instruccion: 'Mueve la distancia y el tiempo, y presiona «Calcular» para ver la velocidad media del carrito.', reflexion: ['¿Qué sucede con la velocidad si duplicas la distancia y mantienes el mismo tiempo?', '¿Qué sucede si duplicas el tiempo y mantienes la misma distancia?'], Componente: ControlaMovimiento },
  'fm-superficie-frena': { id: 'fm-superficie-frena', titulo: 'La superficie que frena', instruccion: 'Elige una superficie y presiona «Iniciar prueba». El impulso inicial siempre es el mismo.', reflexion: ['¿Por qué cambia el recorrido al cambiar la superficie?', '¿Qué condiciones deben mantenerse iguales para comparar?'], Componente: SuperficieFrena },
  'sim-magnitudes-si': { id: 'sim-magnitudes-si', titulo: 'Taller de las 7 magnitudes del Sistema Internacional', instruccion: 'Elige una magnitud y mueve la barra. En la balanza, presiona «TARA» para descontar la botella vacía.', reflexion: ['¿Por qué en el Sistema Internacional la unidad base de masa es el kilogramo (kg) y no el gramo?', 'Si el agua de la llave de tu casa está a 25 °C, ¿cuántos kelvin (K) marca el termómetro?'], Componente: MagnitudesSI },
  'sim-caudal-ahorro': { id: 'sim-caudal-ahorro', titulo: 'Laboratorio de caudal y ahorro de agua', instruccion: 'Mide primero sin dosificador y guárdalo como Q1. Después coloca un dosificador, mide con la misma apertura y guárdalo como Q2.', reflexion: ['Si dejas abierta la llave al mismo porcentaje durante 10 segundos, ¿por qué con la tapa regadera sube menos el nivel del agua?', '¿Qué pasaría con el porcentaje de ahorro si los orificios de la tapa fueran demasiado grandes?'], Componente: CaudalAhorro },
  'sim-presas-nl': { id: 'sim-presas-nl', titulo: 'Impacto en las presas de Nuevo León', instruccion: 'Elige una presa, el número de alumnos, los segundos de lavabo y tu dosificador para ver cuánta agua ahorraría tu escuela.', reflexion: ['¿Cuántos litros ahorraría tu propia secundaria al mes si todos los lavabos tuvieran tu dosificador?', '¿Por qué pequeñas acciones multiplicadas por cientos de personas generan un impacto real en las presas del estado?'], Componente: PresasNL },
  'polos-magneticos': { id: 'polos-magneticos', titulo: 'Polos de los imanes', instruccion: 'Acerca y separa los imanes. Después gira el imán de la derecha y vuelve a acercarlos.', reflexion: ['¿Qué cambió al girar un imán?', '¿Cómo predices si dos imanes se atraerán?'], Componente: PolosMagneticos },
  'comunicacion-electromagnetica': { id: 'comunicacion-electromagnetica', titulo: 'Aparatos que se comunican sin cables', instruccion: 'Toca cada aparato para ver qué información transmite.', reflexion: ['¿Qué tienen en común estos aparatos?', '¿Por qué no necesitan un cable directo?'], Componente: ComunicacionEM },
  'iman-en-objetos': { id: 'iman-en-objetos', titulo: 'El imán escondido', instruccion: 'Elige un objeto, piensa dónde está su imán y después muéstralo.', reflexion: ['¿Qué función tiene el imán en cada objeto?', '¿Qué cambiaría si el objeto no tuviera imán?'], Componente: ImanEnObjetos },
  'electroiman-y-luz': { id: 'electroiman-y-luz', titulo: 'Electroimán y luz', instruccion: 'Conecta y desconecta la pila. Después alumbra el CD con la linterna.', reflexion: ['¿Por qué el clavo atrae los clips solo cuando hay corriente?', '¿Qué observas en la luz reflejada en el CD?'], Componente: ElectroimanYLuz },
  'repaso-electromagnetismo': { id: 'repaso-electromagnetismo', titulo: 'Repaso: electricidad y magnetismo', instruccion: 'Lee cada situación, elige una respuesta y presiona «Comprobar».', reflexion: ['¿Qué evidencia apoya tu respuesta?', '¿Cómo se relaciona cada situación con un aparato de tu casa?'], Componente: RepasoEM },
  'phet-estados-materia': { id: 'phet-estados-materia', titulo: 'Estados de la materia: el modelo de partículas', instruccion: 'Mueve la temperatura y observa cómo se acomodan y se mueven las partículas del agua. Si quieres explorar más, abre el simulador PhET en «Recursos del tema».', reflexion: ['¿Qué diferencias observaste entre los tres estados?', '¿Qué cambia en el movimiento de las partículas cuando aumenta la temperatura?'], Componente: EstadosMateria },
  'espacio-fresco': { id: 'espacio-fresco', titulo: 'Construyendo un espacio fresco', instruccion: 'Agrega o quita sombra, vegetación y un techo claro al patio. Lee qué aporta cada elemento.', reflexion: ['¿Qué cambios de diseño pueden reducir la exposición directa al Sol?', '¿Qué mediciones necesitarías para comprobar el desempeño de tu propuesta?'], Componente: EspacioFresco },
  'lo-que-no-se-ve': { id: 'lo-que-no-se-ve', titulo: 'Lo que no se ve del Universo', instruccion: 'Activa la gravedad y la expansión para descubrir lo que no brilla.', reflexion: ['¿Cuántas de las 100 canicas podemos ver?', '¿Cómo saben los científicos que existe lo que no se ve?'], Componente: LoQueNoSeVe },
};
