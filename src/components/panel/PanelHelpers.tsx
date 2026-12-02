// Ayudas del Inicio del panel: próxima fecha (ley de Parkinson), primeros pasos
// (paradoja del usuario activo) y «Lo más usado» (principio de Pareto).
import React, { useEffect, useState } from 'react';
import { CalendarClock, X, Lightbulb, BarChart3 } from 'lucide-react';
import { api, isApprover, type User } from '../../lib/api';
import { useEvents, daysFromToday, TYPE_LABEL, fmtDay } from '../../lib/events';

export function NextDeadline() {
  const events = useEvents();
  const next = events.find(e => daysFromToday(e.d) >= 0);
  if (!next) return null;
  const n = daysFromToday(next.d);
  return <section aria-label="Próxima fecha" className="flex flex-wrap items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4">
    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4EA] text-[#B4530F]" aria-hidden="true"><CalendarClock size={24} /></span>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-bold uppercase tracking-wider text-[#B4530F]">Próxima fecha · {TYPE_LABEL[next.type]}</p>
      <p className="font-semibold text-[#1F2933]">{next.title}</p>
      <p className="text-sm text-[#3E4C59]">{fmtDay(next)} {next.d.getFullYear()}{next.time ? ' · ' + next.time : ''} · <strong>{n === 0 ? 'es hoy' : n === 1 ? 'falta 1 día' : `faltan ${n} días`}</strong></p>
    </div>
    <a href="/?calendario=1" className="inline-flex min-h-11 items-center text-sm font-bold text-[#17623F] underline underline-offset-4">Ver calendario</a>
  </section>;
}

type Go = (t: any) => void;
const STEPS_KEY = 'leaf-panel-primeros-pasos-v1';

export function FirstSteps({ user, go }: { user: User; go: Go }) {
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(STEPS_KEY) === '1'; } catch { return false; } });
  if (hidden) return null;
  const close = () => { setHidden(true); try { localStorage.setItem(STEPS_KEY, '1'); } catch { /* nada */ } };
  const steps: [string, string, string][] = [
    ['Cambia tu contraseña', 'La inicial es fácil de adivinar.', 'cuenta'],
    ['Sube tus archivos', 'PDF, fotos o lo que tengas: el administrador los acomoda.', 'repositorio'],
    ...(user.role === 'maestro' ? [] : [['Publica algo', 'Elige qué quieres publicar; cada formulario te dice cuánto tarda.', 'publicar'] as [string, string, string]]),
  ];
  if (isApprover(user.role)) steps.push(['Revisa lo pendiente', 'En Aprobaciones están los envíos por revisar.', 'moderar']);
  return <section aria-labelledby="primeros-pasos" className="relative rounded-2xl border border-stone-200 bg-white p-5">
    <button type="button" onClick={close} className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#5B6670] hover:bg-white" aria-label="Ocultar primeros pasos"><X size={18} /></button>
    <h2 id="primeros-pasos" className="flex items-center gap-2 font-display text-xl font-bold"><Lightbulb size={20} className="text-[#B4530F]" aria-hidden="true" /> Primeros pasos</h2>
    <p className="mt-1 text-sm text-[#3E4C59]">No necesitas leer un manual: empieza por aquí.</p>
    <ol className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(([t, d, tab], i) => <li key={t}>
        <button type="button" onClick={() => go(tab)} className="flex h-full w-full flex-col items-start gap-1 rounded-xl bg-white/60 p-3 text-left hover:bg-white">
          <span className="text-xs font-bold text-[#B4530F]">Paso {i + 1}</span>
          <span className="font-semibold text-[#1F2933]">{t}</span>
          <span className="text-sm text-[#3E4C59]">{d}</span>
        </button>
      </li>)}
    </ol>
  </section>;
}

const ACTION_LABEL: Record<string, string> = {
  aporte: 'Envíos (artículos, podcast, documentos…)', envio_articulo: 'Artículos enviados', revision_rubrica: 'Revisiones con la rúbrica', uso_ia: 'Asistente de IA',
  repositorio_subida: 'Subidas al repositorio', repositorio_descarga_zip: 'Descargas del repositorio', reto_parque: 'Retos del Parque', aprobacion_aporte: 'Aprobaciones',
  rechazo_aporte: 'Envíos regresados', edicion_pagina: 'Ediciones de la página', edicion: 'Ediciones', envio_calendario: 'Fechas del calendario', cambio_contrasena: 'Cambios de contraseña',
  seleccion_equipo: 'Cambios de equipo', perfil_capitan: 'Perfil de capitán', repositorio_estado: 'Archivos acomodados', repositorio_ficha: 'Fichas de la Biblioteca',
};

/** Pareto: qué partes concentran el uso real (a partir del registro de actividad, sin rastrear visitas). */
export function MostUsed() {
  const [items, setItems] = useState<{ action: string; n: number; people: number }[] | null>(null);
  useEffect(() => { api<{ items: { action: string; n: number; people: number }[] }>('uso?days=30').then(r => setItems(r.items)).catch(() => setItems([])); }, []);
  if (!items) return null;
  const total = items.reduce((a, b) => a + b.n, 0);
  let acc = 0; let cut = 0;
  for (const it of items) { acc += it.n; cut++; if (acc >= total * 0.8) break; }
  const max = items[0]?.n || 1;
  return <section aria-labelledby="mas-usado" className="rounded-2xl border border-stone-200 bg-white p-5">
    <h2 id="mas-usado" className="flex items-center gap-2 font-display text-xl font-bold"><BarChart3 size={20} className="text-[#17623F]" aria-hidden="true" /> Lo más usado · últimos 30 días</h2>
    {total === 0 ? <p className="mt-2 text-sm text-[#3E4C59]">Todavía no hay suficiente actividad para comparar.</p> : <>
      <p className="mt-1 text-sm text-[#3E4C59]">Estas <strong>{cut}</strong> de {items.length} acciones concentran el 80 % del uso: son las que conviene tener más a la mano y cuidar primero.</p>
      <ul className="mt-3 space-y-2">
        {items.slice(0, 8).map((it, i) => <li key={it.action} className="grid grid-cols-[minmax(0,12rem)_1fr_auto] items-center gap-3 text-sm">
          <span className={`truncate ${i < cut ? 'font-semibold text-[#1F2933]' : 'text-[#5B6670]'}`}>{ACTION_LABEL[it.action] || it.action.replace(/_/g, ' ')}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-[#E3E8E2]" aria-hidden="true"><span className="block h-full rounded-full" style={{ width: `${(it.n / max) * 100}%`, background: i < cut ? '#E8731C' : '#9AA5A0' }} /></span>
          <span className="tabular-nums text-[#3E4C59]">{it.n} · {it.people} {it.people === 1 ? 'persona' : 'personas'}</span>
        </li>)}
      </ul>
    </>}
  </section>;
}
