// Momento de celebración (regla del pico y el final): al terminar algo importante.
import React, { useEffect, useRef } from 'react';
import { PartyPopper } from 'lucide-react';

const COLORS = ['#E8731C', '#17623F', '#5B3FA8', '#1D4F91', '#F5B70F', '#0E6B5C'];

export function Celebration({ title, text, action, onClose }: {
  title: string; text: string; action?: { label: string; href?: string; onClick?: () => void }; onClose: () => void;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    btn.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1F2933]/55 p-4" role="dialog" aria-modal="true" aria-labelledby="festejo-titulo" onClick={onClose}>
    <div className="leaf-confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 9) * 0.12}s`, animationDuration: `${2.4 + (i % 5) * 0.35}s` }} />)}
    </div>
    <div className="leaf-glass relative w-full max-w-md rounded-[32px_16px_32px_16px] p-7 text-center" style={{ background: 'rgba(255,255,255,.92)' }} onClick={e => e.stopPropagation()}>
      <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4EA] text-[#B4530F]" aria-hidden="true"><PartyPopper size={34} /></span>
      <h2 id="festejo-titulo" className="mt-3 font-display text-3xl font-bold text-[#17623F]">{title}</h2>
      <p className="mt-2 leading-relaxed text-[#3E4C59]">{text}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {action && (action.href
          ? <a href={action.href} className="leaf-cta inline-flex min-h-12 items-center rounded-full px-6 font-bold">{action.label}</a>
          : <button type="button" onClick={() => { action.onClick?.(); onClose(); }} className="leaf-cta inline-flex min-h-12 items-center rounded-full px-6 font-bold">{action.label}</button>)}
        <button ref={btn} type="button" onClick={onClose} className="inline-flex min-h-12 items-center rounded-full border border-[#C9D2C8] bg-white px-6 font-semibold text-[#1F2933]">Cerrar</button>
      </div>
    </div>
  </div>;
}

/** Tiempo estimado (ley de Parkinson): una etiqueta pequeña y consistente. */
export function TimeTag({ min, className = '' }: { min: string; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full bg-[#EEF2EE] px-2.5 py-0.5 text-xs font-semibold text-[#3E4C59] ${className}`}><span aria-hidden="true">⏱</span> {min}</span>;
}
