// Diseño editable de la página (lo usan el servidor y la página). Sin dependencias de React.

export type SectionId = 'semestres' | 'calendario' | 'biblioteca';
export type Radius = 'recto' | 'normal' | 'redondo';

export interface SiteDesign {
  v: 3;
  cardStyle: 'estampa' | 'plano';
  colors: {
    heading: string;     // títulos grandes
    text: string;        // letras de las explicaciones
    button: string;      // botones importantes
    calendar: string;    // números del calendario
    accent: string;      // color principal (títulos pequeños, enlaces, botones de acento)
    dark: string;        // botones oscuros y texto principal
    background: string;  // fondo de la página
    marquee: string;     // fondo de la marquesina del proyecto (Bienvenidos al Parque)
    gold: string;        // franjas y detalles dorados
  };
  fonts: { heading: string; body: string };
  radius: Radius;
  home: {
    logo: string;        // nombre en la barra superior
    badge: string;       // línea pequeña sobre el título
    title: string;
    description: string;
    sections: { id: SectionId; visible: boolean }[];
    /** Destacado de la semana: lo eligen el administrador y los capitanes. */
    featured: { show: boolean; title: string; text: string; linkLabel: string; linkUrl: string };
  };
}

export const SECTION_LABEL: Record<SectionId, string> = {
  semestres: 'Organización por semestres',
  calendario: 'Calendario de actividades',
  biblioteca: 'Biblioteca del grupo (documentos, fuentes y evidencias)',
};

export const HEADING_FONTS = ['Source Serif 4', 'Fraunces', 'Playfair Display', 'Merriweather', 'Lora', 'Roboto Slab', 'Bitter', 'Montserrat', 'Poppins', 'Baloo 2'];
export const BODY_FONTS = ['Inter', 'Plus Jakarta Sans', 'Nunito', 'Lato', 'Source Sans 3', 'Poppins', 'Montserrat', 'Merriweather'];

export const DEFAULT_DESIGN: SiteDesign = {
  v: 3,
  cardStyle: 'plano',
  // Paleta «Parque»: verde de los letreros + naranja del Dr. Moi + neutros (contrastes AA).
  colors: {
    heading: '#17623f', text: '#1f2933', button: '#e8731c', calendar: '#fdddc3',
    accent: '#b4530f', dark: '#1f2933', background: '#f3f5f2', marquee: '#8e1d2c', gold: '#f2bd45',
  },
  fonts: { heading: 'Source Serif 4', body: 'Inter' },
  radius: 'redondo',
  home: {
    logo: 'Campus LEAF',
    badge: 'Generación 2026–2030 · Escuela Normal Superior «Profesor Moisés Sáenz Garza»',
    title: 'La física se vuelve una aventura',
    description: 'Diseñar y construir un entorno interactivo y lúdico basado en atracciones mecánicas y astronómicas, transformando conceptos abstractos de la física en experiencias de aprendizaje activo para la formación docente en la Escuela Normal Superior. La articulación de mecánica, álgebra, tecnologías y didáctica garantiza el desarrollo de competencias pedagógicas innovadoras para la enseñanza en educación básica.',
    sections: [{ id: 'semestres', visible: true }, { id: 'calendario', visible: true }, { id: 'biblioteca', visible: true }],
    featured: {
      show: true,
      title: 'Foro de discusión #1 — ¿Qué es lo que nos mueve?',
      text: '29 de noviembre, 09:00. El primer foro de la generación.',
      linkLabel: 'Ver en el calendario',
      linkUrl: '/?calendario=1',
    },
  },
};

const HEX = /^#[0-9a-fA-F]{6}$/;
const text = (v: unknown, max: number, def: string) => (typeof v === 'string' ? v.trim().slice(0, max) : def);

/** Limpia cualquier diseño recibido: solo colores hexadecimales, tipografías de la lista y textos acotados. */
export function sanitizeDesign(input: unknown): SiteDesign {
  const d = (input && typeof input === 'object' ? input : {}) as any;
  // Los diseños guardados antes de la paleta v3 («Parque») conservan textos y secciones, pero toman los colores y letras nuevos.
  const c = d.v === 3 ? d.colors || {} : {}, f = d.v === 3 ? d.fonts || {} : {}, h = d.home || {};
  const fe = h.featured && typeof h.featured === 'object' ? h.featured : {};
  const DF = DEFAULT_DESIGN.home.featured;
  const link = typeof fe.linkUrl === 'string' && /^(https:\/\/|\/(?!\/)|#|\?)[^\s<>"']*$/.test(fe.linkUrl.trim()) ? fe.linkUrl.trim().slice(0, 300) : DF.linkUrl;
  const color = (k: keyof SiteDesign['colors']) => (typeof c[k] === 'string' && HEX.test(c[k]) ? c[k].toLowerCase() : DEFAULT_DESIGN.colors[k]);
  const ids = Object.keys(SECTION_LABEL) as SectionId[];
  const given: { id: SectionId; visible: boolean }[] = Array.isArray(h.sections)
    ? h.sections.filter((x: any) => x && ids.includes(x.id)).map((x: any) => ({ id: x.id, visible: x.visible !== false }))
    : [];
  const seen = new Set<string>();
  const sections = [...given, ...DEFAULT_DESIGN.home.sections].filter(x => (seen.has(x.id) ? false : (seen.add(x.id), true)));
  return {
    v: 3,
    cardStyle: d.v === 3 && d.cardStyle === 'estampa' ? 'estampa' : 'plano',
    colors: {
      heading: color('heading'), text: color('text'), button: color('button'), calendar: color('calendar'),
      accent: color('accent'), dark: color('dark'), background: color('background'), marquee: color('marquee'), gold: color('gold'),
    },
    fonts: {
      heading: HEADING_FONTS.includes(f.heading) ? f.heading : DEFAULT_DESIGN.fonts.heading,
      body: BODY_FONTS.includes(f.body) ? f.body : DEFAULT_DESIGN.fonts.body,
    },
    radius: d.v === 3 && (['recto', 'normal', 'redondo'] as Radius[]).includes(d.radius) ? d.radius : 'redondo',
    home: {
      logo: text(h.logo, 40, DEFAULT_DESIGN.home.logo) || DEFAULT_DESIGN.home.logo,
      badge: text(h.badge, 160, DEFAULT_DESIGN.home.badge),
      title: (d.v === 3 ? text(h.title, 160, DEFAULT_DESIGN.home.title) : DEFAULT_DESIGN.home.title) || DEFAULT_DESIGN.home.title,
      description: text(h.description, 1500, DEFAULT_DESIGN.home.description),
      sections,
      featured: {
        show: fe.show !== false,
        title: text(fe.title, 160, DF.title) || DF.title,
        text: text(fe.text, 400, DF.text),
        linkLabel: text(fe.linkLabel, 40, DF.linkLabel) || DF.linkLabel,
        linkUrl: link,
      },
    },
  };
}

/** Texto blanco o carbón sobre un botón, el que contraste más (WCAG). */
export function buttonText(bg: string) {
  const ch = (i: number) => { const v = parseInt(bg.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
  return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.0644) ? '#ffffff' : '#1f2933';
}

/** Variables CSS que reemplazan los colores, tipografías y esquinas de Tailwind en toda la página. */
export function designVariables(d: SiteDesign): Record<string, string> {
  const a = d.colors.accent, k = d.colors.dark;
  const mixW = (c: string, p: number) => `color-mix(in oklab, ${c} ${p}%, white)`;
  const mixB = (c: string, p: number) => `color-mix(in oklab, ${c} ${p}%, black)`;
  const radius = d.radius === 'recto'
    ? { lg: '0.2rem', xl: '0.25rem', '2xl': '0.3rem', '3xl': '0.4rem' }
    : d.radius === 'redondo' ? { lg: '0.75rem', xl: '1rem', '2xl': '1.5rem', '3xl': '2rem' }
      : { lg: '0.5rem', xl: '0.75rem', '2xl': '1rem', '3xl': '1.5rem' };
  const font = (name: string, fallback: string) => `'${name}', ${fallback}`;
  return {
    '--color-amber-50': mixW(a, 8), '--color-amber-100': mixW(a, 16), '--color-amber-200': mixW(a, 30), '--color-amber-300': mixW(a, 48),
    '--color-amber-600': mixW(a, 80), '--color-amber-700': mixW(a, 90), '--color-amber-800': a, '--color-amber-900': mixB(a, 78),
    '--color-stone-900': k, '--color-stone-800': mixW(k, 88), '--color-stone-950': mixB(k, 80),
    '--color-stone-50': d.colors.background, '--circus-cream': d.colors.background, '--leaf-bg': d.colors.background,
    '--color-stone-700': d.colors.text, '--color-stone-600': d.colors.text, '--color-stone-500': mixW(d.colors.text, 76),
    '--leaf-heading': d.colors.heading, '--leaf-text': d.colors.text, '--leaf-button': d.colors.button,
    '--leaf-button-hover': mixW(d.colors.button, 82), '--leaf-button-text': buttonText(d.colors.button), '--leaf-calendar': d.colors.calendar,
    '--leaf-sticker': d.cardStyle === 'estampa' ? '1' : '0',
    '--circus-red': d.colors.marquee, '--circus-gold': d.colors.gold,
    '--font-serif': font(d.fonts.heading, 'Georgia, serif'), '--leaf-font-heading': font(d.fonts.heading, 'Georgia, serif'),
    '--font-sans': font(d.fonts.body, 'system-ui, sans-serif'), '--leaf-font-body': font(d.fonts.body, 'system-ui, sans-serif'),
    '--radius-lg': radius.lg, '--radius-xl': radius.xl, '--radius-2xl': radius['2xl'], '--radius-3xl': radius['3xl'],
  };
}
