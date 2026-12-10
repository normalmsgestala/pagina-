// Serie de TikTok del Campus LEAF.
//
// Para agregar un episodio: copia un bloque de episodio, cambia n, título,
// descripción y el link de TikTok. El videoId es el número al final del link:
// https://www.tiktok.com/@campusleaf/video/7717671633070148884 → videoId "7717671633070148884"
//
// Para abrir una temporada nueva (Temporada 2 con el nuevo semestre): copia un
// bloque de temporada, cambia n y título, y pon sus episodios. La página
// muestra sola el selector de temporadas.

export interface SerieEpisode {
  /** Número del episodio dentro de su temporada. */
  n: number;
  title: string;
  subtitle: string;
  description: string;
  /** La física que enseña el episodio. */
  physics: string;
  /** Quién protagoniza el episodio. */
  guide: string;
  /** Duración como se ve en TikTok, por ejemplo "1:52". */
  duration: string;
  tiktokUrl: string;
  videoId: string;
}

export interface SerieSeason {
  n: number;
  title: string;
  description: string;
  episodes: SerieEpisode[];
}

export const SERIE_SEASONS: SerieSeason[] = [
  {
    n: 1,
    title: 'Temporada 1 · El Parque',
    description: 'El equipo construye El Parque, una atracción a la vez. Cada lunes, un episodio nuevo.',
    episodes: [
      {
        n: 1,
        title: 'La historia',
        subtitle: 'El piloto: la idea del Dr. Moi',
        description:
          'El Dr. Moi tiene una idea: construir nuestro propio parque de diversiones, donde la física se vive, se arma y se juega. Tiko hace los planos, el equipo se reúne, Pico corre con la noticia y levantan la primera vía de la Montaña Rusa. Al final, sube la lona de EL PARQUE... y Tiko advierte que tienen que pasar su prueba.',
        physics:
          'Presentación de las 5 atracciones y sus leyes: energía, movimiento circular, péndulo, astronomía y choques.',
        guide: 'Dr. Moi y Tiko',
        duration: '1:52',
        tiktokUrl: 'https://www.tiktok.com/@campusleaf/video/7717671633070148884',
        videoId: '7717671633070148884',
      },
    ],
  },
];
