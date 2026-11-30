// Fechas del calendario: las fijas del grupo + las aprobadas en la base de datos.
import { useEffect, useState } from 'react';
import { api, type CalendarEvent } from './api';

/** Fechas del grupo confirmadas por el administrador (se muestran aunque todavía no estén en la base de datos). */
export const FIXED_EVENTS: CalendarEvent[] = [
  { id: 'leaf-launch-2026', date: '2026-10-16', title: 'Inauguración de la página LEAF', description: 'Inicio del espacio digital de la generación 2026–2030.', mediaUrls: [] },
  { id: 'leaf-foro-1-2026', date: '2026-11-29', title: 'Foro de discusión #1 — ¿Qué es lo que nos mueve?', description: '09:00 · Foro de la generación.', mediaUrls: [] },
  { id: 'leaf-entrega-sem1-2026', date: '2026-12-19', title: 'Entrega de proyectos del Primer Semestre', description: '10:00 · Entrega de los proyectos del Parque Temático.', mediaUrls: [] },
];

export type EventType = 'inauguracion' | 'foro' | 'proyecto' | 'actividad';
export const TYPE_LABEL: Record<EventType, string> = { inauguracion: 'Inauguración', foro: 'Foro', proyecto: 'Proyecto', actividad: 'Actividad' };
/** [color del texto, fondo suave] — los dos pasan contraste AA. */
export const TYPE_COLOR: Record<EventType, [string, string]> = {
  inauguracion: ['#17623F', '#E6F2EB'], foro: ['#1D4F91', '#DCE8F8'], proyecto: ['#B4530F', '#FCE3D3'], actividad: ['#5B3FA8', '#ECE4F8'],
};
export const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MONTHS_LONG = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export interface LeafEvent extends CalendarEvent {
  d: Date; type: EventType; time: string; place: string; text: string; short: string;
}

/** Separa hora y lugar de la descripción («09:00 · Lugar: Auditorio · texto»). */
export function enrich(e: CalendarEvent): LeafEvent {
  const desc = e.description || '';
  const time = desc.match(/^\s*(\d{1,2}:\d{2})/)?.[1] || '';
  const place = desc.match(/Lugar:\s*([^·\n]+)/i)?.[1].trim() || '';
  const text = desc.replace(/^\s*\d{1,2}:\d{2}\s*(·\s*)?/, '').replace(/Lugar:\s*[^·\n]+(·\s*)?/i, '').trim();
  const type: EventType = /inaugur/i.test(e.title) ? 'inauguracion' : /foro/i.test(e.title) ? 'foro' : /entrega|proyecto/i.test(e.title) ? 'proyecto' : 'actividad';
  const base = e.title.split(/\s+[—–-]\s+|:/)[0].trim();
  const name = type === 'inauguracion' ? 'Inauguración' : type === 'proyecto' && /entrega/i.test(base) ? 'Entrega' : base.replace(/^Foro de discusión/i, 'Foro');
  const short = (name.length > 22 ? name.slice(0, 21) + '…' : name) + (time ? ' · ' + time : '');
  return { ...e, d: new Date(e.date + 'T00:00:00'), type, time, place, text, short };
}

export function useEvents(): LeafEvent[] {
  const [events, setEvents] = useState<CalendarEvent[]>(FIXED_EVENTS);
  useEffect(() => {
    api<{ events: CalendarEvent[] }>('calendar')
      .then(r => setEvents([...r.events, ...FIXED_EVENTS.filter(f => !r.events.some(e => e.date === f.date && e.title === f.title))]))
      .catch(() => {});
  }, []);
  return events.map(enrich).sort((a, b) => a.date.localeCompare(b.date));
}

export const startOfToday = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
/** Días entre hoy y la fecha (0 = hoy, negativo = ya pasó). */
export const daysFromToday = (d: Date) => Math.round((d.getTime() - startOfToday().getTime()) / 86400000);
export const eventState = (e: LeafEvent) => { const n = daysFromToday(e.d); return n === 0 ? 'Hoy' : n < 0 ? 'Recuerdo' : 'Próximo'; };

/** Archivo .ics para «Agregar a mi calendario» (hora local; sin hora = todo el día). */
export function icsHref(e: LeafEvent) {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const ymd = e.date.replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const [h, m] = (e.time || '').split(':').map(Number);
  const start = e.time ? `DTSTART:${ymd}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00\r\nDURATION:PT2H` : `DTSTART;VALUE=DATE:${ymd}`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Campus LEAF//Calendario//ES', 'BEGIN:VEVENT',
    `UID:${e.id}@campusleaf.com.mx`, `DTSTAMP:${stamp}`, start, `SUMMARY:${esc(e.title)}`,
    ...(e.place ? [`LOCATION:${esc(e.place)}`] : []), ...(e.text ? [`DESCRIPTION:${esc(e.text)}`] : []), 'END:VEVENT', 'END:VCALENDAR'];
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
}

export const fmtDay = (e: LeafEvent) => `${e.d.getDate()} ${MONTHS[e.d.getMonth()]}`;
