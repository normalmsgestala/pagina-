// Banco de retos de física de la semana (Inicio). Rota solo cada lunes.
// Cada reto sale de una atracción del Parque del 1.er semestre (moduleId = proyecto del equipo).

export interface WeeklyChallenge {
  moduleId: string;
  attraction: string;
  question: string;
  answer: string;
  explanation: string;
}

export const WEEKLY_CHALLENGES: WeeklyChallenge[] = [
  {
    moduleId: 'sem1-eq1', attraction: 'La Montaña Rusa',
    question: 'Sin fricción, ¿desde qué altura mínima debe salir el carrito para completar un rizo de 12 m de radio? Mide la altura desde la base del rizo.',
    answer: 'h = 30 m.',
    explanation: 'En la cima del rizo se necesita v² ≥ g·R. Con la energía, m·g·h = m·g·2R + ½·m·v², así que h ≥ 2.5·R = 30 m.',
  },
  {
    moduleId: 'sem1-eq2', attraction: 'Sillas Voladoras',
    question: 'Si el carrusel gira a ω = 1.5 rad/s y la silla describe un círculo de 4 m de radio, ¿qué ángulo se abre la cadena?',
    answer: 'θ ≈ 42.5°.',
    explanation: 'tanθ = ω²·r/g = (1.5²·4)/9.81 ≈ 0.92, y θ = arctan(0.92) ≈ 42.5°.',
  },
  {
    moduleId: 'sem1-eq3', attraction: 'El Barco de Vaivén',
    question: 'Si el brazo del barco mide 8 m, ¿cuál es su periodo para oscilaciones pequeñas?',
    answer: 'T ≈ 5.7 s.',
    explanation: 'T = 2π·√(L/g) = 2π·√(8/9.81) ≈ 5.67 s.',
  },
  {
    moduleId: 'sem1-eq4', attraction: 'El Reloj Ecuatorial',
    question: 'En Monterrey (25.7° N), ¿cuántos grados se inclina el gnomon y cuánto gira la sombra en 3 horas?',
    answer: '25.7° y 45°.',
    explanation: 'El gnomon se inclina igual que la latitud y la sombra avanza 15° por hora: 3 × 15° = 45°.',
  },
  {
    moduleId: 'sem1-eq5', attraction: 'Carritos Chocones',
    question: 'Un carrito de 180 kg a 3 m/s choca con otro igual que está detenido y quedan pegados. ¿A qué velocidad siguen?',
    answer: 'v = 1.5 m/s.',
    explanation: 'Se conserva la cantidad de movimiento: 180·3 + 180·0 = 360·v, así que v = 1.5 m/s.',
  },
  {
    moduleId: 'sem1-eq1', attraction: 'La Montaña Rusa',
    question: 'Sin fricción, ¿a qué velocidad llega el carrito al pie de una bajada de 20 m si sale casi en reposo?',
    answer: 'v ≈ 19.8 m/s (unos 71 km/h).',
    explanation: 'La energía potencial se vuelve cinética: m·g·h = ½·m·v², así que v = √(2·g·h) = √(2·9.81·20) ≈ 19.8 m/s.',
  },
  {
    moduleId: 'sem1-eq2', attraction: 'Sillas Voladoras',
    question: 'Si el carrusel da una vuelta completa cada 6 s, ¿cuál es su velocidad angular?',
    answer: 'ω ≈ 1.05 rad/s.',
    explanation: 'ω = 2π/T = 2π/6 ≈ 1.05 rad/s.',
  },
  {
    moduleId: 'sem1-eq3', attraction: 'El Barco de Vaivén',
    question: 'Si el brazo del barco fuera cuatro veces más largo, ¿qué le pasaría al periodo?',
    answer: 'Se duplica.',
    explanation: 'T = 2π·√(L/g): al multiplicar L por 4, la raíz se multiplica por √4 = 2.',
  },
  {
    moduleId: 'sem1-eq4', attraction: 'El Reloj Ecuatorial',
    question: 'Al mediodía solar la sombra marca las 12. Si después gira 15° hacia la tarde, ¿qué hora solar marca?',
    answer: 'Las 13:00 de hora solar.',
    explanation: 'La Tierra gira 360° en 24 h: 15° equivalen a una hora.',
  },
  {
    moduleId: 'sem1-eq5', attraction: 'Carritos Chocones',
    question: 'Un carrito de 180 kg va a 3 m/s y después del choque rebota a 1.5 m/s en sentido contrario. ¿Qué impulso recibió?',
    answer: 'J = 810 N·s (en sentido contrario al movimiento inicial).',
    explanation: 'J = m·Δv = 180·(−1.5 − 3) = −810 N·s.',
  },
];

/** Número de semana ISO (las semanas empiezan en lunes). */
export function isoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function challengeOfTheWeek(date = new Date()) {
  const week = isoWeek(date);
  return { week, challenge: WEEKLY_CHALLENGES[week % WEEKLY_CHALLENGES.length] };
}
