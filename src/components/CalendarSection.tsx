import React from 'react';
import { CalendarDays } from 'lucide-react';
import { useEvents, eventState, TYPE_COLOR, TYPE_LABEL, MONTHS } from '../lib/events';

/** Resumen del calendario en Inicio: las próximas fechas (o las más recientes) y el enlace al calendario completo. */
export function CalendarSection() {
  const events = useEvents();
  const upcoming = events.filter(e => eventState(e) !== 'Recuerdo');
  const shown = (upcoming.length ? upcoming : events.slice().reverse()).slice(0, 3);

  return <section className="space-y-4 border-t border-[#DDE3DC] pt-8" aria-labelledby="calendario-titulo">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1D4F91]"><CalendarDays size={15} aria-hidden="true" /> Agenda de la generación</p>
        <h2 id="calendario-titulo" className="mt-2 font-display text-2xl font-bold">{upcoming.length ? 'Próximas fechas' : 'Fechas recientes'}</h2>
      </div>
      <a href="/?calendario=1" className="inline-flex min-h-11 items-center font-bold text-[#17623F] underline-offset-2 hover:underline">Ver calendario completo →</a>
    </div>
    <ul className="grid gap-3 sm:grid-cols-3">
      {shown.map(e => {
        const [fg, bg] = TYPE_COLOR[e.type];
        return <li key={e.id} className="flex gap-3.5 rounded-2xl border border-[#DDE3DC] bg-white p-4">
          <span className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2" style={{ background: bg, color: fg }}>
            <span className="text-xs font-bold uppercase">{MONTHS[e.d.getMonth()]}</span>
            <span className="font-display text-2xl font-bold leading-none">{e.d.getDate()}</span>
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-bold uppercase tracking-wide" style={{ color: fg }}>{eventState(e)} · {TYPE_LABEL[e.type]}{e.time ? ' · ' + e.time : ''}</span>
            <span className="mt-0.5 block font-semibold leading-snug text-[#1F2933]">{e.title}</span>
            {e.place && <span className="mt-0.5 block text-sm text-[#5B6670]">{e.place}</span>}
          </span>
        </li>;
      })}
    </ul>
  </section>;
}
