import React, { useState } from 'react';
import { Leaf, Menu, X } from 'lucide-react';
import { LoginButton } from './LoginButton';
import { LegalLinks } from '../legal/Aviso';

/** Menú principal del Campus. Las páginas que viven fuera de App (Módulos, Artículos, Podcast, Serie, Calendario, Biblioteca) lo comparten. */
export const SITE_NAV = [
  { id: 'inicio', label: 'Inicio', href: '/' },
  { id: 'parque', label: 'Parque', href: '/?parque=1' },
  { id: 'modulos', label: 'Módulos', href: '/modulos' },
  { id: 'articulos', label: 'Artículos', href: '/?articles=1' },
  { id: 'podcast', label: 'Podcast', href: '/?podcast=1' },
  { id: 'serie', label: 'Serie', href: '/?serie=1' },
  { id: 'calendario', label: 'Calendario', href: '/?calendario=1' },
  { id: 'biblioteca', label: 'Biblioteca', href: '/?biblioteca=1' },
] as const;
export type SiteSection = typeof SITE_NAV[number]['id'];

export function SiteHeader({ active, right }: { active?: SiteSection; right?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const link = (mobile: boolean) => (item: typeof SITE_NAV[number]) => {
    const on = item.id === active;
    const cls = mobile
      ? `flex min-h-11 items-center rounded-lg px-3 font-semibold ${on ? 'bg-[#E6F2EB] text-[#17623F]' : 'text-[#1F2933] hover:bg-[#F3F5F2]'}`
      : `inline-flex min-h-11 items-center border-b-2 px-0.5 ${on ? 'border-[#E8731C] text-[#17623F]' : 'border-transparent text-[#1F2933] hover:text-[#17623F]'}`;
    return <a key={item.id} href={item.href} aria-current={on ? 'page' : undefined} className={cls}>{item.label}</a>;
  };
  return <header className="sticky top-0 z-30 leaf-bar print:hidden">
    <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Saltar al contenido</a>
    <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
      <a href="/" className="flex items-center gap-2.5">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#17623F]" aria-hidden="true"><Leaf size={20} className="text-white" /></span>
        <span className="whitespace-nowrap font-display text-lg font-bold text-[#17623F] max-[420px]:sr-only">Campus LEAF</span>
      </a>
      <nav aria-label="Principal" className="flex items-center gap-3">
        <div className="hidden items-center gap-5 text-[15px] font-medium lg:flex">{SITE_NAV.map(link(false))}</div>
        {right ?? <LoginButton />}
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="menu-movil"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#C9D2C8] px-3 text-sm font-semibold text-[#1F2933] lg:hidden">
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}<span className="hidden sm:inline">Menú</span><span className="sr-only sm:hidden">Menú</span>
        </button>
      </nav>
    </div>
    {open && <div id="menu-movil" className="border-t border-[#DDE3DC] bg-white lg:hidden">
      <div className="mx-auto grid max-w-6xl gap-1 px-4 py-3 sm:grid-cols-2 sm:px-6">{SITE_NAV.map(link(true))}</div>
    </div>}
  </header>;
}

export function SiteFooter() {
  return <footer className="leaf-bar mt-auto py-8 print:hidden">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-stone-600 sm:flex-row sm:px-6">
      <div>
        <strong className="block font-semibold text-stone-800">Escuela Normal Superior «Profesor Moisés Sáenz Garza»</strong>
        <p>Generación 2026–2030 · Licenciatura en Enseñanza y Aprendizaje de la Física</p>
      </div>
      <nav aria-label="Pie de página" className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {SITE_NAV.map(i => <a key={i.id} href={i.href} className="hover:text-[#17623F]">{i.label}</a>)}
        <a href="/panel" className="hover:text-[#17623F]">Panel</a>
      </nav>
    </div>
    <LegalLinks className="mx-auto mt-4 max-w-6xl border-t border-[#E3E8E2] px-4 pt-4 text-stone-600 sm:px-6" />
  </footer>;
}

/** Ruta «Inicio › Sección» arriba del título. */
export function Breadcrumb({ here }: { here: string }) {
  return <nav aria-label="Ruta" className="text-sm text-[#5B6670]"><a href="/" className="text-[#17623F] underline-offset-2 hover:underline">Inicio</a> <span aria-hidden="true">›</span> {here}</nav>;
}

/** Botones de filtro tipo «chip» con aria-pressed. */
export function Chips<T extends string>({ items, value, onChange, label }: { items: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; label: string }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {items.map(t => {
      const on = t.id === value;
      return <button key={t.id} type="button" aria-pressed={on} onClick={() => onChange(t.id)}
        className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold ${on ? 'border-[#17623F] bg-[#17623F] text-white' : 'border-[#C9D2C8] bg-white text-[#1F2933] hover:border-[#17623F]'}`}>
        {t.label}{t.count !== undefined && <span className={on ? 'ml-1.5 text-white/85' : 'ml-1.5 text-[#5B6670]'}>· {t.count}</span>}
      </button>;
    })}
  </div>;
}

