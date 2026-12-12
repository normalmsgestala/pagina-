// Marco común para los simuladores que son una página completa (public/simuladores/*.html):
// se muestran dentro de la ficha, con pantalla completa y opción de abrirlos aparte.
import React, { useRef } from 'react';
import { Maximize2, ExternalLink } from 'lucide-react';

interface Props {
  src: string;
  label: string;   // franja superior, p. ej. «🎠 Equipo 2 · Sillas Voladoras — …»
  title: string;   // título accesible del iframe
  note?: string;   // nota inferior
  allowSerial?: boolean; // permite Web Serial (hub SPIKE por cable) dentro del iframe
}

export const HtmlSimulator: React.FC<Props> = ({ src, label, title, note, allowSerial }) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const full = () => {
    const f = frame.current;
    if (f?.requestFullscreen) f.requestFullscreen().catch(() => window.open(src, '_blank', 'noopener'));
    else window.open(src, '_blank', 'noopener');
  };
  return <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-xl">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-xs">
      <span className="font-display text-sm font-bold text-white">{label}</span>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={full} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-500 px-3 font-semibold text-slate-950"><Maximize2 size={14} aria-hidden="true" /> Pantalla completa</button>
        <a href={src} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-700 px-3 font-semibold text-slate-200 hover:border-sky-400"><ExternalLink size={14} aria-hidden="true" /> Abrir en otra pestaña</a>
      </div>
    </div>
    <iframe ref={frame} src={src} title={title} loading="lazy" allow={allowSerial ? "fullscreen; serial" : "fullscreen"}
      className="block h-[78vh] max-h-[760px] min-h-[520px] w-full border-0 bg-[#090d16]" />
    <p className="border-t border-slate-800 bg-slate-900 px-4 py-2 text-[11px] text-slate-400">{note ?? 'En celular se ve mejor en pantalla completa o en otra pestaña, con el teléfono horizontal.'}</p>
  </div>;
};

