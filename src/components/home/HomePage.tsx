import React, { useMemo, useState } from 'react';
import { Search, FerrisWheel, BookOpen, FileText, Mic, CalendarDays, Library, Play, Eye, EyeOff } from 'lucide-react';
import type { Semester } from '../../types/curriculum';
import type { User } from '../../lib/api';
import type { SiteDesign } from '../../lib/designSchema';
import { challengeOfTheWeek } from '../../data/weeklyChallenges';
import { CalendarSection } from '../CalendarSection';
import { ResourcesSection } from '../ResourcesSection';

// Contenido real publicado (se actualiza aquí cuando se agregan artículos o episodios fijos).
const RECENT_ARTICLES = [
  { id: '003', tag: 'Bitácora · Investigación educativa', title: 'Investigar no empieza con una respuesta: empieza leyendo lo que otros ya descubrieron' },
  { id: '002', tag: 'Bitácora · Investigación educativa', title: 'Investigar no es cosa de científicos: es la forma en que todos tomamos decisiones' },
  { id: '001', tag: 'Investigación educativa', title: 'El bienestar socioemocional docente en Nuevo León: desafíos institucionales para una educación más humana' },
];
const EPISODES = [
  { title: 'Tecnologías Emergentes', tag: 'Herramientas digitales para explorar y enseñar física' },
  { title: 'Lara E-learning', tag: 'Aprendizaje en entornos digitales' },
  { title: 'B-learning', tag: 'Aprendizaje combinado' },
  { title: 'Aprendizaje Adaptativo y Analítica Educativa', tag: 'Datos para personalizar el aprendizaje' },
];
const MODULES_COUNT = 5;
const GLOWS = ['#ffc94d', '#5fd3ad', '#ff9a5c', '#a48bff', '#7cc0ff', '#e0b58a'];

type Hit = { label: string; kind: string; go: () => void };

interface Props {
  design: SiteDesign;
  curriculum: Semester[];
  user: User | null | undefined;
  onSemester: (n: number) => void;
  onModule: (id: string) => void;
}

export function HomePage({ design, curriculum, user, onSemester, onModule }: Props) {
  const first = curriculum.find(s => s.number === 1);
  const attractions = first?.modules ?? [];
  const { week, challenge } = useMemo(() => challengeOfTheWeek(), []);
  const [showAnswer, setShowAnswer] = useState(false);
  const [q, setQ] = useState('');
  const featured = design.home.featured;

  // Buscador: semestres, atracciones, secciones, artículos y episodios.
  const index = useMemo<Hit[]>(() => {
    const go = (url: string) => () => { window.location.href = url; };
    return [
      { label: 'Parque Temático de la Física', kind: '1.er semestre', go: () => onSemester(1) },
      { label: 'Módulos de aprendizaje', kind: 'Zona', go: go('/modulos') },
      { label: 'Artículos', kind: 'Zona', go: go('/?articles=1') },
      { label: 'Podcast', kind: 'Zona', go: go('/?podcast=1') },
      { label: 'Calendario de actividades', kind: 'Zona', go: go('/?calendario=1') },
      { label: 'Biblioteca del grupo', kind: 'Zona', go: go('/?biblioteca=1') },
      ...curriculum.map(s => ({ label: s.name, kind: 'Semestre', go: () => onSemester(s.number) })),
      ...attractions.map(m => ({ label: m.shortName || m.title, kind: `Atracción · ${m.category || m.teamName || ''}`, go: () => onModule(m.id) })),
      ...RECENT_ARTICLES.map(a => ({ label: a.title, kind: 'Artículo', go: go('/?articles=1&a=' + a.id) })),
      ...EPISODES.map((e, i) => ({ label: e.title, kind: 'Episodio de podcast', go: go('/?podcast=1&ep=' + (i + 1)) })),
    ];
  }, [curriculum, attractions, onSemester, onModule]);
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const hits = q.trim().length < 2 ? [] : index.filter(h => norm(h.label + ' ' + h.kind).includes(norm(q.trim()))).slice(0, 8);

  const zones = [
    { icon: FerrisWheel, tint: 'bg-[#FDF0D5] text-[#8A5A00]', label: '1.er semestre', title: 'Parque Temático de la Física', text: `${attractions.length} atracciones con simulador: de la Montaña Rusa a los Carritos Chocones.`, cta: 'Entrar al Parque', onClick: () => onSemester(1) },
    { icon: BookOpen, tint: 'bg-[#D9F0EC] text-[#0E6B5C]', label: `${MODULES_COUNT} módulos`, title: 'Módulos de aprendizaje', text: 'Proyectos de Física para 2.º de secundaria, del Universo al ahorro de agua.', cta: 'Ver módulos', href: '/modulos' },
    { icon: FileText, tint: 'bg-[#FCE3D3] text-[#B4530F]', label: 'Investigación', title: 'Artículos', text: 'Investigación educativa escrita por el grupo y revisada con rúbrica de arbitraje.', cta: 'Leer artículos', href: '/?articles=1' },
    { icon: Mic, tint: 'bg-[#ECE4F8] text-[#5B3FA8]', label: `${EPISODES.length} episodios`, title: 'Podcast', text: 'Tecnologías y pedagogías emergentes: e-learning, b-learning y analítica educativa.', cta: 'Escuchar', href: '/?podcast=1' },
    { icon: CalendarDays, tint: 'bg-[#DCE8F8] text-[#1D4F91]', label: 'Agenda', title: 'Calendario', text: 'Foros, entregas y los recuerdos de cada actividad del grupo.', cta: 'Ver calendario', href: '/?calendario=1' },
    { icon: Library, tint: 'bg-[#EFE6DC] text-[#7A4E25]', label: 'Crece con el grupo', title: 'Biblioteca del grupo', text: 'Documentación, fuentes bibliográficas y evidencias del proyecto.', cta: 'Abrir biblioteca', href: '/?biblioteca=1' },
  ];

  const sections = design.home.sections.filter(s => s.visible);
  const card = 'rounded-[28px] leaf-glass';
  const h2 = 'font-display text-3xl font-bold text-[#17623F]';

  return <div className="leaf-home">
    {/* Hero */}
    <section className="relative">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[5fr_6fr] lg:gap-10 lg:py-14">
        <div className="space-y-5">
          {design.home.badge && <p className="text-xs font-bold uppercase tracking-[.12em] text-[#B4530F]">{design.home.badge}</p>}
          <h1 className="font-display text-4xl font-bold leading-[1.05] text-[#17623F] sm:text-6xl">{design.home.title}</h1>
          <p className="text-lg leading-relaxed text-[#3E4C59]">El campus digital de la generación 2026–2030 de la Licenciatura en Enseñanza y Aprendizaje de la Física: un parque de atracciones mecánicas y astronómicas para aprender jugando.</p>

          <div className="relative">
            <form role="search" onSubmit={e => { e.preventDefault(); hits[0]?.go(); }} className="leaf-glass flex items-stretch gap-2 rounded-full p-1.5 pl-2">
              <label htmlFor="leaf-buscar" className="sr-only">Buscar en Campus LEAF</label>
              <Search aria-hidden="true" className="ml-2 self-center text-[#5B6670]" size={20} />
              <input id="leaf-buscar" type="search" value={q} onChange={e => setQ(e.target.value)} autoComplete="off"
                placeholder="Busca materia, semestre o recurso" className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-base text-[#1F2933] outline-none placeholder:text-[#5B6670]" />
              <button type="submit" className="leaf-cta min-h-11 rounded-full px-5 font-bold">Buscar</button>
            </form>
            {q.trim().length >= 2 && <ul role="listbox" aria-label="Resultados" className={`${card} absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-auto p-1.5`}>
              {hits.length === 0 && <li className="p-3 text-sm text-[#5B6670]">Sin resultados para «{q.trim()}».</li>}
              {hits.map((h, i) => <li key={i}><button type="button" onClick={() => { setQ(''); h.go(); }} className="flex w-full min-h-11 flex-col items-start rounded-lg px-3 py-2 text-left hover:bg-[#F3F5F2]">
                <span className="text-sm font-semibold text-[#1F2933]">{h.label}</span><span className="text-xs text-[#5B6670]">{h.kind}</span></button></li>)}
            </ul>}
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => onSemester(1)} className="inline-flex min-h-12 items-center rounded-full bg-[#17623F] px-6 font-semibold text-white hover:bg-[#0F4A2E]">Entrar al Parque</button>
            <a href="/modulos" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#17623F] bg-white px-6 font-semibold text-[#17623F] hover:bg-[#E6F2EB]">Ver módulos</a>
            <a href="/panel" className="inline-flex min-h-12 items-center px-2 font-semibold text-[#17623F] underline underline-offset-4">{user ? 'Mi panel' : 'Iniciar sesión'}</a>
          </div>
        </div>
        <figure className="leaf-blob-frame m-0 p-3 sm:p-5">
          <img src="/inicio/mascotas-1600.jpg" srcSet="/inicio/mascotas-900.jpg 900w, /inicio/mascotas-1600.jpg 1600w" sizes="(min-width: 1024px) 640px, 100vw"
            width={1600} height={901} fetchPriority="high"
            alt="Las mascotas de Campus LEAF —Mika, Tiko, Pico, Tato, Chente y el Dr. Moi— dan la bienvenida en la entrada de «El Parque»"
            className="block h-auto w-full rounded-[36px] shadow-[0_30px_60px_-24px_rgba(23,98,63,.55)]" />
          <figcaption className="mt-3 text-center text-sm font-medium text-[#3E4C59]">El elenco del proyecto «El Parque»: Mika, Tiko, Pico, Tato, Chente y el Dr. Moi.</figcaption>
        </figure>
      </div>
    </section>

    <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6">
      {/* Zonas */}
      <section aria-labelledby="zonas" className="space-y-5">
        <div><h2 id="zonas" className={h2}>Explora el campus por zonas</h2><p className="mt-1 text-[#5B6670]">Cada zona tiene su color y su propósito.</p></div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:pb-8">
          {zones.map((z, i) => {
            const Icon = z.icon;
            const inner = <>
              <span className={`inline-flex h-14 w-14 items-center justify-center rounded-[22px] shadow-[0_10px_22px_-10px_rgba(31,41,51,.35)] ${z.tint}`} aria-hidden="true"><Icon size={28} /></span>
              <span className={`text-xs font-bold uppercase tracking-[.1em] ${z.tint.split(' ')[1]}`}>{z.label}</span>
              <span className="font-display text-2xl font-bold text-[#1F2933]">{z.title}</span>
              <span className="leading-relaxed text-[#3E4C59]">{z.text}</span>
              <span className="mt-auto pt-1 font-bold text-[#17623F] underline decoration-2 underline-offset-4 decoration-[#E8731C]/60">{z.cta}</span>
            </>;
            const cls = `${card} leaf-glow flex min-h-11 flex-col gap-2.5 p-6 text-left ${i % 3 === 1 ? 'lg:translate-y-8' : ''}`;
            return z.href
              ? <a key={z.title} href={z.href} className={cls} style={{ '--glow': GLOWS[i % GLOWS.length] } as React.CSSProperties}>{inner}</a>
              : <button key={z.title} type="button" onClick={z.onClick} className={cls} style={{ '--glow': GLOWS[i % GLOWS.length] } as React.CSSProperties}>{inner}</button>;
          })}
        </div>
      </section>

      {/* Destacado + reto */}
      <section className="grid gap-6 lg:grid-cols-[7fr_5fr]">
        {featured.show && <article className={`${card} flex flex-col overflow-hidden`}>
          <div className="flex min-h-48 flex-col justify-end gap-3 bg-[#17623F] p-7 text-white">
            <span className="self-start rounded-full bg-[#E8731C] px-3 py-1 text-xs font-bold uppercase tracking-[.1em] text-[#1F2933]">Destacado de la semana</span>
            <h2 className="font-display text-3xl font-bold leading-tight text-white">{featured.title}</h2>
          </div>
          <div className="space-y-4 p-7">
            {featured.text && <p className="leading-relaxed text-[#3E4C59]">{featured.text}</p>}
            {featured.linkUrl && <a href={featured.linkUrl} className="inline-flex min-h-11 items-center rounded-full bg-[#17623F] px-5 font-semibold text-white hover:bg-[#0F4A2E]">{featured.linkLabel}</a>}
          </div>
        </article>}

        <aside aria-labelledby="reto" className={`${card} flex flex-col gap-3.5 p-6 ${featured.show ? '' : 'lg:col-span-2'}`}>
          <span className="text-xs font-bold uppercase tracking-[.1em] text-[#8A5A00]">Reto de física · semana {week}</span>
          <h2 id="reto" className="font-display text-2xl font-bold text-[#17623F]">{challenge.attraction}</h2>
          <p className="text-lg leading-relaxed text-[#1F2933]">{challenge.question}</p>
          {showAnswer && <div className="rounded-xl bg-[#E6F2EB] p-4 leading-relaxed text-[#1F2933]" aria-live="polite">
            <strong className="text-[#17623F]">{challenge.answer}</strong> {challenge.explanation}
          </div>}
          <div className="mt-auto flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setShowAnswer(v => !v)} aria-expanded={showAnswer}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#17623F] bg-white px-5 font-semibold text-[#17623F] hover:bg-[#E6F2EB]">
              {showAnswer ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}{showAnswer ? 'Ocultar respuesta' : 'Ver la respuesta'}</button>
            <button type="button" onClick={() => onModule(challenge.moduleId)} className="inline-flex min-h-11 items-center px-1 font-semibold text-[#17623F] underline underline-offset-4">Ir a la atracción</button>
          </div>
          <p className="text-sm text-[#5B6670]">Un reto nuevo cada lunes, tomado de las atracciones del 1.er semestre.</p>
        </aside>
      </section>

      {/* Artículos + podcast */}
      <section className="grid gap-6 lg:grid-cols-[7fr_5fr]">
        <div>
          <h2 className={`${h2} mb-4`}>Artículos recientes</h2>
          <div className="space-y-3">
            {RECENT_ARTICLES.map(a => <a key={a.title} href={'/?articles=1&a=' + a.id} className={`${card} block px-5 py-4 hover:border-[#17623F]`}>
              <span className="block text-xs font-bold uppercase tracking-[.1em] text-[#B4530F]">{a.tag}</span>
              <span className="mt-1 block font-display text-xl font-bold text-[#1F2933]">{a.title}</span>
            </a>)}
          </div>
        </div>
        <div>
          <h2 className={`${h2} mb-4`}>Podcast</h2>
          <div className="space-y-2.5">
            {EPISODES.map((e, i) => <a key={e.title} href={'/?podcast=1&ep=' + (i + 1)} className={`${card} flex min-h-16 items-center gap-3.5 px-4 py-3 hover:border-[#5B3FA8]`}>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5B3FA8]" aria-hidden="true"><Play size={16} className="fill-white text-white" /></span>
              <span><span className="block font-bold text-[#1F2933]">{e.title}</span><span className="block text-sm text-[#5B6670]">{e.tag}</span></span>
            </a>)}
          </div>
        </div>
      </section>

      {/* Secciones configurables (orden y visibilidad desde «Diseño de la página») */}
      {sections.map(({ id }) => id === 'calendario'
        ? <div key={id} id="calendario" className="scroll-mt-20"><CalendarSection /></div>
        : id === 'biblioteca'
          ? <div key={id} id="biblioteca" className="scroll-mt-20 space-y-3"><ResourcesSection /><a href="/?biblioteca=1" className="inline-flex min-h-11 items-center font-bold text-[#17623F] underline-offset-2 hover:underline">Abrir la biblioteca completa</a></div>
          : <section key={id} aria-labelledby="semestres" className="space-y-4">
            <h2 id="semestres" className={h2}>La carrera, semestre a semestre</h2>
            <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
              {curriculum.map(sem => {
                const open = sem.number === 1 || (sem.modules?.length ?? 0) > 0;
                return <li key={sem.number}>
                  <button type="button" onClick={() => onSemester(sem.number)}
                    className={`flex min-h-24 w-full flex-col items-start gap-1 rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 ${open ? 'bg-[#17623F] text-white' : 'border border-dashed border-[#C9D2C8] bg-white text-[#5B6670]'}`}>
                    <span className={`text-2xl font-bold ${open ? 'text-white' : 'text-[#3E4C59]'}`}>{sem.number}.º</span>
                    <span className="text-xs font-semibold">{open ? (sem.number === 1 ? 'Parque Temático · Abierto' : 'Abierto') : 'Próximamente'}</span>
                  </button>
                </li>;
              })}
            </ol>
          </section>)}

      <blockquote className="rounded-2xl bg-[#FDF0D5] p-7 text-center">
        <p className="font-display text-2xl text-[#1F2933]">«La imaginación es más importante que el conocimiento»</p>
        <footer className="mt-2 text-[#5B6670]">— Albert Einstein</footer>
      </blockquote>
    </div>
  </div>;
}
