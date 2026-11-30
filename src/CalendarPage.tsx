import React, { useMemo, useState } from 'react';
import { CalendarPlus, Images, X, ExternalLink } from 'lucide-react';
import { SiteHeader, SiteFooter, Breadcrumb, Chips } from './components/SiteHeader';
import { useEvents, eventState, daysFromToday, icsHref, TYPE_COLOR, TYPE_LABEL, MONTHS, MONTHS_LONG, fmtDay, type LeafEvent, type EventType } from './lib/events';
import { youtubeId, useSession } from './lib/api';

type TypeFilter = 'todos' | EventType | 'recuerdo';
type Range = 'todo' | 'hoy' | 'semana' | 'mes';
const YEARS = [2026, 2027, 2028, 2029, 2030];
const card = 'rounded-2xl border border-[#DDE3DC] bg-white shadow-[0_1px_2px_rgba(31,41,51,.06),0_6px_18px_rgba(31,41,51,.06)]';
const STATE_STYLE: Record<string, string> = { Hoy: 'bg-[#B4530F] text-white', Recuerdo: 'bg-[#E9ECEA] text-[#3E4C59]', 'Próximo': 'bg-[#DCE8F8] text-[#1D4F91]' };

export default function CalendarPage() {
  const events = useEvents();
  const { user } = useSession();
  const isAdmin = user?.role === 'admin';
  const [type, setType] = useState<TypeFilter>('todos');
  const [range, setRange] = useState<Range>('todo');
  const now = new Date();
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [album, setAlbum] = useState<LeafEvent | null>(null);

  // Destacadas: lo que viene primero; si no alcanza, los recuerdos más recientes.
  const featured = useMemo(() => {
    const next = events.filter(e => daysFromToday(e.d) >= 0);
    const past = events.filter(e => daysFromToday(e.d) < 0).reverse();
    return [...next, ...past].slice(0, 3).sort((a, b) => a.date.localeCompare(b.date));
  }, [events]);

  const inRange = (e: LeafEvent) => {
    const n = daysFromToday(e.d);
    if (range === 'hoy') return n === 0;
    if (range === 'semana') return n >= 0 && n < 7;
    if (range === 'mes') return e.d.getMonth() === now.getMonth() && e.d.getFullYear() === now.getFullYear();
    return true;
  };
  const list = events.filter(e => (type === 'todos' || (type === 'recuerdo' ? daysFromToday(e.d) < 0 : e.type === type)) && inRange(e));
  const usedTypes = (['inauguracion', 'foro', 'proyecto', 'actividad'] as EventType[]).filter(t => t !== 'actividad' || events.some(e => e.type === t));

  // Cuadrícula del mes (lunes primero)
  const first = new Date(month.y, month.m, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(month.y, month.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const move = (k: number) => setMonth(({ y, m }) => { const d = new Date(y, m + k, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const isToday = (d: number) => d === now.getDate() && month.m === now.getMonth() && month.y === now.getFullYear();
  const onDay = (d: number) => events.filter(e => e.d.getFullYear() === month.y && e.d.getMonth() === month.m && e.d.getDate() === d);

  return <div className="flex min-h-screen flex-col bg-[#F3F5F2] text-[#1F2933]">
    <SiteHeader active="calendario" />
    <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-3xl flex-col gap-2.5">
          <Breadcrumb here="Calendario" />
          <h1 className="font-display text-4xl font-bold leading-tight text-[#17623F] sm:text-[44px]">Calendario de actividades</h1>
          <p className="text-[17px] leading-relaxed text-[#3E4C59]">Fechas, recuerdos, fotografías y videos de LEAF 2026–2030. Nada se borra: lo que ya pasó se vuelve álbum.</p>
        </div>
        {isAdmin && <a href="/panel" className="inline-flex min-h-12 items-center gap-2 rounded-full leaf-cta px-6 font-bold"><CalendarPlus size={18} aria-hidden="true" /> Programar una fecha</a>}
      </section>

      <section aria-label="Fechas destacadas" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {featured.map(e => {
          const [fg, bg] = TYPE_COLOR[e.type]; const st = eventState(e);
          return <article key={e.id} className={`${card} flex flex-col gap-3 p-5`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col items-center rounded-xl px-3.5 py-2" style={{ background: bg, color: fg }}>
                <span className="font-display text-3xl font-bold leading-none">{e.d.getDate()}</span>
                <span className="text-xs font-bold uppercase">{MONTHS[e.d.getMonth()]} {e.d.getFullYear()}</span>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATE_STYLE[st]}`}>{st}</span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: fg }}>{TYPE_LABEL[e.type]} · {e.time || 'Todo el día'}</span>
            <h2 className="font-display text-xl font-bold leading-snug">{e.title}</h2>
            {e.place && <p className="text-sm text-[#3E4C59]">Lugar: <span className="font-semibold">{e.place}</span></p>}
            {e.text && <p className="text-sm leading-relaxed text-[#3E4C59]">{e.text}</p>}
            <div className="mt-auto pt-1">
              {st === 'Recuerdo'
                ? <button type="button" onClick={() => setAlbum(e)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C9D2C8] px-4 text-sm font-bold text-[#17623F] hover:border-[#17623F]"><Images size={16} aria-hidden="true" /> Ver álbum</button>
                : <a href={icsHref(e)} download={`leaf-${e.date}.ics`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C9D2C8] px-4 text-sm font-bold text-[#17623F] hover:border-[#17623F]"><CalendarPlus size={16} aria-hidden="true" /> Agregar a mi calendario</a>}
            </div>
          </article>;
        })}
      </section>

      <section className="flex flex-col gap-3" aria-label="Filtros">
        <Chips label="Filtrar por tipo" value={type} onChange={setType}
          items={[{ id: 'todos', label: 'Todos' }, ...usedTypes.map(t => ({ id: t, label: TYPE_LABEL[t] })), { id: 'recuerdo', label: 'Recuerdo' }]} />
        <Chips label="Filtrar por fecha" value={range} onChange={setRange}
          items={[{ id: 'todo', label: 'Todo' }, { id: 'hoy', label: 'Hoy' }, { id: 'semana', label: 'Esta semana' }, { id: 'mes', label: 'Este mes' }]} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr]">
        <div className={`${card} p-4 sm:p-5`}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <button type="button" onClick={() => move(-1)} aria-label="Mes anterior" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9D2C8] text-xl hover:border-[#17623F]">‹</button>
            <h2 className="font-display text-xl font-bold" aria-live="polite">{MONTHS_LONG[month.m]} {month.y}</h2>
            <button type="button" onClick={() => move(1)} aria-label="Mes siguiente" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9D2C8] text-xl hover:border-[#17623F]">›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-[#5B6670]" aria-hidden="true">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="py-1">{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const evs = onDay(d); const today = isToday(d);
              return <div key={i} className={`flex min-h-14 flex-col gap-0.5 rounded-lg border p-1 sm:min-h-20 sm:p-1.5 ${today ? 'border-[#E8731C] bg-[#FFF4EA]' : 'border-[#E3E8E2] bg-[#F7F9F6]'}`}
                aria-label={`${d} de ${MONTHS_LONG[month.m]}${evs.length ? ': ' + evs.map(e => e.title).join(', ') : ''}${today ? ' (hoy)' : ''}`}>
                <span className={`text-xs sm:text-sm ${today ? 'font-bold text-[#B4530F]' : 'font-medium'}`}>{d}</span>
                {evs.map(e => <span key={e.id} className="hidden truncate rounded px-1 py-0.5 text-[11px] font-semibold text-white sm:block" style={{ background: TYPE_COLOR[e.type][0] }}>{e.short}</span>)}
                {evs.length > 0 && <span className="mx-auto h-2 w-2 rounded-full sm:hidden" style={{ background: TYPE_COLOR[evs[0].type][0] }} />}
              </div>;
            })}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Lista de fechas</h2>
          {list.length === 0 && <p className={`${card} p-4 text-[#3E4C59]`}>No hay fechas con ese filtro.</p>}
          {list.map(e => {
            const [fg, bg] = TYPE_COLOR[e.type]; const st = eventState(e);
            return <article key={e.id} className={`${card} flex items-start gap-3.5 p-4`}>
              <span className="flex w-14 shrink-0 flex-col items-center rounded-xl py-2" style={{ background: bg, color: fg }}>
                <span className="text-xs font-bold uppercase">{MONTHS[e.d.getMonth()]}</span>
                <span className="font-display text-2xl font-bold leading-none">{e.d.getDate()}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATE_STYLE[st]}`}>{st}</span>
                <span className="mt-1 block font-semibold leading-snug">{e.title}</span>
                <span className="block text-sm text-[#5B6670]">{TYPE_LABEL[e.type]} · {e.time || 'Todo el día'}{e.place ? ' · ' + e.place : ''}</span>
                {st === 'Recuerdo' && <button type="button" onClick={() => setAlbum(e)} className="mt-1 inline-flex min-h-9 items-center text-sm font-bold text-[#17623F] underline-offset-2 hover:underline">Ver álbum ({e.mediaUrls.length})</button>}
              </span>
            </article>;
          })}
        </div>
      </section>

      <section aria-labelledby="linea" className="space-y-3">
        <h2 id="linea" className="font-display text-[28px] font-bold">Línea de tiempo 2026–2030</h2>
        <p className="text-[#3E4C59]">Cada evento que pasa se guarda aquí con su álbum de fotos y videos.</p>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {YEARS.map(y => {
            const evs = events.filter(e => e.d.getFullYear() === y);
            return <li key={y} className={evs.length ? `${card} flex flex-col gap-1.5 p-4` : 'flex flex-col gap-1.5 rounded-2xl border border-dashed border-[#C9D2C8] p-4'}>
              <span className="font-display text-2xl font-bold text-[#17623F]">{y}</span>
              {evs.length ? evs.map(e => <span key={e.id} className="text-sm leading-snug">
                <span className="font-semibold">{fmtDay(e)}</span> · {e.title}
                {daysFromToday(e.d) < 0 && <button type="button" onClick={() => setAlbum(e)} className="ml-1 text-[#17623F] underline-offset-2 hover:underline">álbum</button>}
              </span>) : <span className="text-sm text-[#5B6670]">Por escribirse</span>}
            </li>;
          })}
        </ol>
      </section>
    </main>
    <SiteFooter />
    {album && <Album e={album} onClose={() => setAlbum(null)} />}
  </div>;
}

const IMG = /\.(jpe?g|png|gif|webp)(\?|$)/i;

function Album({ e, onClose }: { e: LeafEvent; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#1F2933]/70 p-3 sm:p-8" role="dialog" aria-modal="true" aria-label={`Álbum: ${e.title}`} onClick={onClose}
    onKeyDown={(k) => { if (k.key === 'Escape') onClose(); }}>
    <div className="my-4 w-full max-w-3xl rounded-2xl bg-white p-5 sm:p-7" onClick={(k) => k.stopPropagation()}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#5B6670]">Álbum · {fmtDay(e)} {e.d.getFullYear()}</p>
          <h2 className="font-display text-2xl font-bold">{e.title}</h2>
        </div>
        <button type="button" autoFocus onClick={onClose} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#C9D2C8] px-3 text-sm font-semibold"><X size={16} aria-hidden="true" /> Cerrar</button>
      </div>
      {e.mediaUrls.length === 0
        ? <p className="mt-5 rounded-xl border border-dashed border-[#C9D2C8] p-6 text-center text-[#3E4C59]">Este álbum todavía no tiene fotos ni videos. El administrador los agrega desde el panel.</p>
        : <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {e.mediaUrls.map((u, i) => {
            const yt = youtubeId(u);
            return <li key={u + i} className="overflow-hidden rounded-xl border border-[#DDE3DC]">
              {yt ? <iframe className="block aspect-video w-full" src={`https://www.youtube.com/embed/${yt}`} title={`Video ${i + 1} de ${e.title}`} loading="lazy" allowFullScreen />
                : IMG.test(u) ? <img src={u} alt={`Foto ${i + 1} de ${e.title}`} loading="lazy" className="aspect-video w-full object-cover" />
                : null}
              <a href={u} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold text-[#17623F]">Abrir {yt ? 'video' : IMG.test(u) ? 'foto' : `enlace ${i + 1}`} <ExternalLink size={14} aria-hidden="true" /></a>
            </li>;
          })}
        </ul>}
    </div>
  </div>;
}
