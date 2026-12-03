// Equipo 2 · Sillas Voladoras — simulador 3D (física y primera persona).
// El simulador es una página completa (public/simuladores/sillas-voladoras.html);
// aquí se muestra dentro de la ficha, con pantalla completa y opción de abrirlo aparte.
import React, { useRef } from 'react';
import { Maximize2, ExternalLink } from 'lucide-react';

const SRC = '/simuladores/sillas-voladoras.html';

export const FlyingChairsSimulator: React.FC = () => {
  const frame = useRef<HTMLIFrameElement>(null);
  const full = () => { const f = frame.current; if (f?.requestFullscreen) f.requestFullscreen().catch(() => window.open(SRC, '_blank', 'noopener')); else window.open(SRC, '_blank', 'noopener'); };
  return <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-xl">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-xs">
      <span className="font-display text-sm font-bold text-white">🎠 Equipo 2 · Sillas Voladoras — dinámica rotacional y vectores 3D</span>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={full} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-500 px-3 font-semibold text-slate-950"><Maximize2 size={14} aria-hidden="true" /> Pantalla completa</button>
        <a href={SRC} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-700 px-3 font-semibold text-slate-200 hover:border-sky-400"><ExternalLink size={14} aria-hidden="true" /> Abrir en otra pestaña</a>
      </div>
    </div>
    <iframe ref={frame} src={SRC} title="Simulador 3D de las Sillas Voladoras: física y primera persona" loading="lazy" allow="fullscreen"
      className="block h-[78vh] max-h-[760px] min-h-[520px] w-full border-0 bg-[#090d16]" />
    <p className="border-t border-slate-800 bg-slate-900 px-4 py-2 text-[11px] text-slate-400">En celular se ve mejor en pantalla completa o en otra pestaña, con el teléfono horizontal.</p>
  </div>;
};
