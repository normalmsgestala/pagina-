import React, { useEffect, useMemo, useState } from 'react';
import { formatDate, usePublicPosts, youtubeId } from './lib/api';
import { SiteHeader, SiteFooter, Breadcrumb, Chips } from './components/SiteHeader';
import { Mic, Play, ExternalLink, Upload } from 'lucide-react';

type TopicId = 'todos' | 'tec' | 'elearn' | 'blearn' | 'datos' | 'otros';
interface Episode {
  n: number; tid: Exclude<TopicId, 'todos'>; topic: string; title: string; subtitle: string; description: string;
  videoId: string | null; url: string; moments: [string, string][]; meta?: string;
}

// Los 4 episodios de la serie (los que ya estaban publicados en la página).
const SERIES: Omit<Episode, 'n' | 'moments'>[] = [
  { tid: 'tec', topic: 'Tecnologías', title: 'Tecnologías Emergentes', subtitle: 'Herramientas digitales para explorar y enseñar física', description: 'Episodios sobre tecnologías emergentes, simuladores, análisis de datos y recursos digitales.', videoId: '4Anb4UotavI', url: 'https://youtu.be/4Anb4UotavI' },
  { tid: 'elearn', topic: 'E-learning', title: 'Lara E-learning', subtitle: 'Aprendizaje en entornos digitales', description: 'Contenidos sobre aprendizaje electrónico y experiencias formativas en línea.', videoId: 'xZKJpxZ66yQ', url: 'https://youtu.be/xZKJpxZ66yQ' },
  { tid: 'blearn', topic: 'B-learning', title: 'B-learning', subtitle: 'Aprendizaje combinado', description: 'Episodios sobre la integración de actividades presenciales y recursos digitales para enriquecer la enseñanza.', videoId: 'lpYOVKu_sdI', url: 'https://youtu.be/lpYOVKu_sdI' },
  { tid: 'datos', topic: 'Analítica', title: 'Aprendizaje Adaptativo y Analítica Educativa', subtitle: 'Datos para personalizar el aprendizaje', description: 'Un espacio sobre el uso de datos educativos para comprender el progreso, adaptar experiencias y apoyar decisiones de enseñanza.', videoId: 'k5m2uqZP-0o', url: 'https://youtu.be/k5m2uqZP-0o' },
];
const TOPIC_LABEL: Record<Exclude<TopicId, 'todos'>, string> = { tec: 'Tecnologías', elearn: 'E-learning', blearn: 'B-learning', datos: 'Analítica', otros: 'Otros temas' };

function topicFor(section: string): Exclude<TopicId, 'todos'> {
  const s = section.toLowerCase();
  return /b-?learning|combinad/.test(s) ? 'blearn' : /e-?learning|en l[ií]nea/.test(s) ? 'elearn' : /anal[ií]tic|adaptativ|datos/.test(s) ? 'datos' : /tecnolog/.test(s) ? 'tec' : 'otros';
}
/** «03:15 Texto» por renglón → [minuto, texto]. */
export function parseMoments(raw: unknown): [string, string][] {
  return String(raw || '').split('\n').map(l => l.trim().match(/^\[?((?:\d{1,2}:)?\d{1,2}:\d{2})\]?\s*[-–·:]?\s*(.+)$/)).filter(Boolean).map(m => [m![1], m![2]] as [string, string]).slice(0, 30);
}
const toSeconds = (t: string) => t.split(':').map(Number).reduce((a, b) => a * 60 + b, 0);
const card = 'rounded-2xl border border-[#DDE3DC] bg-white shadow-[0_1px_2px_rgba(31,41,51,.06),0_6px_18px_rgba(31,41,51,.06)]';

export default function PodcastPage() {
  const posts = usePublicPosts('podcast');
  const episodes = useMemo<Episode[]>(() => {
    const db = posts.slice().sort((a, b) => (a.publishedAt || a.createdAt).localeCompare(b.publishedAt || b.createdAt)).map(p => {
      const tid = topicFor(String(p.data?.section || ''));
      return {
        tid, topic: p.data?.section || TOPIC_LABEL[tid], title: p.title, subtitle: [p.data?.participants && `Con ${p.data.participants}`, p.data?.duration].filter(Boolean).join(' · '),
        description: p.summary, videoId: youtubeId(p.url || ''), url: p.url, moments: parseMoments(p.data?.keyMoments), meta: formatDate(p.publishedAt),
      };
    });
    return [...SERIES.map(e => ({ ...e, moments: [] as [string, string][] })), ...db].map((e, i) => ({ ...e, n: i + 1 }));
  }, [posts]);

  const [topic, setTopic] = useState<TopicId>('todos');
  const [sel, setSel] = useState(() => Number(new URLSearchParams(window.location.search).get('ep')) || 1);
  const [start, setStart] = useState(0);
  const ep = episodes.find(e => e.n === sel) ?? episodes[0];
  const list = episodes.filter(e => topic === 'todos' || e.tid === topic);
  const used = (['tec', 'elearn', 'blearn', 'datos', 'otros'] as const).filter(t => episodes.some(e => e.tid === t));

  const pick = (n: number, scroll = false) => {
    setSel(n); setStart(0);
    const u = new URL(window.location.href); u.searchParams.set('ep', String(n)); window.history.replaceState(null, '', u.toString());
    if (scroll) setTimeout(() => document.getElementById('ficha')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };
  useEffect(() => { if (!episodes.some(e => e.n === sel)) setSel(1); }, [episodes, sel]);

  return <div className="flex min-h-screen flex-col bg-[#F3F5F2] text-[#1F2933]">
    <SiteHeader active="podcast" />
    <main id="contenido" className="flex-1">
      <section className="bg-[#17623F] text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
          <span aria-hidden="true" className="inline-flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-[#5B3FA8]"><Mic size={64} strokeWidth={1.6} /></span>
          <div className="flex flex-col gap-2.5">
            <nav aria-label="Ruta" className="text-sm text-[#E6F2EB]"><a href="/" className="text-white underline-offset-2 hover:underline">Inicio</a> › Podcast</nav>
            <span className="text-xs font-bold uppercase tracking-[.1em] text-[#FDDDC3]">Serie · {episodes.length} episodios</span>
            <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-[44px]">Tecnologías y pedagogías emergentes</h1>
            <p className="max-w-2xl text-[17px] leading-relaxed text-[#E6F2EB]">Herramientas digitales, aprendizaje en línea y datos para enseñar física mejor, contadas por el grupo LEAF.</p>
            <button type="button" onClick={() => pick(episodes[episodes.length - 1].n, true)} className="mt-1 inline-flex min-h-12 items-center gap-2 self-start rounded-full leaf-cta px-6 font-bold">
              <Play size={16} className="fill-current" aria-hidden="true" /> Ver el episodio más reciente
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Chips label="Filtrar por tema" value={topic} onChange={t => { setTopic(t); const f = episodes.find(e => t === 'todos' || e.tid === t); if (f) pick(f.n); }}
          items={[{ id: 'todos', label: 'Todos' }, ...used.map(t => ({ id: t, label: TOPIC_LABEL[t] }))]} />

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          <article id="ficha" className={`${card} scroll-mt-20 overflow-hidden`} aria-labelledby="ep-titulo">
            {ep.videoId
              ? <iframe key={ep.n + '-' + start} className="block aspect-video w-full bg-black" src={`https://www.youtube-nocookie.com/embed/${ep.videoId}${start ? `?start=${start}&autoplay=1` : ''}`}
                title={`Episodio ${ep.n}: ${ep.title}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
              : <div className="flex aspect-video items-center justify-center bg-[#1F2933] p-6 text-center text-white">Este episodio está fuera de YouTube; ábrelo con el botón de abajo.</div>}
            <div className="flex flex-col gap-3 p-5 sm:p-7">
              <span className="text-xs font-bold uppercase tracking-[.1em] text-[#5B3FA8]">Episodio {ep.n} · {ep.topic}{ep.meta ? ' · ' + ep.meta : ''}</span>
              <h2 id="ep-titulo" className="font-display text-[28px] font-bold leading-tight">{ep.title}</h2>
              {ep.subtitle && <p className="font-semibold text-[#B4530F]">{ep.subtitle}</p>}
              <p className="whitespace-pre-line leading-relaxed text-[#3E4C59]">{ep.description}</p>
              <h3 className="mt-2 text-lg font-bold">Minutos clave</h3>
              {ep.moments.length
                ? <ol className="flex flex-col gap-1.5">
                  {ep.moments.map(([t, txt]) => <li key={t + txt}>
                    <button type="button" disabled={!ep.videoId} onClick={() => setStart(toSeconds(t))} className="flex min-h-11 w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-[#F3F5F2]">
                      <span className="shrink-0 rounded-md bg-[#ECE4F8] px-2 py-0.5 font-mono text-sm font-bold text-[#5B3FA8]">{t}</span><span>{txt}</span>
                    </button>
                  </li>)}
                </ol>
                : <p className="text-sm text-[#5B6670]">Este episodio todavía no tiene minutos clave. Quien sube un episodio los escribe en su ficha desde el panel.</p>}
              <a href={ep.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[#C9D2C8] px-4 text-sm font-bold text-[#17623F] hover:border-[#17623F]">Abrir en YouTube <ExternalLink size={14} aria-hidden="true" /></a>
            </div>
          </article>

          <aside aria-labelledby="episodios" className="flex flex-col gap-3">
            <h2 id="episodios" className="font-display text-2xl font-bold">Episodios</h2>
            {list.map(e => {
              const on = e.n === ep.n;
              return <button key={e.n} type="button" onClick={() => pick(e.n, window.innerWidth < 1024)} aria-pressed={on}
                className={`flex items-start gap-3 rounded-2xl bg-white p-4 text-left ${on ? 'border-2 border-[#E8731C]' : 'border border-[#DDE3DC] hover:border-[#5B3FA8]'}`}>
                <span aria-hidden="true" className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${on ? 'bg-[#B4530F]' : 'bg-[#5B3FA8]'}`}><Play size={16} className="fill-white text-white" /></span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#5B6670]">Episodio {e.n} · {e.topic}</span>
                  <span className="block font-bold leading-snug">{e.title}</span>
                  {e.subtitle && <span className="block text-sm text-[#3E4C59]">{e.subtitle}</span>}
                </span>
              </button>;
            })}
            <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-[#C9D2C8] p-4">
              <span className="font-bold">¿Hiciste un episodio?</span>
              <span className="text-sm leading-relaxed text-[#3E4C59]">Súbelo desde tu panel con su enlace de YouTube y sus minutos clave; un capitán lo revisa y aparece aquí.</span>
              <a href="/panel" className="inline-flex min-h-11 items-center gap-2 self-start font-bold text-[#17623F] underline-offset-2 hover:underline"><Upload size={16} aria-hidden="true" /> Subir episodio</a>
            </div>
          </aside>
        </section>
      </div>
    </main>
    <SiteFooter />
  </div>;
}
