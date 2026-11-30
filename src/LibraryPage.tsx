import React, { useEffect, useMemo, useState } from 'react';
import { FileText, BookMarked, Camera, Search, ExternalLink, Download, Eye, Copy, Check, UploadCloud } from 'lucide-react';
import { api, formatDate, usePublicPosts, type Post } from './lib/api';
import { SiteHeader, SiteFooter, Breadcrumb } from './components/SiteHeader';
import { EQUIPOS, ASIGNATURAS, type Ficha } from './components/panel/RepoPanel';

type Tipo = 'documento' | 'fuente' | 'evidencia';
interface Registro {
  key: string; tipo: Tipo; titulo: string; autores: string; anio: string; fecha: string; asignatura: string; equipo: string;
  semestre: string; resumen: string; licencia: string; apa: string; ext: string; ver?: string; descargar?: string; enlaces: string[];
}
interface RepoItem { id: string; name: string; mime: string; size: number; ficha: Ficha; createdAt: string; updatedAt: string | null }

const COLECCIONES: { id: Tipo; label: string; desc: string; color: string; soft: string; Icon: any }[] = [
  { id: 'documento', label: 'Documentación', desc: 'Guías, reportes y documentos de los equipos', color: '#7A4E25', soft: '#EFE6DC', Icon: FileText },
  { id: 'fuente', label: 'Fuentes bibliográficas', desc: 'Libros, artículos y sitios consultados', color: '#1D4F91', soft: '#DCE8F8', Icon: BookMarked },
  { id: 'evidencia', label: 'Evidencias', desc: 'Fotos, videos y datos de las prácticas', color: '#0E6B5C', soft: '#D9F0EC', Icon: Camera },
];
const INSTITUCION = 'Campus LEAF, Escuela Normal Superior «Profesor Moisés Sáenz Garza»';
const TIPO_DOC: Record<Tipo, string> = { documento: 'Documento', fuente: 'Fuente', evidencia: 'Evidencia' };
const PREVIEW = /^(application\/pdf|image\/(png|jpe?g|gif|webp)|text\/plain|video\/mp4|audio\/)/;
const card = 'rounded-2xl border border-[#DDE3DC] bg-white shadow-[0_1px_2px_rgba(31,41,51,.06),0_6px_18px_rgba(31,41,51,.06)]';

/** Proyecto del Parque (sem1-eqN) → nombre del equipo, igual que en la ficha. */
const equipoDe = (moduleId?: string | null) => { const n = moduleId?.match(/^sem1-eq(\d)$/)?.[1]; return n ? EQUIPOS[Number(n) - 1] || '' : ''; };
const extOf = (name: string, mime = '') => (name.match(/\.([a-z0-9]{2,5})$/i)?.[1] || mime.split('/')[1] || 'archivo').toUpperCase().slice(0, 4);

function fromRepo(r: RepoItem): Registro {
  const f = r.ficha; const anio = f.anio || (r.updatedAt || r.createdAt).slice(0, 4);
  const href = `/api/repo/files/${r.id}/download`;
  const url = `${window.location.origin}${href}`;
  return {
    key: 'r' + r.id, tipo: f.tipo, titulo: f.titulo, autores: f.autores, anio, fecha: formatDate((r.updatedAt || r.createdAt).slice(0, 10)),
    asignatura: f.asignatura, equipo: f.equipo, semestre: f.semestre, resumen: f.resumen, licencia: f.licencia, ext: extOf(r.name, r.mime),
    apa: `${f.autores} (${anio}). ${f.titulo} [${TIPO_DOC[f.tipo]}]. ${INSTITUCION}. ${url}`,
    ver: PREVIEW.test(r.mime) ? href + '?ver=1' : undefined, descargar: href, enlaces: [],
  };
}
function fromPost(p: Post): Registro {
  const anio = (p.publishedAt || p.createdAt || '').slice(0, 4);
  const autores = p.data?.authors || p.authorName || '';
  const links: string[] = Array.isArray(p.data?.links) ? p.data.links : [];
  return {
    key: 'p' + p.id, tipo: p.kind as Tipo, titulo: p.title, autores, anio, fecha: formatDate(p.kind === 'evidencia' && p.data?.date ? p.data.date : p.publishedAt),
    asignatura: p.data?.subject || '', equipo: equipoDe(p.moduleId), semestre: p.moduleId?.startsWith('sem1') ? '1.er semestre 2026' : '',
    resumen: p.summary || '', licencia: '', ext: p.kind === 'fuente' ? 'REF' : p.kind === 'evidencia' ? 'FOTO' : 'DOC',
    apa: p.kind === 'fuente' && p.data?.apa ? p.data.apa : `${autores} (${anio}). ${p.title} [${TIPO_DOC[p.kind as Tipo]}]. ${INSTITUCION}.${p.url ? ' ' + p.url : ''}`,
    enlaces: [p.url, ...links.filter(l => l !== p.url)].filter(Boolean) as string[],
  };
}

export default function LibraryPage() {
  const posts = usePublicPosts();
  const [repo, setRepo] = useState<RepoItem[]>([]);
  useEffect(() => { api<{ items: RepoItem[] }>('repo/biblioteca').then(r => setRepo(r.items)).catch(() => {}); }, []);
  const all = useMemo(() => [
    ...repo.map(fromRepo),
    ...posts.filter(p => p.kind === 'documento' || p.kind === 'fuente' || p.kind === 'evidencia').map(fromPost),
  ], [repo, posts]);

  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState<Tipo | ''>('');
  const [asig, setAsig] = useState(''); const [equipo, setEquipo] = useState(''); const [sem, setSem] = useState('');
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const list = all.filter(r => (!tipo || r.tipo === tipo) && (!asig || r.asignatura === asig) && (!equipo || r.equipo === equipo) && (!sem || r.semestre === sem)
    && norm([r.titulo, r.autores, r.asignatura, r.equipo, r.resumen].join(' ')).includes(norm(q.trim())));
  const opciones = (k: 'asignatura' | 'equipo' | 'semestre', base: string[] = []) => [...new Set([...base, ...all.map(r => r[k]).filter(Boolean)])];
  const col = COLECCIONES.find(c => c.id === tipo);
  const select = 'mt-1 min-h-11 w-full rounded-xl border border-[#C9D2C8] bg-white px-3 text-base text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#17623F]';

  return <div className="flex min-h-screen flex-col bg-[#F3F5F2] text-[#1F2933]">
    <SiteHeader active="biblioteca" />
    <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <section className="flex flex-col gap-3">
        <Breadcrumb here="Biblioteca" />
        <h1 className="font-display text-4xl font-bold leading-tight text-[#17623F] sm:text-[44px]">Biblioteca del grupo</h1>
        <p className="max-w-3xl text-[17px] leading-relaxed text-[#3E4C59]">Documentos, fuentes y evidencias del proyecto, cada uno con su ficha, su archivo y su cita en APA 7.</p>
        <form role="search" onSubmit={e => e.preventDefault()} className="max-w-2xl pt-1">
          <label htmlFor="buscar-bib" className="sr-only">Buscar en la biblioteca</label>
          <span className="flex items-center gap-2 rounded-full border border-[#C9D2C8] bg-white px-4 focus-within:ring-2 focus-within:ring-[#17623F]">
            <Search size={18} aria-hidden="true" className="text-[#5B6670]" />
            <input id="buscar-bib" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Busca por título, autor, asignatura o palabra clave" className="min-h-12 w-full bg-transparent text-base outline-none" />
          </span>
        </form>
      </section>

      <section aria-label="Colecciones" className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {COLECCIONES.map(c => {
          const on = tipo === c.id;
          return <button key={c.id} type="button" aria-pressed={on} onClick={() => setTipo(on ? '' : c.id)}
            className={`flex items-center gap-4 rounded-2xl bg-white p-4 text-left ${on ? 'border-2' : 'border border-[#DDE3DC] hover:border-[#17623F]'}`} style={on ? { borderColor: c.color } : undefined}>
            <span aria-hidden="true" className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl" style={{ background: c.soft, color: c.color }}><c.Icon size={28} /></span>
            <span className="flex-1"><span className="block font-bold">{c.label}</span><span className="block text-sm text-[#3E4C59]">{c.desc}</span></span>
            <span className="font-display text-2xl font-bold" style={{ color: c.color }}>{all.filter(r => r.tipo === c.id).length}</span>
          </button>;
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_3fr]">
        <aside className={`${card} flex h-fit flex-col gap-3 p-5`} aria-label="Filtros">
          <span className="text-xs font-bold uppercase tracking-[.1em] text-[#5B6670]">Filtrar</span>
          <label className="text-sm font-semibold">Tipo<select className={select} value={tipo} onChange={e => setTipo(e.target.value as Tipo | '')}><option value="">Todos</option>{COLECCIONES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
          <label className="text-sm font-semibold">Asignatura<select className={select} value={asig} onChange={e => setAsig(e.target.value)}><option value="">Todas</option>{opciones('asignatura', ASIGNATURAS).map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="text-sm font-semibold">Atracción o equipo<select className={select} value={equipo} onChange={e => setEquipo(e.target.value)}><option value="">Todos</option>{opciones('equipo', EQUIPOS.slice(0, 5)).map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="text-sm font-semibold">Semestre y año<select className={select} value={sem} onChange={e => setSem(e.target.value)}><option value="">Todos</option>{opciones('semestre', ['1.er semestre 2026']).map(x => <option key={x}>{x}</option>)}</select></label>
          {(tipo || asig || equipo || sem || q) && <button type="button" onClick={() => { setTipo(''); setAsig(''); setEquipo(''); setSem(''); setQ(''); }} className="min-h-11 self-start font-bold text-[#17623F] underline-offset-2 hover:underline">Quitar filtros</button>}
        </aside>

        <div className="flex flex-col gap-4" aria-live="polite">
          <p className="text-sm font-semibold text-[#3E4C59]">{col ? col.label : 'Toda la biblioteca'} · {list.length} {list.length === 1 ? 'registro' : 'registros'}</p>
          {all.length === 0 && <div className={`${card} flex flex-col items-start gap-2 p-6`}>
            <span className="font-display text-xl font-bold">La biblioteca empieza a crecer con el Repositorio</span>
            <span className="text-[#3E4C59]">Todavía no hay registros publicados. Cuando un archivo del repositorio se acomoda, aparece aquí con su ficha.</span>
            <a href="/panel" className="mt-1 inline-flex min-h-12 items-center gap-2 rounded-full leaf-cta px-6 font-bold"><UploadCloud size={18} aria-hidden="true" /> Subir a repositorio</a>
          </div>}
          {all.length > 0 && list.length === 0 && <p className={`${card} p-5 text-[#3E4C59]`}>No hay registros con esos filtros.</p>}
          {list.map(r => <FichaCard key={r.key} r={r} />)}
        </div>
      </section>

      <section aria-labelledby="como" className="space-y-3">
        <h2 id="como" className="font-display text-[28px] font-bold">Cómo llega un archivo a la biblioteca</h2>
        <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[['El compañero lo sube', 'en «Subir a repositorio», con una nota.'], ['El administrador lo acomoda:', 'completa la ficha (tipo, asignatura, equipo, autor y fecha).'], ['Se publica aquí', 'con su archivo y su cita en APA 7 lista para copiar.']].map(([b, t], i) =>
            <li key={b} className={`${card} flex items-start gap-3 p-4`}>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#17623F] font-bold text-white" aria-hidden="true">{i + 1}</span>
              <span className="leading-relaxed"><strong>{b}</strong> {t}</span>
            </li>)}
        </ol>
      </section>
    </main>
    <SiteFooter />
  </div>;
}

function FichaCard({ r }: { r: Registro }) {
  const [copied, setCopied] = useState(false);
  const c = COLECCIONES.find(x => x.id === r.tipo)!;
  const copy = async () => {
    try { await navigator.clipboard.writeText(r.apa); } catch {
      const t = document.createElement('textarea'); t.value = r.apa; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 2500);
  };
  // La cita muestra el título en cursivas (APA 7); se copia como texto simple.
  const i = r.apa.indexOf(r.titulo);
  return <article className={`${card} flex flex-col gap-3 p-5`}>
    <div className="flex items-start gap-4">
      <span className="inline-flex h-14 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold" style={{ background: c.soft, color: c.color }} aria-hidden="true">{r.ext}</span>
      <div className="min-w-0 flex-1">
        <span className="block text-xs font-bold uppercase tracking-wide" style={{ color: c.color }}>{[c.label, r.asignatura, r.equipo].filter(Boolean).join(' · ')}</span>
        <h3 className="font-display text-lg font-bold leading-snug text-[#1F2933]">{r.titulo}</h3>
        <span className="block text-sm text-[#5B6670]">{[r.autores, r.fecha, r.semestre].filter(Boolean).join(' · ')}</span>
        {r.resumen && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#3E4C59]">{r.resumen}</p>}
      </div>
    </div>
    <div className="flex flex-col gap-2 rounded-xl bg-[#F3F5F2] p-3 sm:flex-row sm:items-center">
      <p className="flex-1 break-words text-sm leading-relaxed"><strong>APA 7:</strong> {i >= 0 ? <>{r.apa.slice(0, i)}<em>{r.titulo}</em>{r.apa.slice(i + r.titulo.length)}</> : r.apa}</p>
      <button type="button" onClick={copy} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-full border border-[#C9D2C8] bg-white px-4 text-sm font-bold text-[#17623F] hover:border-[#17623F]">
        {copied ? <><Check size={15} aria-hidden="true" /> Copiada</> : <><Copy size={15} aria-hidden="true" /> Copiar cita</>}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? 'Cita copiada' : ''}</span>
    </div>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      {r.ver && <a href={r.ver} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-[#17623F]"><Eye size={15} aria-hidden="true" /> Ver</a>}
      {r.descargar && <a href={r.descargar} className="inline-flex min-h-11 items-center gap-1.5 font-bold text-[#17623F]"><Download size={15} aria-hidden="true" /> Descargar</a>}
      {r.enlaces.map((l, k) => <a key={l + k} href={l} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-[#17623F]">{r.tipo === 'fuente' ? 'Consultar fuente' : r.tipo === 'evidencia' ? `Ver evidencia ${k + 1}` : 'Abrir documento'} <ExternalLink size={14} aria-hidden="true" /></a>)}
      {r.licencia && <span className="text-[#5B6670]">Licencia: {r.licencia}</span>}
    </div>
  </article>;
}
