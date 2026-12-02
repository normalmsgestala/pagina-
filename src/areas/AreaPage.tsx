// Página de un área del campus (un semestre). Siempre en el mismo orden:
// 1) inicio del área (encabezado), 2) presentación, 3) recorrido (atracciones o proyectos).
import React, { useEffect, useState } from 'react';
import { Play, Lock } from 'lucide-react';
import type { Semester } from '../types/curriculum';
import { CAMPUS_AREAS, areaOf } from './areas';
import { AREA_PARTS, type AreaContentProps } from './index';

interface Props extends AreaContentProps {
  onSemester: (n: number) => void;
  onHome: () => void;
}

export function AreaPage({ semester, user, onPlay, onSemester, onHome }: Props) {
  const area = areaOf(semester.number);
  const parts = AREA_PARTS[semester.number] || {};
  const hasItems = semester.modules.length > 0;
  const Intro = parts.Intro;
  const Content = parts.Content;
  // La presentación se ve completa la primera vez; después queda plegada (se abre con un botón)
  const seenKey = `leaf-area-presentacion-${semester.number}`;
  const [introOpen, setIntroOpen] = useState(() => { try { return !localStorage.getItem(seenKey); } catch { return true; } });
  useEffect(() => { try { localStorage.setItem(seenKey, '1'); } catch { /* nada */ } }, [seenKey]);
  const go = (id: string) => { if (id === 'area-presentacion') setIntroOpen(true); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); };

  return <div className="space-y-12">
    {/* 1. Inicio del área */}
    <section aria-labelledby="area-titulo" className="space-y-6">
      <nav aria-label="Ruta" className="text-sm text-[#5B6670]">
        <button type="button" onClick={onHome} className="text-[#17623F] underline-offset-2 hover:underline">Inicio</button> <span aria-hidden="true">›</span> Áreas del campus <span aria-hidden="true">›</span> {area.name}
      </nav>
      <div className="leaf-glass leaf-glow relative overflow-hidden rounded-[30px_14px_30px_14px] p-6 sm:p-9" style={{ '--glow': area.color } as React.CSSProperties}>
        <div className="flex flex-wrap items-start gap-6">
          <span aria-hidden="true" className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-[28px_12px_28px_12px] text-white shadow-[0_16px_30px_-14px_rgba(31,41,51,.6)]" style={{ background: `linear-gradient(140deg, ${area.color}, #1f2933)` }}>
            <span className="font-display text-4xl font-bold leading-none">{area.semester}.º</span>
            <span className="text-[11px] font-bold uppercase tracking-wider">semestre</span>
          </span>
          <div className="min-w-0 flex-1 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[.12em]" style={{ color: area.color }}>Área del campus · {semester.name}{area.period ? ` · ${area.period}` : ''}</p>
            <h1 id="area-titulo" className="font-display text-4xl font-bold leading-tight text-[#17623F] sm:text-5xl">{area.fullName}</h1>
            <p className="max-w-3xl text-lg leading-relaxed text-[#3E4C59]">{area.tagline}</p>
            {semester.articulatedSubjects && semester.articulatedSubjects.length > 0 && <p className="text-sm text-[#5B6670]"><strong className="text-[#1F2933]">Asignaturas que se juntan:</strong> {semester.articulatedSubjects.join(' · ')}</p>}
            {area.status === 'abierta' && <div className="flex flex-wrap gap-3 pt-2">
              {Intro && <button type="button" onClick={() => go('area-presentacion')} className="inline-flex min-h-12 items-center rounded-full border-2 border-[#17623F] bg-white/70 px-5 font-semibold text-[#17623F] hover:bg-white">Ver la presentación</button>}
              {hasItems && <button type="button" onClick={() => go('area-recorrido')} className="leaf-cta inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold"><Play size={16} className="fill-current" aria-hidden="true" /> Ir a las {area.itemsLabel} ({semester.modules.length})</button>}
            </div>}
          </div>
        </div>
      </div>
      {/* Las áreas de la carrera: un semestre, un área */}
      <nav aria-label="Áreas del campus" className="flex flex-wrap gap-2">
        {CAMPUS_AREAS.map(a => {
          const on = a.semester === semester.number;
          return <button key={a.semester} type="button" onClick={() => onSemester(a.semester)} aria-current={on ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${on ? 'bg-[#17623F] text-white' : a.status === 'abierta' ? 'border border-[#C9D2C8] bg-white text-[#1F2933]' : 'border border-dashed border-[#C9D2C8] text-[#5B6670]'}`}>
            {a.status !== 'abierta' && <Lock size={13} aria-hidden="true" />}{a.status === 'abierta' ? `${a.semester}.º · ${a.name}` : `${a.semester}.º`}
          </button>;
        })}
      </nav>
    </section>

    {area.status === 'por-definir' && !hasItems && <ProximaArea />}

    {/* 2. Presentación del área */}
    {Intro && <section id="area-presentacion" aria-labelledby="area-presentacion-h" className="scroll-mt-24 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="area-presentacion-h" className="font-display text-2xl font-bold">Presentación</h2>
        <button type="button" aria-expanded={introOpen} aria-controls="area-presentacion-cuerpo" onClick={() => setIntroOpen(o => !o)}
          className="inline-flex min-h-11 items-center rounded-full border border-[#C9D2C8] bg-white px-4 text-sm font-semibold text-[#17623F]">{introOpen ? 'Ocultar presentación' : 'Ver presentación'}</button>
      </div>
      <div id="area-presentacion-cuerpo" hidden={!introOpen}><Intro /></div>
    </section>}
    {!Intro && area.status === 'abierta' && (semester.projectIntegratorTitle || semester.projectIntegratorPurpose) && <section id="area-presentacion" className="leaf-glass scroll-mt-24 space-y-2 rounded-[14px_30px_14px_30px] p-6">
      <h2 className="font-display text-2xl font-bold">{semester.projectIntegratorTitle || 'Presentación'}</h2>
      {semester.projectIntegratorPurpose && <p className="leading-relaxed text-[#3E4C59]">{semester.projectIntegratorPurpose}</p>}
    </section>}

    {/* 3. Recorrido del área */}
    {hasItems && <section id="area-recorrido" aria-label={`Las ${area.itemsLabel}`} className="scroll-mt-24">
      {Content ? <Content semester={semester} user={user} onPlay={onPlay} /> : <ListaGenerica semester={semester} onPlay={onPlay} label={area.itemsLabel} />}
    </section>}
  </div>;
}

/** Recorrido genérico para un área nueva: un acceso por cada proyecto del semestre. */
function ListaGenerica({ semester, onPlay, label }: { semester: Semester; onPlay: AreaContentProps['onPlay']; label: string }) {
  return <div className="space-y-4">
    <h2 className="font-display text-3xl font-bold">Las {label}</h2>
    <div className="leaf-asym">
      {semester.modules.map(m => <button key={m.id} type="button" onClick={() => onPlay(m)} className="leaf-glass flex flex-col gap-1.5 rounded-[28px] p-5 text-left">
        <span className="text-xs font-bold uppercase tracking-wide text-[#B4530F]">{m.teamName} · {m.category}</span>
        <span className="font-display text-xl font-bold text-[#1F2933]">{m.shortName || m.title}</span>
        <span className="font-semibold text-[#17623F] underline decoration-[#E8731C]/60 decoration-2 underline-offset-4">Abrir</span>
      </button>)}
    </div>
  </div>;
}

function ProximaArea() {
  return <section className="leaf-glass space-y-3 rounded-[14px_30px_14px_30px] p-6 sm:p-8" aria-labelledby="proxima">
    <h2 id="proxima" className="font-display text-2xl font-bold">Esta área se abre cuando el grupo la defina</h2>
    <p className="max-w-3xl leading-relaxed text-[#3E4C59]">Cada semestre de la generación es un área distinta del campus. El 1.er semestre fue «El Parque»; esta página ya tiene su lugar y se llenará con la misma estructura:</p>
    <ol className="grid max-w-3xl gap-2 sm:grid-cols-3">
      {[['Inicio del área', 'nombre, una línea de qué trata y las asignaturas que junta'], ['Presentación', 'imagen, elenco o video que presenta el proyecto'], ['Recorrido', 'los proyectos de los equipos, cada uno con su ficha']].map(([t, d], i) =>
        <li key={t} className="rounded-2xl bg-white/50 p-4"><span className="block font-bold text-[#17623F]">{i + 1}. {t}</span><span className="text-sm text-[#3E4C59]">{d}</span></li>)}
    </ol>
  </section>;
}
