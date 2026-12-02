import React, { useEffect, useMemo, useState } from 'react';
import { Play, Box, CheckCircle2, Award, Lock, GraduationCap, Target } from 'lucide-react';
import type { ModuleItem, Semester } from '../../types/curriculum';
import { api, type User } from '../../lib/api';
import { STATIONS, PARK_THEMES, EXTRA_SPOTS, type StationInfo } from '../../data/parkStations';
import { Celebration, TimeTag } from '../Celebration';

type Progress = Record<string, { visited: boolean; sim: boolean; challenge: boolean }>;

const STATUS = {
  done: { label: 'Reto completado', cls: 'bg-[#E6F2EB] text-[#17623F]' },
  sim: { label: 'En curso', cls: 'bg-[#FDF0D5] text-[#8A5A00]' },
  visited: { label: 'Visitada', cls: 'bg-[#DCE8F8] text-[#1D4F91]' },
  none: { label: 'Sin visitar', cls: 'bg-[#E9ECEA] text-[#3E4C59]' },
} as const;

const GENERIC: StationInfo = {
  theme: 'energia', color: '#17623F', left: 50, top: 12, phenomenon: '', measure: '', tool: '', formulas: '',
  challenge: { question: '', options: [], correct: 0, explanation: '' },
};

interface Props {
  semester: Semester;
  user: User | null | undefined;
  onPlay: (mod: ModuleItem) => void;
  /** Dentro de la página del área: el título del área ya va arriba, aquí solo «Las atracciones». */
  asSection?: boolean;
}

export function ParkView({ semester, user, onPlay, asSection }: Props) {
  const modules = semester.modules;
  const stations = useMemo(() => {
    let extra = 0;
    return modules.map((m, i) => {
      const known = m.simulatorConfig && STATIONS[m.simulatorConfig.type];
      const info = known || { ...GENERIC, ...EXTRA_SPOTS[extra++ % EXTRA_SPOTS.length] };
      return { mod: m, info, n: i + 1 };
    });
  }, [modules]);

  const [sel, setSel] = useState(0);
  const [theme, setTheme] = useState<string>('todas');
  const [progress, setProgress] = useState<Progress>({});
  const [choice, setChoice] = useState<number | null>(null);
  const [tab, setTab] = useState<'recorrido' | 'todas' | 'insignias'>('recorrido');
  const [party, setParty] = useState(false);
  const logged = !!user;

  useEffect(() => {
    if (!logged) { setProgress({}); return; }
    api<{ items: Progress }>('park/progress').then(r => setProgress(r.items)).catch(() => {});
  }, [logged]);

  const mark = (moduleId: string, step: 'visited' | 'sim' | 'challenge') => {
    if (!logged) return;
    setProgress(p => {
      const cur = p[moduleId] || { visited: false, sim: false, challenge: false };
      return { ...p, [moduleId]: { visited: true, sim: cur.sim || step === 'sim', challenge: cur.challenge || step === 'challenge' } };
    });
    api('park/progress', { body: { moduleId, step } }).catch(() => {});
    // Regla del pico y el final: al resolver el último reto, celebración
    if (step === 'challenge' && !progress[moduleId]?.challenge) {
      const done = stations.filter(s => s.mod.id === moduleId || progress[s.mod.id]?.challenge).length;
      if (done === stations.length) setParty(true);
    }
  };

  const statusOf = (id: string) => {
    const p = progress[id];
    return p?.challenge ? STATUS.done : p?.sim ? STATUS.sim : p?.visited ? STATUS.visited : STATUS.none;
  };

  const pick = (i: number) => { setSel(i); setChoice(null); mark(stations[i].mod.id, 'visited'); };
  const cur = stations[Math.min(sel, stations.length - 1)];
  if (!cur) return null;
  const visible = stations.filter(s => theme === 'todas' || s.info.theme === theme);
  const doneCount = stations.filter(s => progress[s.mod.id]?.visited).length;
  const challengeCount = stations.filter(s => progress[s.mod.id]?.challenge).length;
  const curDone = !!progress[cur.mod.id]?.challenge;
  const ch = cur.info.challenge;
  const answered = choice !== null;
  const badges = [
    { label: 'Primer viaje', on: doneCount > 0 },
    ...stations.map(s => ({ label: `Reto: ${s.mod.shortName}`, on: !!progress[s.mod.id]?.challenge })),
    { label: 'Recorrido completo', on: stations.length > 0 && challengeCount === stations.length },
  ];

  const card = 'rounded-[28px] leaf-glass';

  return <div className="space-y-6">
    {/* Encabezado */}
    <section className="flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-[.12em] text-[#8A5A00]">{asSection ? 'Recorrido del Parque' : `Proyecto integrador · ${semester.name}`}</p>
        {asSection
          ? <h2 className="font-display text-4xl font-bold leading-tight text-[#17623F]">Las atracciones</h2>
          : <h1 className="font-display text-4xl font-bold leading-tight text-[#17623F] sm:text-5xl">{semester.projectIntegratorTitle || 'Parque Temático de la Física'}</h1>}
        <p className="text-lg leading-relaxed text-[#3E4C59]">
          {stations.length} atracciones, {stations.length} equipos. Cada una junta {(semester.articulatedSubjects || []).join(', ') || 'las asignaturas del semestre'}. <strong className="text-[#1F2933]">Primero juegas con el simulador, después lees la explicación.</strong>
        </p>
      </div>
      <div className={`${card} flex min-w-64 flex-col gap-2.5 p-5`}>
        {logged ? <>
          <span className="text-xs font-bold uppercase tracking-[.08em] text-[#5B6670]">Tu recorrido</span>
          <span className="text-2xl font-bold text-[#1F2933]">{doneCount} de {stations.length} estaciones</span>
          <span className="block h-2.5 overflow-hidden rounded-full bg-[#E3E8E2]" role="progressbar" aria-valuemin={0} aria-valuemax={stations.length} aria-valuenow={doneCount} aria-label="Estaciones visitadas">
            <span className="block h-full rounded-full bg-[#E8731C]" style={{ width: `${stations.length ? (doneCount / stations.length) * 100 : 0}%` }} />
          </span>
          <span className="text-sm text-[#5B6670]">{challengeCount} reto(s) completado(s)</span>
        </> : <>
          <span className="leading-relaxed text-[#1F2933]">Inicia sesión para guardar qué atracciones visitaste y ganar insignias.</span>
          <a href="/panel" className="self-start inline-flex min-h-11 items-center rounded-full border-2 border-[#17623F] px-5 font-semibold text-[#17623F]">Iniciar sesión</a>
        </>}
      </div>
    </section>

    {party && <Celebration title="¡Recorrido completo!" text={`Resolviste los ${stations.length} retos del Parque y ganaste la insignia «Recorrido completo». ¡Así se aprende física jugando!`}
      action={{ label: 'Ver mis insignias', onClick: () => setTab('insignias') }} onClose={() => setParty(false)} />}

    {/* Pestañas: una cosa a la vez (carga cognitiva y divulgación progresiva) */}
    <div role="tablist" aria-label="Secciones del Parque" className="leaf-tabs leaf-glass"
      onKeyDown={e => { const order = ['recorrido', 'todas', 'insignias'] as const; const i = order.indexOf(tab);
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = order[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; setTab(n); setTimeout(() => document.getElementById('tab-' + n)?.focus(), 0); } }}>
      {([['recorrido', 'Mapa y ficha'], ['todas', `Todas las atracciones (${stations.length})`], ['insignias', logged ? `Insignias (${badges.filter(b => b.on).length}/${badges.length})` : 'Insignias']] as const).map(([id, label]) =>
        <button key={id} id={'tab-' + id} type="button" role="tab" aria-selected={tab === id} aria-controls={'panel-' + id} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{label}</button>)}
    </div>

    {tab === 'recorrido' && <div id="panel-recorrido" role="tabpanel" aria-labelledby="tab-recorrido" className="space-y-6">
    {/* Mapa del recorrido */}
    <section aria-labelledby="mapa-parque" className="space-y-3">
      <h2 id="mapa-parque" className="text-sm font-bold text-[#3E4C59]">Mapa del recorrido · toca una estación</h2>
      <div className="relative hidden h-[440px] overflow-hidden rounded-3xl bg-[#DDEFD9] sm:block">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 440" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="#C7E3C1" /><circle cx="950" cy="390" r="60" fill="#C7E3C1" />
          <circle cx="940" cy="50" r="34" fill="#C7E3C1" /><circle cx="50" cy="400" r="40" fill="#C7E3C1" />
          <path d="M500 65 L500 365 M120 215 L880 215 M500 365 L500 440" fill="none" stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round" />
          <ellipse cx="500" cy="215" rx="380" ry="150" fill="none" stroke="#FFFFFF" strokeWidth="34" />
          <ellipse cx="500" cy="215" rx="380" ry="150" fill="none" stroke="#D9C9A3" strokeWidth="4" strokeDasharray="10 12" />
          <ellipse cx="500" cy="218" rx="120" ry="92" fill="#EFE3C4" stroke="#D9C9A3" strokeWidth="4" />
        </svg>
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-[#17623F]">Entrada</span>
        {stations.map((s, i) => {
          const st = statusOf(s.mod.id);
          const active = i === sel;
          return <button key={s.mod.id} type="button" onClick={() => pick(i)}
            aria-label={`Estación ${s.n}: ${s.info.statue ? 'Plaza del Dr. Moi · ' : ''}${s.mod.shortName}`} aria-pressed={active}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5" style={{ left: `${s.info.left}%`, top: `${s.info.top}%` }}>
            {s.info.statue
              ? <img src="/inicio/dr-moi.jpg" alt="" width={104} height={104} className={`h-[104px] w-[104px] rounded-full border-[5px] object-cover shadow-lg ${active ? 'border-[#E8731C]' : 'border-white'}`} />
              : <span className={`inline-flex h-14 w-14 items-center justify-center rounded-full border-4 text-xl font-bold text-white shadow-lg ${active ? 'border-[#E8731C]' : 'border-white'}`} style={{ background: s.info.color }}>{s.n}</span>}
            <span className="whitespace-nowrap rounded-lg bg-white px-2.5 py-1 text-sm font-bold text-[#1F2933] shadow">{s.info.statue ? `Plaza del Dr. Moi · ${s.mod.shortName}` : s.mod.shortName}</span>
            {logged && <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${st.cls}`}>{st.label}</span>}
          </button>;
        })}
      </div>
      {/* En celular el mapa se vuelve lista */}
      <ol className="space-y-2.5 sm:hidden">
        {stations.map((s, i) => <li key={s.mod.id}>
          <button type="button" onClick={() => pick(i)} aria-pressed={i === sel}
            className={`${card} flex w-full items-center gap-3.5 p-3 text-left ${i === sel ? 'border-2 border-[#E8731C]' : ''}`}>
            {s.info.statue
              ? <img src="/inicio/dr-moi.jpg" alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
              : <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ background: s.info.color }}>{s.n}</span>}
            <span className="flex flex-col"><span className="font-bold text-[#1F2933]">{s.mod.shortName}</span><span className="text-sm text-[#5B6670]">{s.mod.category}</span></span>
            {logged && <span className={`ml-auto whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${statusOf(s.mod.id).cls}`}>{statusOf(s.mod.id).label}</span>}
          </button>
        </li>)}
      </ol>
    </section>

    {/* Ficha */}
    <section aria-labelledby="ficha-atraccion" className="grid gap-6 lg:grid-cols-[7fr_5fr]">
      <article className={`${card} overflow-hidden`}>
        <div className="flex flex-col items-center justify-center gap-3 bg-[#1F2933] px-5 py-10 text-center text-white">
          <Box size={44} className="text-[#E8731C]" aria-hidden="true" />
          <span className="text-lg font-bold">{cur.mod.simulatorConfig?.title || 'Simulador'}</span>
          <button type="button" onClick={() => { mark(cur.mod.id, 'sim'); onPlay(cur.mod); }}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#E8731C] px-6 font-bold text-[#1F2933] hover:bg-[#ed8c43]">
            <Play size={16} className="fill-[#1F2933]" aria-hidden="true" /> Jugar con el simulador</button>
          <span className="text-sm text-[#C9D2C8]">Abre la atracción completa: simulador, guía y recursos.</span>
        </div>
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-[.08em] text-white" style={{ background: cur.info.color }}>Estación {cur.n} · {cur.mod.teamName}</span>
            {logged && <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusOf(cur.mod.id).cls}`}>{statusOf(cur.mod.id).label}</span>}
          </div>
          <div className="flex items-center gap-4">
            {cur.info.statue && <img src="/inicio/dr-moi.jpg" alt="El Dr. Moi, director del campus" className="h-[72px] w-[72px] shrink-0 rounded-full border-[3px] border-[#E8731C] object-cover" />}
            <div>
              <h2 id="ficha-atraccion" className="font-display text-3xl font-bold text-[#17623F]">{cur.mod.shortName}</h2>
              {cur.info.statue && <p className="font-semibold text-[#B4530F]">La estatua del Dr. Moi · plaza central del parque</p>}
            </div>
          </div>
          {cur.info.phenomenon && <p className="text-lg leading-relaxed text-[#3E4C59]">{cur.info.phenomenon}</p>}
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[['Tema', cur.mod.category], ['Qué se mide', cur.info.measure], ['Nivel', 'Normal superior · transposición a secundaria'], ['Herramienta digital', cur.info.tool]]
              .filter(([, v]) => v).map(([k, v]) => <div key={k} className="rounded-xl bg-[#F3F5F2] px-4 py-3">
                <dt className="text-xs font-bold uppercase text-[#5B6670]">{k}</dt><dd className="mt-0.5 font-semibold text-[#1F2933]">{v}</dd></div>)}
          </dl>
          <details className="group rounded-xl bg-white/40 px-4 py-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-lg font-bold text-[#1F2933]">Qué se aprende, por asignatura <span className="text-sm font-semibold text-[#17623F] group-open:hidden">Ver</span><span className="hidden text-sm font-semibold text-[#17623F] group-open:inline">Ocultar</span></summary>
          <ul className="list-disc space-y-1.5 pb-2 pl-5 leading-relaxed text-[#1F2933]">
            <li><strong>Mecánica:</strong> {cur.mod.subjectPurposes.mecanica}</li>
            <li><strong>Álgebra:</strong> {cur.mod.subjectPurposes.algebra}</li>
            <li><strong>Tecnologías:</strong> {cur.mod.subjectPurposes.tecnologias}</li>
            <li><strong>Didáctica:</strong> {cur.mod.subjectPurposes.didactica}</li>
          </ul>
          </details>
        </div>
      </article>

      <aside className="flex flex-col gap-5">
        {ch.question && <div className={`${card} space-y-3 p-5`} aria-labelledby="reto-estacion">
          <span id="reto-estacion" className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.1em] text-[#8A5A00]"><Target size={14} aria-hidden="true" /> Reto de la estación</span>
          <TimeTag min="≈ 2 min" />
          <p className="text-lg leading-relaxed text-[#1F2933]">{ch.question}</p>
          <fieldset className="space-y-2" disabled={answered && choice === ch.correct}>
            <legend className="sr-only">Elige tu respuesta</legend>
            {ch.options.map((o, i) => {
              const picked = choice === i, right = i === ch.correct;
              const cls = !answered || !picked ? 'border-[#C9D2C8] bg-white' : right ? 'border-[#17623F] bg-[#E6F2EB]' : 'border-[#B4530F] bg-[#FCE3D3]';
              return <button key={o} type="button" onClick={() => { setChoice(i); if (right) mark(cur.mod.id, 'challenge'); }}
                className={`flex min-h-11 w-full items-center justify-between rounded-xl border-2 px-4 text-left font-semibold text-[#1F2933] ${cls}`}>
                {o}{answered && picked && <span className="text-sm">{right ? '¡Correcto!' : 'Intenta otra vez'}</span>}
              </button>;
            })}
          </fieldset>
          {(curDone || (answered && choice === ch.correct)) && <p className="rounded-xl bg-[#E6F2EB] p-3.5 leading-relaxed text-[#1F2933]" aria-live="polite">
            <CheckCircle2 size={16} className="mr-1 inline text-[#17623F]" aria-hidden="true" />{ch.explanation}</p>}
          {!logged && <p className="text-sm text-[#5B6670]">Inicia sesión para que el reto cuente en tu recorrido.</p>}
        </div>}

        <details className={`${card} group space-y-2.5 p-5`}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold uppercase tracking-[.1em] text-[#0E6B5C]"><span className="flex items-center gap-2"><GraduationCap size={14} aria-hidden="true" /> Para el docente</span><span className="text-[#5B6670] normal-case tracking-normal group-open:hidden">Mostrar</span><span className="hidden text-[#5B6670] normal-case tracking-normal group-open:inline">Ocultar</span></summary>
          {cur.info.formulas && <p className="leading-relaxed"><strong>Fórmulas clave:</strong> {cur.info.formulas}</p>}
          <p className="leading-relaxed"><strong>Criterio de la rúbrica:</strong> {cur.mod.rubric.criterio}</p>
          <p className="leading-relaxed"><strong>Nivel esperado:</strong> {cur.mod.rubric.nivelEsperado}</p>
          <button type="button" onClick={() => onPlay(cur.mod)} className="inline-flex min-h-11 items-center font-semibold text-[#17623F] underline underline-offset-4">Abrir la guía de {cur.mod.guideSections.length} apartados</button>
        </details>

      </aside>
    </section>
    </div>}

    {tab === 'insignias' && <div id="panel-insignias" role="tabpanel" aria-labelledby="tab-insignias" className="space-y-4">
      <div className={`${card} space-y-3 p-6`}>
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.1em] text-[#5B6670]"><Award size={14} aria-hidden="true" /> Insignias</span>
        {logged
          ? <ul className="flex flex-wrap gap-2">{badges.map(b => <li key={b.label} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${b.on ? 'bg-[#E6F2EB] text-[#17623F]' : 'bg-[#E9ECEA] text-[#5B6670]'}`}>
            {!b.on && <Lock size={12} aria-hidden="true" />}{b.label}{!b.on && <span className="sr-only"> (bloqueada)</span>}</li>)}</ul>
          : <p className="text-[#3E4C59]">Inicia sesión para ganar insignias.</p>}
        {logged && <p className="text-sm text-[#5B6670]">Te faltan {stations.length - challengeCount} reto(s) para la insignia «Recorrido completo».</p>}
      </div>
    </div>}

    {/* Filtros y todas las atracciones */}
    {tab === 'todas' && <section id="panel-todas" role="tabpanel" aria-labelledby="tab-todas" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="todas-atracciones" className="font-display text-3xl font-bold text-[#17623F]">{theme === 'todas' ? 'Todas las atracciones' : 'Atracciones de este tema'}</h2>
        <div role="group" aria-label="Filtrar por tema" className="flex flex-wrap gap-2">
          {PARK_THEMES.map(t => <button key={t.id} type="button" onClick={() => setTheme(t.id)} aria-pressed={theme === t.id}
            className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${theme === t.id ? 'border-[#17623F] bg-[#17623F] text-white' : 'border-[#C9D2C8] bg-white text-[#1F2933]'}`}>{t.label}</button>)}
        </div>
      </div>
      <div className="leaf-asym">
        {visible.map(s => {
          const i = stations.indexOf(s);
          return <button key={s.mod.id} type="button" onClick={() => { pick(i); setTab('recorrido'); setTimeout(() => document.getElementById('ficha-atraccion')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30); }}
            className={`${card} flex flex-col items-start gap-2 p-5 text-left ${i === sel ? 'border-2 border-[#E8731C]' : ''}`}>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full font-bold text-white" style={{ background: s.info.color }}>{s.n}</span>
            <span className="font-display text-xl font-bold text-[#1F2933]">{s.mod.shortName}</span>
            <span className="text-sm text-[#5B6670]">{s.mod.teamName} · {s.mod.category}</span>
            {logged && <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${statusOf(s.mod.id).cls}`}>{statusOf(s.mod.id).label}</span>}
          </button>;
        })}
      </div>
    </section>}
  </div>;
}
