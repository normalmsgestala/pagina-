// Vista del rediseño: tarjetas del catálogo, «Continúa donde ibas» y el camino de 5 fases.
import React, { useState } from 'react';
import type { Modulo, Sesion } from './types';
import { estadoFases, siguientePaso, sesionesTerminadas, totalSesiones, puedeCertificado, type ProgresoModulo } from './progreso';

/** Color, área y nombre corto de cada módulo (solo para la presentación). */
const VISTA: Record<string, { corto: string; area: string; color: string }> = {
  'explorando-el-universo': { corto: 'Explorando el Universo', area: 'Óptica y astronomía', color: '#1D4F91' },
  'fisica-en-movimiento': { corto: 'Física en movimiento', area: 'Movimiento', color: '#B4530F' },
  'aguamed-nl-caudal': { corto: 'AguaMed NL', area: 'Medición', color: '#0E6B5C' },
  'electromagnetismo-ahorro-hogar': { corto: 'Electromagnetismo en acción', area: 'Electricidad y magnetismo', color: '#5B3FA8' },
  'espacios-frescos': { corto: 'Espacios frescos', area: 'Calor y materia', color: '#8A5A00' },
};
export const vista = (m: Modulo) => VISTA[m.id] ?? { corto: m.titulo, area: m.materia, color: '#17623F' };

const minutos = (m: Modulo) => Number(m.duracion.match(/de (\d+) min/)?.[1] || 0);
const inicioCorto = (m: Modulo) => {
  const d = new Date(m.inicio + 'T12:00:00');
  return isNaN(d.getTime()) ? m.inicio : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
};
export const grado = (m: Modulo) => /segundo|2/i.test(m.grado) ? '2.º de secundaria' : m.grado;

export function textoAvance(m: Modulo, p?: ProgresoModulo) {
  if (!p) return 'Sin empezar';
  if (p.certificado || puedeCertificado(m, p).ok) return 'Completado · constancia lista';
  const n = sesionesTerminadas(m, p), t = totalSesiones(m);
  return n ? `${n} de ${t} sesiones` : 'Sin empezar';
}

export function TarjetaModulo({ m, p, activo, onClick }: { m: Modulo; p?: ProgresoModulo; activo?: boolean; onClick: () => void }) {
  const v = vista(m); const t = totalSesiones(m); const n = p ? sesionesTerminadas(m, p) : 0;
  return <button type="button" onClick={onClick} aria-pressed={activo}
    className={`flex flex-col overflow-hidden rounded-2xl bg-white text-left shadow-[0_1px_2px_rgba(31,41,51,.06),0_6px_18px_rgba(31,41,51,.06)] transition hover:-translate-y-0.5 ${activo ? 'border-2 border-[#E8731C]' : 'border border-[#DDE3DC]'}`}>
    <span className="block h-2" style={{ background: v.color }} />
    <span className="flex flex-1 flex-col gap-2 p-4">
      <span className="text-xs font-bold uppercase tracking-[.08em]" style={{ color: v.color }}>{v.area}</span>
      <span className="font-display text-[19px] font-bold leading-tight text-[#1F2933]">{v.corto}</span>
      <span className="text-[13px] leading-snug text-[#5B6670]">{t} sesiones{minutos(m) ? ` · ${minutos(m)} min` : ''} · inicia {inicioCorto(m)}</span>
      <span className="mt-auto flex flex-col gap-1.5 pt-1">
        <span className="block h-2 overflow-hidden rounded-full bg-[#E3E8E2]"><span className="block h-full bg-[#E8731C]" style={{ width: `${t ? Math.round((n / t) * 100) : 0}%` }} /></span>
        <span className="text-[13px] font-semibold text-[#3E4C59]">{textoAvance(m, p)}</span>
      </span>
    </span>
  </button>;
}

export function ContinuaDonde({ m, p, ir }: { m: Modulo; p: ProgresoModulo; ir: (r: string) => void }) {
  const paso = siguientePaso(m, p);
  const fase = paso.fase ? m.fases[paso.fase - 1] : undefined;
  return <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#17623F] p-5 text-white sm:px-6">
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-bold uppercase tracking-[.1em] text-[#FDDDC3]">Continúa donde ibas</span>
      <span className="font-display text-2xl font-bold">{vista(m).corto} · {paso.tipo === 'sesion' ? `Sesión ${paso.numero}` : paso.tipo === 'repaso' ? `Repaso de la fase ${paso.numero}` : 'Constancia'}</span>
      <span className="text-[15px] text-[#E6F2EB]">{paso.tipo === 'sesion' ? paso.titulo : paso.tipo === 'repaso' ? `Fase ${fase?.numero} · ${fase?.nombre}: contesta el repaso para abrir la siguiente fase` : 'Revisa lo que te falta para recibirla'}</span>
    </div>
    <div className="flex items-center gap-4">
      <span className="text-[15px] font-semibold">{sesionesTerminadas(m, p)} de {totalSesiones(m)} sesiones</span>
      <button type="button" onClick={() => ir(paso.ruta)} className="inline-flex min-h-12 items-center rounded-full leaf-cta px-6 font-bold">Continuar</button>
    </div>
  </div>;
}

type Estado = 'hecha' | 'ahora' | 'pendiente' | 'cerrada';

/** Encabezado del módulo + camino de fases + vista previa de la sesión elegida. */
export function ResumenModulo({ m, p, ir, titulo = 'h2' }: { m: Modulo; p: ProgresoModulo; ir: (r: string) => void; titulo?: 'h1' | 'h2' }) {
  const v = vista(m);
  const fases = estadoFases(m, p);
  const paso = siguientePaso(m, p);
  const todas = m.fases.flatMap((f) => f.sesiones);
  const [elegida, setElegida] = useState<number | null>(null);
  const objetivo = elegida ?? (paso.tipo === 'sesion' ? paso.numero : todas[todas.length - 1].numero);
  const n = sesionesTerminadas(m, p), t = totalSesiones(m);
  const cert = p.certificado || puedeCertificado(m, p).ok;
  const H = titulo;
  const estado = (s: Sesion, abierta: boolean): Estado => p.sesiones[s.numero]?.terminada ? 'hecha' : !abierta ? 'cerrada' : paso.tipo === 'sesion' && paso.numero === s.numero ? 'ahora' : 'pendiente';
  const faseDe = (num: number) => m.fases.find((f) => f.sesiones.some((s) => s.numero === num))!;
  const sel = todas.find((s) => s.numero === objetivo)!;
  const selFase = faseDe(sel.numero);
  const selEstado = estado(sel, fases[selFase.numero - 1].abierta);

  return <div className="flex flex-col gap-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex max-w-3xl flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-[.1em]" style={{ color: v.color }}>{grado(m)} · {m.duracion.split('·')[0].trim()}</span>
        <H className="font-display text-[28px] font-bold leading-tight text-[#17623F] sm:text-[32px]">{m.titulo}</H>
        <p className="text-base leading-relaxed text-[#3E4C59]">{m.subtitulo}</p>
      </div>
      <button type="button" onClick={() => ir(paso.ruta)} className="inline-flex min-h-12 items-center rounded-full bg-[#17623F] px-6 font-bold text-white hover:bg-[#0F4A2E]">
        {cert ? 'Ver constancia' : n ? 'Continuar módulo' : 'Empezar módulo'}
      </button>
    </div>

    <h3 className="text-base font-semibold text-[#3E4C59]">Tu camino · {n ? `${n} de ${t} sesiones` : 'sin empezar'}</h3>
    <ol className="grid grid-cols-1 gap-3.5 lg:grid-cols-5">
      {m.fases.map((f, i) => {
        const e = fases[i];
        const activa = e.abierta && !e.aprobada;
        return <li key={f.numero} className={`flex flex-col gap-2.5 rounded-2xl border-2 p-3.5 ${e.aprobada ? 'border-[#A8D5B8] bg-[#E6F2EB]' : activa ? 'border-[#E8731C] bg-white' : 'border-[#DDE3DC] bg-white'}`}>
          <span className="flex items-center gap-2.5">
            <span className={`inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full font-bold text-white ${e.aprobada ? 'bg-[#17623F]' : activa ? 'bg-[#B4530F]' : 'bg-[#6B7682]'}`} aria-hidden="true">{e.aprobada ? '✓' : e.abierta ? f.numero : '🔒'}</span>
            <span className="font-bold leading-tight">Fase {f.numero} · {f.nombre}<span className="sr-only">{e.aprobada ? ' (aprobada)' : e.abierta ? ' (abierta)' : ' (cerrada)'}</span></span>
          </span>
          <span className="flex flex-col gap-1.5">
            {f.sesiones.map((s) => {
              const st = estado(s, e.abierta); const on = s.numero === objetivo;
              return <button key={s.numero} type="button" onClick={() => setElegida(s.numero)} aria-pressed={on}
                className={`flex min-h-11 w-full items-center gap-2 rounded-[10px] border px-2.5 py-2 text-left text-sm text-[#1F2933] ${on ? 'border-[#E8731C] bg-[#FFF4EA]' : 'border-[#DDE3DC] bg-white hover:border-[#17623F]'}`}>
                <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${st === 'hecha' ? 'bg-[#17623F] text-white' : st === 'ahora' ? 'bg-[#B4530F] text-white' : 'bg-[#E3E8E2] text-[#3E4C59]'}`} aria-hidden="true">{st === 'hecha' ? '✓' : s.numero}</span>
                <span>{s.titulo}<span className="sr-only"> · sesión {s.numero}, {st === 'hecha' ? 'completada' : st === 'ahora' ? 'sigue aquí' : st === 'cerrada' ? 'cerrada' : 'por hacer'}</span></span>
              </button>;
            })}
            <button type="button" disabled={!e.abierta} onClick={() => ir(`tema/${m.id}/repaso/${f.numero}`)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-1 text-left text-[13px] font-semibold text-[#5B3FA8] hover:underline disabled:cursor-not-allowed disabled:text-[#6B7682] disabled:no-underline">
              <span aria-hidden="true">☑</span> Repaso de la fase{e.repaso !== null ? ` · ${Math.round(e.repaso * 100)} %` : ''}
            </button>
          </span>
        </li>;
      })}
    </ol>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[7fr_4fr]">
      <article className="flex flex-col gap-3 rounded-2xl bg-[#F3F5F2] p-5" aria-live="polite">
        <span className="text-xs font-bold uppercase tracking-[.1em] text-[#0E6B5C]">Sesión {sel.numero} · Fase {selFase.numero} · {selFase.nombre}</span>
        <h3 className="font-display text-2xl font-bold text-[#1F2933]">{sel.titulo}</h3>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 leading-relaxed">
          <li><strong>Inicio:</strong> {sel.inicio}</li>
          <li><strong>Desarrollo:</strong> {sel.desarrollo.length} {sel.desarrollo.length === 1 ? 'actividad' : 'actividades'}{sel.simuladores?.length ? ' y simulador' : ''}.</li>
          <li><strong>Cierre:</strong> {sel.cierre}</li>
          <li><strong>Ficha y entrega:</strong> ficha {sel.ficha.numero} «{sel.ficha.titulo}» y la foto de tu trabajo.</li>
        </ol>
        {selEstado === 'cerrada'
          ? <p className="text-sm font-semibold text-[#5B6670]">🔒 Se abre cuando apruebes la fase anterior (sesiones terminadas y 80 % en su repaso).</p>
          : <button type="button" onClick={() => ir(`tema/${m.id}/sesion/${sel.numero}`)} className="inline-flex min-h-11 items-center self-start rounded-full leaf-cta px-5 font-bold">
            {selEstado === 'hecha' ? 'Repasar sesión' : selEstado === 'ahora' ? 'Continuar sesión' : 'Abrir sesión'}</button>}
      </article>
      <aside className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-2 rounded-2xl border border-[#DDE3DC] bg-white p-[18px]">
          <span className="text-xs font-bold uppercase tracking-[.1em] text-[#5B6670]">Al terminar</span>
          <span className="text-[17px] font-bold">Constancia del módulo</span>
          <span className="text-sm leading-normal text-[#3E4C59]">{cert ? 'Ya la puedes ver e imprimir.' : 'Se desbloquea cuando completas todas las sesiones, los repasos y la evidencia final.'}</span>
          {cert && <button type="button" onClick={() => ir(`tema/${m.id}/certificado`)} className="self-start text-sm font-bold text-[#17623F] underline">Ver constancia</button>}
        </div>
        <div className="flex flex-col gap-2 rounded-2xl border border-[#DDE3DC] bg-white p-[18px]">
          <span className="text-xs font-bold uppercase tracking-[.1em] text-[#5B6670]">Leyenda</span>
          <span className="flex flex-col gap-1.5 text-sm">
            <span><b className="text-[#17623F]">✓</b> Completada</span>
            <span><b className="text-[#B4530F]">●</b> Sigue aquí</span>
            <span><b className="text-[#5B6670]">○</b> Por hacer</span>
            <span><b>🔒</b> Fase cerrada</span>
          </span>
        </div>
      </aside>
    </div>
  </div>;
}
