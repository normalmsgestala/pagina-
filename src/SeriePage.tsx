import React, { useEffect, useMemo, useState } from 'react';
import { SiteHeader, SiteFooter, Chips } from './components/SiteHeader';
import { Clapperboard, Play, ExternalLink, Upload } from 'lucide-react';
import { TikTokEmbed } from './legal/consent';
import { SERIE_SEASONS } from './data/serie';

const card = 'rounded-[28px] leaf-glass';

export default function SeriePage() {
  const seasons = useMemo(() => SERIE_SEASONS, []);
  const [season, setSeason] = useState(() => Number(new URLSearchParams(window.location.search).get('temporada')) || 1);
  const [sel, setSel] = useState(() => Number(new URLSearchParams(window.location.search).get('ep')) || 1);
  const current = seasons.find(s => s.n === season) ?? seasons[0];
  const episodes = current?.episodes ?? [];
  const ep = episodes.find(e => e.n === sel) ?? episodes[0];
  const total = seasons.reduce((a, s) => a + s.episodes.length, 0);

  const pick = (seasonN: number, n: number, scroll = false) => {
    setSeason(seasonN); setSel(n);
    const u = new URL(window.location.href);
    u.searchParams.set('temporada', String(seasonN)); u.searchParams.set('ep', String(n));
    window.history.replaceState(null, '', u.toString());
    if (scroll) setTimeout(() => document.getElementById('ficha')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };
  useEffect(() => { if (!episodes.some(e => e.n === sel)) setSel(1); }, [episodes, sel]);
  useEffect(() => { if (!seasons.some(s => s.n === season)) setSeason(1); }, [seasons, season]);

  if (!ep) return null;

  return <div className="flex min-h-screen flex-col bg-[#F3F5F2] text-[#1F2933]">
    <SiteHeader active="serie" />
    <main id="contenido" className="flex-1">
      <section className="bg-[#17623F] text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
          <span aria-hidden="true" className="inline-flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-[#5B3FA8]"><Clapperboard size={64} strokeWidth={1.6} /></span>
          <div className="flex flex-col gap-2.5">
            <nav aria-label="Ruta" className="text-sm text-[#E6F2EB]"><a href="/" className="text-white underline-offset-2 hover:underline">Inicio</a> › Serie</nav>
            <span className="text-xs font-bold uppercase tracking-[.1em] text-[#FDDDC3]">Serie · {total} {total === 1 ? 'episodio' : 'episodios'} · Temporada {current?.n}</span>
            <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-[44px]">La serie del Campus LEAF</h1>
            <p className="max-w-2xl text-[17px] leading-relaxed text-[#E6F2EB]">Cada lunes, un episodio nuevo en TikTok: un problema de física que solo la física resuelve, con el equipo completo y el drama de fondo.</p>
            <button type="button" onClick={() => pick(seasons[seasons.length - 1].n, seasons[seasons.length - 1].episodes[seasons[seasons.length - 1].episodes.length - 1].n, true)} className="mt-1 inline-flex min-h-12 items-center gap-2 self-start rounded-full leaf-cta px-6 font-bold">
              <Play size={16} className="fill-current" aria-hidden="true" /> Ver el episodio más reciente
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Chips label="Temporada" value={String(season)} onChange={v => { const s = seasons.find(x => String(x.n) === v); if (s) pick(s.n, s.episodes[s.episodes.length - 1].n); }}
          items={seasons.map(s => ({ id: String(s.n), label: s.title }))} />
        <p className="max-w-3xl leading-relaxed text-[#3E4C59]">{current?.description}</p>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          <article id="ficha" className={`${card} scroll-mt-20 overflow-hidden`} aria-labelledby="ep-titulo">
            <TikTokEmbed key={ep.videoId} videoId={ep.videoId} url={ep.tiktokUrl} author="campusleaf" title={`Temporada ${current?.n} · Episodio ${ep.n}: ${ep.title}`} />
            <div className="flex flex-col gap-3 p-5 sm:p-7">
              <span className="text-xs font-bold uppercase tracking-[.1em] text-[#5B3FA8]">Temporada {current?.n} · Episodio {ep.n} · {ep.duration}</span>
              <h2 id="ep-titulo" className="font-display text-[28px] font-bold leading-tight">{ep.title}</h2>
              {ep.subtitle && <p className="font-semibold text-[#B4530F]">{ep.subtitle}</p>}
              <p className="whitespace-pre-line leading-relaxed text-[#3E4C59]">{ep.description}</p>
              <p className="leading-relaxed text-[#3E4C59]"><strong className="text-[#1F2933]">La física:</strong> {ep.physics}</p>
              <p className="text-sm text-[#5B6670]">Protagoniza: {ep.guide}</p>
              <a href={ep.tiktokUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[#C9D2C8] px-4 text-sm font-bold text-[#17623F] hover:border-[#17623F]">Abrir en TikTok <ExternalLink size={14} aria-hidden="true" /></a>
            </div>
          </article>

          <aside aria-labelledby="episodios" className="flex flex-col gap-3">
            <h2 id="episodios" className="font-display text-2xl font-bold">Episodios · {current?.title}</h2>
            {episodes.map(e => {
              const on = e.n === ep.n;
              return <button key={e.n} type="button" onClick={() => pick(current!.n, e.n, window.innerWidth < 1024)} aria-pressed={on}
                className={`flex items-start gap-3 rounded-2xl bg-white p-4 text-left ${on ? 'border-2 border-[#E8731C]' : 'border border-[#DDE3DC] hover:border-[#5B3FA8]'}`}>
                <span aria-hidden="true" className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${on ? 'bg-[#B4530F]' : 'bg-[#5B3FA8]'}`}><Play size={16} className="fill-white text-white" /></span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#5B6670]">Episodio {e.n} · {e.duration}</span>
                  <span className="block font-bold leading-snug">{e.title}</span>
                  {e.subtitle && <span className="block text-sm text-[#3E4C59]">{e.subtitle}</span>}
                </span>
              </button>;
            })}
            <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-[#C9D2C8] p-4">
              <span className="font-bold">¿Cuándo sale el siguiente?</span>
              <span className="text-sm leading-relaxed text-[#3E4C59]">Cada lunes sale un episodio nuevo en TikTok. Cuando Carlos tenga el link del siguiente, aparece aquí, en su temporada.</span>
              <a href="https://www.tiktok.com/@campusleaf" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 self-start font-bold text-[#17623F] underline-offset-2 hover:underline"><Upload size={16} aria-hidden="true" /> Seguir @campusleaf en TikTok</a>
            </div>
          </aside>
        </section>
      </div>
    </main>
    <SiteFooter />
  </div>;
}
