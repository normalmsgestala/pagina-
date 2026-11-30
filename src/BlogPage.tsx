import React, { useEffect, useMemo, useState } from 'react';
import { formatDate, usePublicPosts, type Post } from './lib/api';
import { ARTICLE_PARTS, lines as refLines, parseFigures } from './lib/articleRubric';
import { SiteHeader, SiteFooter, Breadcrumb, Chips } from './components/SiteHeader';
import { ARTICLE_001, ARTICLE_002, ARTICLE_003, type StaticArticle, type ArticleSection } from './data/articlesBitacora';
import { ArrowRight, Search, BookOpen, X, UserRound, HeartPulse, PenLine } from 'lucide-react';

type Article = Omit<StaticArticle, 'imageAlt' | 'method'> & { url?: string; method?: string; imageAlt?: string };
const STATIC_ARTICLES: Article[] = [ARTICLE_001, ARTICLE_002, ARTICLE_003];
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1600&q=80';
const paragraphs = (s: unknown) => String(s || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);

/** Convierte un artículo aprobado de la base de datos al formato de esta página. */
function fromPost(p: Post, n: number): Article {
  const d = p.data || {};
  const figs = parseFigures(d.figures).map((f, i) => ({ src: f.url, caption: `Figura ${i + 1}. ${f.title}${f.note ? '. ' + f.note : ''}` }));
  const imryd = ARTICLE_PARTS.some(x => d[x.key]);
  const sections: ArticleSection[] = imryd
    ? ARTICLE_PARTS.map(x => ({ heading: x.label, paragraphs: paragraphs(d[x.key]), ...(x.key === 'resultados' && figs.length ? { figures: figs } : {}) })).filter(x => x.paragraphs.length)
    : [
      { heading: '1. Introducción', paragraphs: paragraphs(d.intro) },
      { heading: '2. Desarrollo', paragraphs: paragraphs(d.body) },
      { heading: '3. Conclusiones', paragraphs: paragraphs(d.conclusion) },
    ].filter(x => x.paragraphs.length);
  const ethics = [d.originalidad === 'si' && 'Los autores declaran que el artículo es original y que todas las fuentes están citadas.',
    d.etica === 'si' && 'Los autores declaran el manejo ético de los datos y de los participantes.', d.usoIA && `Uso de inteligencia artificial: ${d.usoIA}`].filter(Boolean) as string[];
  const abstract = p.summary || '';
  return {
    id: String(n).padStart(3, '0'), category: d.category || 'Artículo', title: p.title,
    excerpt: abstract.length > 220 ? abstract.slice(0, 217) + '…' : abstract,
    date: formatDate(p.publishedAt || p.createdAt), image: d.image || FALLBACK_IMAGE,
    author: d.authors || p.authorName, keywords: d.keywords || '', abstract, sections,
    references: refLines(d.references), url: p.url, area: d.area, pregunta: d.pregunta, objetivo: d.objetivo, ethics,
  };
}

type Topic = 'todos' | 'investigacion' | 'bitacoras' | 'didactica' | 'fisica';
const TOPICS: { id: Topic; label: string }[] = [{ id: 'todos', label: 'Todos' }, { id: 'investigacion', label: 'Investigación' }, { id: 'bitacoras', label: 'Bitácoras' }, { id: 'didactica', label: 'Didáctica' }, { id: 'fisica', label: 'Física' }];
function topicsOf(a: Article): Topic[] {
  const t = `${a.category} ${a.area || ''} ${a.keywords}`.toLowerCase();
  return ([['investigacion', /investig/], ['bitacoras', /bit[aá]cora/], ['didactica', /did[aá]ctic/], ['fisica', /f[ií]sic/]] as [Topic, RegExp][]).filter(([, r]) => r.test(t)).map(([k]) => k);
}
const readMinutes = (a: Article) => Math.max(1, Math.round([a.abstract, ...a.sections.flatMap(s => s.paragraphs)].join(' ').split(/\s+/).length / 200));
/** Las fotos de banco no son del artículo: en su lugar va un ícono. */
const ownImage = (a: Article) => a.image && !/unsplash\.com/.test(a.image) ? a.image : '';
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const card = 'rounded-2xl border border-[#DDE3DC] bg-white shadow-[0_1px_2px_rgba(31,41,51,.06),0_6px_18px_rgba(31,41,51,.06)]';

function Cover({ a, big }: { a: Article; big?: boolean }) {
  const img = ownImage(a);
  return img
    ? <img src={img} alt={a.imageAlt || ''} className={`w-full object-cover ${big ? 'h-56 md:h-full md:min-h-80' : 'h-44'}`} />
    : <span aria-hidden="true" className={`flex w-full items-center justify-center bg-[#E6F2EB] ${big ? 'h-56 md:h-full md:min-h-80' : 'h-44'}`}><HeartPulse size={big ? 72 : 56} className="text-[#17623F]" strokeWidth={1.6} /></span>;
}

export default function BlogPage() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<Topic>('todos');
  const [active, setActiveRaw] = useState<Article | null>(null);
  const posts = usePublicPosts('articulo');
  const all = useMemo<Article[]>(() => {
    const db = posts.slice().sort((a, b) => (a.publishedAt || a.createdAt).localeCompare(b.publishedAt || b.createdAt)).map((p, i) => fromPost(p, i + STATIC_ARTICLES.length + 1));
    return [...db, ...STATIC_ARTICLES].sort((a, b) => b.id.localeCompare(a.id));
  }, [posts]);
  // Enlace directo a un artículo: /?articles=1&a=003
  const setActive = (a: Article | null) => {
    setActiveRaw(a);
    const u = new URL(window.location.href);
    if (a) u.searchParams.set('a', a.id); else u.searchParams.delete('a');
    window.history.replaceState(null, '', u.toString());
  };
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('a');
    if (id && !active) { const a = all.find(x => x.id === id); if (a) setActiveRaw(a); }
  }, [all]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!active) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setActive(null); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const byText = all.filter(a => norm(a.title + ' ' + a.excerpt + ' ' + a.keywords + ' ' + a.author + ' ' + a.category).includes(norm(query.trim())));
  const list = byText.filter(a => topic === 'todos' || topicsOf(a).includes(topic));
  const [feat, ...rest] = list;
  const authors = Object.entries(all.reduce<Record<string, number>>((m, a) => { m[a.author] = (m[a.author] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);
  const jornada = STATIC_ARTICLES.filter(a => a.event).sort((a, b) => a.id.localeCompare(b.id));

  return <div className="flex min-h-screen flex-col bg-[#F3F5F2] text-[#1F2933]">
    <SiteHeader active="articulos" />
    <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-3xl flex-col gap-2.5">
            <Breadcrumb here="Artículos" />
            <h1 className="font-display text-4xl font-bold leading-tight text-[#17623F] sm:text-[44px]">Artículos</h1>
            <p className="text-[17px] leading-relaxed text-[#3E4C59]">Investigación educativa y bitácoras escritas por el grupo. Cada artículo pasa por la rúbrica de arbitraje antes de publicarse.</p>
          </div>
          <a href="/panel" className="inline-flex min-h-12 items-center gap-2 rounded-full leaf-cta px-6 font-bold"><PenLine size={18} aria-hidden="true" /> Escribir un artículo</a>
        </div>
        <form role="search" onSubmit={e => e.preventDefault()} className="flex max-w-2xl gap-2">
          <label htmlFor="buscar-art" className="sr-only">Buscar artículos</label>
          <span className="flex flex-1 items-center gap-2 rounded-full border border-[#C9D2C8] bg-white px-4 focus-within:ring-2 focus-within:ring-[#17623F]">
            <Search size={18} aria-hidden="true" className="text-[#5B6670]" />
            <input id="buscar-art" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Busca por título, autor o tema" className="min-h-12 w-full bg-transparent text-base outline-none" />
          </span>
        </form>
        <Chips label="Filtrar por tema" value={topic} onChange={setTopic}
          items={TOPICS.map(t => ({ ...t, count: t.id === 'todos' ? byText.length : byText.filter(a => topicsOf(a).includes(t.id)).length }))} />
      </section>

      {feat && <section aria-label="Artículo destacado">
        <button type="button" onClick={() => setActive(feat)} className={`${card} group grid w-full overflow-hidden text-left md:grid-cols-[1.1fr_1fr]`}>
          <Cover a={feat} big />
          <span className="flex flex-col justify-center gap-3 p-6 sm:p-8">
            <span className="text-xs font-bold uppercase tracking-[.1em] text-[#B4530F]">{query || topic !== 'todos' ? 'Resultado' : 'Lo más reciente'} · {feat.category}</span>
            <span className="font-display text-2xl font-bold leading-snug text-[#17623F] sm:text-3xl">{feat.title}</span>
            <span className="leading-relaxed text-[#3E4C59]">{feat.excerpt}</span>
            <span className="text-sm text-[#5B6670]">{feat.author} · {feat.date} · {readMinutes(feat)} min de lectura</span>
            <span className="inline-flex items-center gap-2 font-bold text-[#17623F] group-hover:underline">Leer artículo <ArrowRight size={16} aria-hidden="true" /></span>
          </span>
        </button>
      </section>}

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold">{list.length > 1 ? 'Más artículos' : list.length === 1 ? 'Por ahora es el único de este tema' : 'Artículos'}</h2>
          {list.length === 0 && <div className={`${card} flex flex-col items-start gap-2 p-5`}>
            <span className="font-bold">{query ? 'No encontramos artículos con esa búsqueda' : 'Todavía no hay artículos de este tema'}</span>
            <span className="text-[#3E4C59]">¿Quieres escribir el primero? El formulario te guía con la rúbrica de arbitraje.</span>
            <a href="/panel" className="font-bold text-[#17623F] underline">Escribir un artículo</a>
          </div>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {rest.map(a => <button key={a.id} type="button" onClick={() => setActive(a)} className={`${card} group flex flex-col overflow-hidden text-left`}>
              <Cover a={a} />
              <span className="flex flex-1 flex-col gap-2 p-5">
                <span className="text-xs font-bold uppercase tracking-[.08em] text-[#B4530F]">{a.category}</span>
                <span className="font-display text-lg font-bold leading-snug text-[#1F2933] group-hover:text-[#17623F]">{a.title}</span>
                <span className="text-sm leading-relaxed text-[#3E4C59]">{a.excerpt}</span>
                <span className="mt-auto pt-1 text-sm text-[#5B6670]">{a.date} · {readMinutes(a)} min de lectura</span>
              </span>
            </button>)}
          </div>
        </div>
        <aside className="flex flex-col gap-4">
          <div className={`${card} flex flex-col gap-3 p-5`}>
            <span className="text-xs font-bold uppercase tracking-[.1em] text-[#5B6670]">Autores</span>
            {authors.map(([name, n]) => <span key={name} className="flex items-center gap-3">
              <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#17623F] font-bold text-white">{initials(name)}</span>
              <span><span className="block font-semibold leading-tight">{name}</span><span className="block text-sm text-[#5B6670]">LEAF 2026–2030 · {n} {n === 1 ? 'artículo' : 'artículos'}</span></span>
            </span>)}
            {authors.length === 1 && <button type="button" onClick={() => { setQuery(authors[0][0]); setTopic('todos'); }} className="self-start text-sm font-bold text-[#17623F] underline-offset-2 hover:underline">Ver sus artículos →</button>}
          </div>
          <div className={`${card} flex flex-col gap-2 p-5`}>
            <span className="text-xs font-bold uppercase tracking-[.1em] text-[#5B6670]">Cómo se publica</span>
            <span className="text-sm leading-relaxed text-[#3E4C59]">Formato IMRyD, referencias APA 7 y revisión con la rúbrica de arbitraje: se publica con 9 o más, y un capitán lo aprueba. El número ({String(all.length + 1).padStart(3, '0')} para el siguiente) se asigna al publicarse.</span>
          </div>
        </aside>
      </section>

      {jornada.length > 0 && <section aria-labelledby="coleccion">
        <div className={`${card} grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1.3fr]`}>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-[.1em] text-[#B4530F]">Colección · {jornada.length} artículos</span>
            <h2 id="coleccion" className="font-display text-[28px] font-bold leading-tight">Jornada de Habilitación Docente</h2>
            <p className="leading-relaxed text-[#3E4C59]">«Horizontes de la investigación en la formación docente». Bitácoras de las dos conferencias, 22 y 23 de octubre de 2026, en la Benemérita Escuela Normal Miguel F. Martínez.</p>
          </div>
          <ol className="flex flex-col gap-3">
            {jornada.map((a, i) => <li key={a.id}>
              <button type="button" onClick={() => setActive(a)} className="flex w-full items-center gap-4 rounded-xl border border-[#DDE3DC] p-3 text-left hover:border-[#17623F]">
                {ownImage(a) ? <img src={ownImage(a)} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" /> : null}
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wide text-[#5B6670]">{i + 1} · {a.event?.find(([k]) => /ponente|conferencista/i.test(k))?.[1] || a.category}</span>
                  <span className="block font-semibold leading-snug">{a.title}</span>
                </span>
              </button>
            </li>)}
          </ol>
        </div>
      </section>}
    </main>
    <SiteFooter />
    {active && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#1F2933]/70 p-2 sm:p-6" role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setActive(null)}>
      <article className="my-3 w-full max-w-4xl overflow-hidden rounded-xl bg-stone-50 shadow-2xl sm:my-8" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-stone-50/95 px-5 py-3 backdrop-blur"><span className="text-xs font-semibold uppercase tracking-widest text-[#17623F]">Artículo {active.id} · Lectura completa</span><button onClick={() => setActive(null)} aria-label="Cerrar artículo" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C9D2C8] px-3 text-sm font-semibold hover:bg-white"><X size={16}/> Cerrar</button></div>
        {ownImage(active) && <img src={ownImage(active)} alt={active.imageAlt || ''} className="h-52 w-full object-cover sm:h-80"/>}
        <div className="mx-auto max-w-3xl px-5 py-8 sm:px-10 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#17623F]">{active.category} · {active.date}</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-5xl">{active.id}. {active.title}</h2>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600"><span className="inline-flex items-center gap-2"><UserRound size={15}/> {active.author}</span>{active.method && <span className="inline-flex items-center gap-2"><BookOpen size={15}/> {active.method}</span>}{active.url && <a href={active.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[#17623F] underline"><BookOpen size={15}/> Documento completo</a>}</div>
          {(active.area || active.pregunta) && <dl className="mt-6 grid gap-x-4 gap-y-2 rounded-xl border border-stone-200 bg-white p-5 text-sm sm:grid-cols-[10rem_1fr]">
            {active.area && <><dt className="text-xs font-bold uppercase tracking-wider text-[#17623F]">Área temática</dt><dd className="text-stone-700">{active.area}</dd></>}
            {active.pregunta && <><dt className="text-xs font-bold uppercase tracking-wider text-[#17623F]">Pregunta de investigación</dt><dd className="text-stone-700">{active.pregunta}</dd></>}
            {active.objetivo && <><dt className="text-xs font-bold uppercase tracking-wider text-[#17623F]">Objetivo</dt><dd className="text-stone-700">{active.objetivo}</dd></>}
          </dl>}
          {active.abstract && <div className="mt-8 rounded-xl border border-stone-200 bg-white p-5 sm:p-7"><h2 className="font-serif text-2xl">Resumen</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-stone-700">{active.abstract}</p>{active.keywords && <p className="mt-4 text-sm leading-7"><strong>Palabras clave:</strong> {active.keywords}</p>}</div>}
          {active.event && <dl className="mt-6 grid gap-x-4 gap-y-2 rounded-xl border border-stone-200 bg-white p-5 text-sm sm:grid-cols-[8rem_1fr]">
            {active.event.map(([k, v]) => <React.Fragment key={k}><dt className="text-xs font-bold uppercase tracking-wider text-[#17623F]">{k}</dt><dd className="text-stone-700">{v}</dd></React.Fragment>)}
          </dl>}
          <div className="prose prose-stone mt-8 max-w-none">
            {active.sections.map(section => <section key={section.heading} className="mb-9"><h2 className="font-serif text-2xl sm:text-3xl">{section.heading}</h2>
              {section.paragraphs.map((paragraph, i) => <p key={i} className="mt-4 whitespace-pre-line text-[15px] leading-8 text-stone-700">{paragraph}</p>)}
              {section.quote && <blockquote className="my-6 border-l-4 border-[#E8731C] pl-4 font-serif text-xl italic leading-snug text-stone-800">«{section.quote}»</blockquote>}
              {[...(section.figure ? [section.figure] : []), ...(section.figures || [])].map(fg => <figure key={fg.src} className="my-6 overflow-hidden rounded-xl border border-stone-200 bg-white"><img src={fg.src} alt={fg.caption} loading="lazy" className="w-full" /><figcaption className="px-4 py-3 text-xs leading-5 text-stone-500">{fg.caption}</figcaption></figure>)}
              {section.table && <div className="my-6 overflow-x-auto rounded-xl border border-stone-200 bg-white"><table className="w-full text-left text-sm">
                <thead className="bg-stone-100 text-xs uppercase tracking-wider text-stone-600"><tr>{section.table.headers.map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr></thead>
                <tbody>{section.table.rows.map((r, i) => <tr key={i} className="border-t border-stone-100 align-top">{r.map((c, j) => <td key={j} className={`p-3 ${j === 0 ? 'font-semibold text-stone-800' : 'text-stone-700'}`}>{c}</td>)}</tr>)}</tbody>
              </table>{section.table.caption && <p className="border-t border-stone-100 px-3 py-2 text-xs text-stone-500">{section.table.caption}</p>}</div>}
              {section.box && <aside className="my-6 rounded-xl border border-[#FDDDC3] bg-[#FFF4EA] p-5"><p className="text-xs font-bold uppercase tracking-widest text-[#B4530F]">{section.box.title}</p>
                <ul className="mt-3 space-y-2">{section.box.items.map(([t, d]) => <li key={t} className="text-sm leading-6 text-stone-700"><strong className="text-stone-900">{t}.</strong> {d}</li>)}</ul></aside>}
            </section>)}
            {active.references.length > 0 && <section className="mt-10 border-t border-stone-200 pt-8"><h2 className="font-serif text-2xl sm:text-3xl">Referencias</h2><ul className="mt-5 space-y-4">{active.references.map(ref => <li key={ref} className="break-words pl-8 -indent-8 text-sm leading-7 text-stone-700">{ref}</li>)}</ul></section>}
            {active.ethics && active.ethics.length > 0 && <section className="mt-8 rounded-xl border border-stone-200 bg-white p-5"><h2 className="font-serif text-xl">Declaraciones éticas</h2><ul className="mt-3 space-y-2 text-sm leading-6 text-stone-700">{active.ethics.map(x => <li key={x}>{x}</li>)}</ul></section>}
          </div>
        </div>
        <div className="border-t border-stone-200 px-5 py-5 text-center"><button onClick={() => setActive(null)} className="inline-flex min-h-12 items-center rounded-full bg-[#17623F] px-6 text-sm font-bold text-white hover:bg-[#0F4A2E]">Volver a artículos</button></div>
      </article>
    </div>}
  </div>;
}
