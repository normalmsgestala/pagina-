// Preferencia de cookies del visitante. Las necesarias (sesión) siempre se usan;
// el contenido de terceros (videos de YouTube) solo se carga si la persona lo acepta.
import React, { useEffect, useState } from 'react';
import { Cookie, Play } from 'lucide-react';

export type Consent = 'aceptar' | 'rechazar' | null;
const KEY = 'leaf-cookies-v1';
const EVENT = 'leaf-cookies';

export function getConsent(): Consent {
  try { const v = localStorage.getItem(KEY); return v === 'aceptar' || v === 'rechazar' ? v : null; } catch { return null; }
}
export function setConsent(v: Exclude<Consent, null>) {
  try { localStorage.setItem(KEY, v); } catch { /* el navegador no guarda: se vuelve a preguntar */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: v }));
}
/** Vuelve a mostrar el banner (enlace «Cookies» del pie y botón del aviso). */
export function reopenCookieBanner() {
  try { localStorage.removeItem(KEY); } catch { /* nada */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: null }));
}
export function useConsent(): Consent {
  const [c, setC] = useState<Consent>(getConsent);
  useEffect(() => {
    const f = () => setC(getConsent());
    window.addEventListener(EVENT, f); window.addEventListener('storage', f);
    return () => { window.removeEventListener(EVENT, f); window.removeEventListener('storage', f); };
  }, []);
  return c;
}

export function CookieBanner() {
  const c = useConsent();
  if (c) return null;
  return <div role="region" aria-label="Aviso de cookies" className="fixed inset-x-0 bottom-0 z-[60] border-t border-[#DDE3DC] bg-white p-4 shadow-[0_-6px_18px_rgba(31,41,51,.12)] print:hidden">
    <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center">
      <Cookie size={28} className="hidden shrink-0 text-[#B4530F] sm:block" aria-hidden="true" />
      <p className="flex-1 text-sm leading-relaxed text-[#1F2933]">
        Usamos solo la cookie necesaria para mantener tu sesión. <strong>No usamos analítica ni publicidad.</strong> Los videos de YouTube son contenido de un tercero (Google) que puede usar sus propias cookies; solo se cargan si los aceptas. <a href="/aviso-de-privacidad#cookies" className="font-semibold text-[#17623F] underline">Más información</a>
      </p>
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={() => setConsent('rechazar')} className="inline-flex min-h-11 items-center rounded-full border border-[#C9D2C8] px-4 text-sm font-bold text-[#1F2933] hover:border-[#17623F]">Solo necesarias</button>
        <button type="button" onClick={() => setConsent('aceptar')} className="leaf-cta inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold">Aceptar videos de YouTube</button>
      </div>
    </div>
  </div>;
}

/** Video de YouTube que no se carga (ni manda datos a Google) hasta que la persona acepta. */
export function YouTubeEmbed({ id, title, start = 0, autoplay = false, className = '' }: { id: string; title: string; start?: number; autoplay?: boolean; className?: string }) {
  const c = useConsent();
  const [once, setOnce] = useState(false);
  if (c !== 'aceptar' && !once) {
    return <div className={`flex aspect-video w-full flex-col items-center justify-center gap-3 bg-[#1F2933] p-5 text-center text-white ${className}`}>
      <p className="max-w-md text-sm leading-relaxed">Este video está en YouTube (Google), que puede usar sus propias cookies. Para verlo aquí, cárgalo.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => setOnce(true)} className="leaf-cta inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold"><Play size={15} className="fill-current" aria-hidden="true" /> Cargar este video</button>
        <a href={`https://youtu.be/${id}${start ? `?t=${start}` : ''}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-4 text-sm font-semibold text-white">Abrir en YouTube</a>
      </div>
    </div>;
  }
  const q = [start ? `start=${start}` : '', autoplay || once ? 'autoplay=1' : ''].filter(Boolean).join('&');
  return <iframe className={`block aspect-video w-full bg-black ${className}`} src={`https://www.youtube-nocookie.com/embed/${id}${q ? '?' + q : ''}`} title={title}
    loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />;
}
