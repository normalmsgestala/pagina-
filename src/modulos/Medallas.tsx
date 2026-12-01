import React, { useEffect, useMemo, useState } from 'react';
import { api, type Usuario } from './api';
import { MODULOS } from './data';
import { progresoVacio, type ProgresoModulo } from './progreso';
import { calcularMedallas, type Medalla } from './reglasMedallas';
import { Tarjeta, Barra, fechaCorta } from './ui';

/** Dibujo de una medalla. Si no está ganada se ve gris y con candado. */
export const MedallaSVG: React.FC<{ md: Pick<Medalla, 'icono' | 'color' | 'nivel' | 'ganada' | 'id'>; size?: number }> = ({ md, size = 88 }) => {
  const c = md.ganada ? md.color : '#C9CFC8';
  const gid = `g-${md.id.replace(/[^a-z0-9]/gi, '')}`;
  const modulo = md.nivel === 'modulo';
  return (
    <svg viewBox="0 0 100 120" width={size} height={size * 1.2} aria-hidden="true">
      <defs>
        <radialGradient id={gid} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity={md.ganada ? 0.55 : 0.3} />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      {modulo && <>
        <path d="M30 2 L44 2 L52 40 L38 40 Z" fill={md.ganada ? '#B91C1C' : '#D6DBD5'} />
        <path d="M70 2 L56 2 L48 40 L62 40 Z" fill={md.ganada ? '#1D4ED8' : '#C9CFC8'} />
      </>}
      {!modulo && <path d="M40 4 L60 4 L56 38 L44 38 Z" fill={md.ganada ? c : '#D6DBD5'} opacity="0.8" />}
      <circle cx="50" cy="72" r={modulo ? 40 : 34} fill={md.ganada && modulo ? '#E0A526' : c} />
      <circle cx="50" cy="72" r={modulo ? 34 : 29} fill={c} stroke="#fff" strokeOpacity="0.7" strokeWidth="2" strokeDasharray={md.nivel === 'logro' ? '3 3' : undefined} />
      <circle cx="50" cy="72" r={modulo ? 34 : 29} fill={`url(#${gid})`} />
      <text x="50" y={modulo ? 84 : 82} fontSize={modulo ? 32 : 28} textAnchor="middle" style={{ filter: md.ganada ? undefined : 'grayscale(1)', opacity: md.ganada ? 1 : 0.45 }}>{md.icono}</text>
      {!md.ganada && <g transform="translate(66 92)"><circle r="11" fill="#5B6670" /><text y="5" fontSize="12" textAnchor="middle">🔒</text></g>}
    </svg>
  );
};

export function useMedallas(usuario: Usuario) {
  const [prog, setProg] = useState<Record<string, ProgresoModulo> | null>(null);
  useEffect(() => {
    Promise.all(MODULOS.map((m) => api.progreso(m.id).catch(() => progresoVacio()))).then((ps) => setProg(Object.fromEntries(MODULOS.map((m, i) => [m.id, ps[i]]))));
  }, []);
  return useMemo(() => (prog ? calcularMedallas(MODULOS, prog, usuario.creado) : null), [prog, usuario.creado]);
}

export function AlbumMedallas({ usuario }: { usuario: Usuario }) {
  const medallas = useMedallas(usuario);
  const [ver, setVer] = useState<Medalla | null>(null);
  if (!medallas) return <p className="text-stone-500">Cargando tus medallas…</p>;
  const ganadas = medallas.filter((m) => m.ganada).length;
  const grupos = [...new Set(medallas.map((m) => m.grupo))];
  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-2.5">
        <a href="#/" className="text-sm font-semibold text-[#17623F]">← Módulos</a>
        <h1 className="font-display text-4xl font-bold leading-tight text-[#17623F]">Mi álbum de medallas</h1>
        <p className="max-w-3xl text-[17px] text-[#3E4C59]">Cada fase aprobada, cada módulo terminado y cada logro te da una medalla. Toca una para ver cómo se gana.</p>
      </div>
      <Tarjeta className="flex flex-wrap items-center gap-4">
        <div className="text-4xl font-display font-bold text-[#17623F]">{ganadas}<span className="text-xl text-[#5B6670]"> / {medallas.length}</span></div>
        <div className="flex-1 min-w-48 space-y-1"><div className="text-sm text-[#3E4C59]">medallas ganadas</div><Barra valor={Math.round(ganadas / medallas.length * 100)} /></div>
      </Tarjeta>
      {grupos.map((g) => {
        const lista = medallas.filter((m) => m.grupo === g);
        return (
          <section key={g} className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#17623F]">{g} <span className="text-base font-sans font-semibold text-[#5B6670]">{lista.filter((m) => m.ganada).length}/{lista.length}</span></h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {lista.map((md) => (
                <button key={md.id} onClick={() => setVer(md)} className={`rounded-2xl border p-2 flex flex-col items-center text-center gap-1 cursor-pointer transition ${md.ganada ? 'bg-white border-[#E3E8E2] hover:border-[#17623F]' : 'bg-[#F3F5F2] border-dashed border-[#C9D2C8]'}`}>
                  <MedallaSVG md={md} size={64} />
                  <span className={`text-xs font-semibold leading-tight ${md.ganada ? 'text-[#1F2933]' : 'text-[#5B6670]'}`}>{md.titulo}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
      {ver && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setVer(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-center"><MedallaSVG md={ver} size={120} /></div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#5B6670]">{ver.grupo}</div>
            <h3 className="font-display text-2xl font-bold text-[#17623F]">{ver.titulo}</h3>
            <p className="text-[#3E4C59]">{ver.descripcion}</p>
            <p className={`text-sm font-semibold ${ver.ganada ? 'text-emerald-700' : 'text-[#5B6670]'}`}>{ver.ganada ? `✓ Ganada${ver.fecha ? ` el ${fechaCorta(ver.fecha)}` : ''}` : 'Todavía no la ganas'}</p>
            <button className="mt-2 text-sm font-semibold text-[#17623F] cursor-pointer" onClick={() => setVer(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Tira corta para el catálogo: últimas medallas y enlace al álbum. */
export function TiraMedallas({ usuario }: { usuario: Usuario }) {
  const medallas = useMedallas(usuario);
  if (!medallas) return null;
  const ganadas = medallas.filter((m) => m.ganada);
  return (
    <a href="#/medallas" className="leaf-glass rounded-[28px] p-4 flex items-center gap-3 hover:ring-2 hover:ring-[#17623F]/30">
      <div className="flex -space-x-3">{ganadas.slice(-4).map((md) => <MedallaSVG key={md.id} md={md} size={40} />)}</div>
      <div className="flex-1"><div className="font-semibold text-[#17623F]">Mi álbum de medallas</div><div className="text-sm text-[#3E4C59]">{ganadas.length} de {medallas.length} medallas ganadas</div></div>
      <span className="text-[#17623F] font-semibold">Ver →</span>
    </a>
  );
}
