// Áreas del campus: cada semestre de la generación 2026–2030 es un área distinta.
// El 1.er semestre es «El Parque». Para abrir un semestre nuevo basta con llenar su
// entrada aquí (y, si quiere su propia presentación o recorrido, registrar sus
// componentes en src/areas/index.tsx). Ver AREAS.md.

export interface CampusArea {
  semester: number;
  /** Nombre corto del área (el que sale en el menú y en las tarjetas). */
  name: string;
  /** Nombre completo para el título de la página. */
  fullName: string;
  /** Una línea que explica de qué trata el área. */
  tagline: string;
  /** 'abierta' cuando ya tiene contenido; 'por-definir' mientras el grupo lo decide. */
  status: 'abierta' | 'por-definir';
  /** Color principal del área (debe tener contraste AA sobre blanco). */
  color: string;
  /** Nombre de lo que hay dentro: «atracciones», «estaciones», «laboratorios»… */
  itemsLabel: string;
  /** Periodo aproximado, solo si ya está confirmado. */
  period?: string;
}

export const CAMPUS_AREAS: CampusArea[] = [
  {
    semester: 1, name: 'El Parque', fullName: 'Parque Temático de la Física', status: 'abierta', color: '#B4530F', itemsLabel: 'atracciones',
    tagline: 'Atracciones mecánicas y astronómicas para aprender física jugando: de la Montaña Rusa a los Carritos Chocones.',
    period: 'Otoño 2026',
  },
  ...[2, 3, 4, 5, 6, 7, 8].map((n): CampusArea => ({
    semester: n, name: `${n}.º semestre`, fullName: `Área del ${n}.º semestre`, status: 'por-definir', color: '#17623F', itemsLabel: 'proyectos',
    tagline: 'El grupo todavía no define el área de este semestre. Aquí se presentará cuando inicie.',
  })),
];

export const areaOf = (semester: number) => CAMPUS_AREAS.find(a => a.semester === semester) ?? CAMPUS_AREAS[0];
