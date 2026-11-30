// Datos del recorrido del Parque (1.er semestre), por tipo de simulador.
// Lo demás de cada ficha (equipo, categoría, propósitos y rúbrica) sale del currículo editable.
import type { SimulatorType } from '../types/curriculum';

export interface StationInfo {
  theme: 'energia' | 'circular' | 'oscilacion' | 'astronomia' | 'choques';
  color: string;
  phenomenon: string;
  measure: string;
  tool: string;
  formulas: string;
  /** Posición en el mapa, en % del ancho y alto. */
  left: number;
  top: number;
  statue?: boolean;
  challenge: { question: string; options: string[]; correct: number; explanation: string };
}

export const PARK_THEMES = [
  { id: 'todas', label: 'Todas' },
  { id: 'energia', label: 'Energía' },
  { id: 'circular', label: 'Movimiento circular' },
  { id: 'oscilacion', label: 'Oscilaciones' },
  { id: 'astronomia', label: 'Astronomía' },
  { id: 'choques', label: 'Choques' },
] as const;

export const STATIONS: Partial<Record<SimulatorType, StationInfo>> = {
  'roller-coaster': {
    theme: 'energia', color: '#B4530F', left: 23, top: 73,
    phenomenon: 'La energía potencial de la cima se vuelve energía cinética en la bajada; en el rizo aparecen la aceleración centrípeta y la fuerza G.',
    measure: 'Altura, velocidad, energía y fuerza G', tool: 'Sensores y Tracker',
    formulas: 'Ep = m·g·h, Ec = ½·m·v², ac = v²/R',
    challenge: {
      question: 'Sin fricción, ¿desde qué altura mínima debe salir el carrito para completar un rizo de 12 m de radio? (medida desde la base del rizo)',
      options: ['24 m', '30 m', '36 m'], correct: 1,
      explanation: 'En la cima se necesita v² ≥ g·R; con la energía, h ≥ 2.5·R = 30 m.',
    },
  },
  'flying-chairs': {
    theme: 'circular', color: '#5B3FA8', left: 23, top: 25,
    phenomenon: 'Al girar, las sillas se abren hacia afuera: la tensión de la cadena se reparte entre sostener el peso y dar la fuerza centrípeta.',
    measure: 'Velocidad angular, ángulo y tensión', tool: 'GeoGebra',
    formulas: 'Tx = T·senθ, Ty = T·cosθ, tanθ = ω²·r/g',
    challenge: {
      question: 'Si el carrusel gira a ω = 1.5 rad/s y la silla describe un círculo de 4 m de radio, ¿qué ángulo se abre la cadena?',
      options: ['Unos 25°', 'Unos 42°', 'Unos 66°'], correct: 1,
      explanation: 'tanθ = ω²·r/g = (1.5²·4)/9.81 ≈ 0.92, así que θ ≈ 42.5°.',
    },
  },
  'swinging-ship': {
    theme: 'oscilacion', color: '#0E6B5C', left: 77, top: 25,
    phenomenon: 'El barco es un péndulo gigante: oscila con un periodo que depende de su largo y se va apagando por el amortiguamiento.',
    measure: 'Ángulo, periodo y amortiguamiento', tool: 'Tracker (video-análisis)',
    formulas: 'θ(t) = θ₀·e^(−γt)·cos(ωt), T = 2π·√(L/g)',
    challenge: {
      question: 'Si el brazo del barco mide 8 m, ¿cuál es su periodo para oscilaciones pequeñas?',
      options: ['Unos 2.8 s', 'Unos 5.7 s', 'Unos 8.0 s'], correct: 1,
      explanation: 'T = 2π·√(8/9.81) ≈ 5.67 s.',
    },
  },
  'equatorial-sundial': {
    theme: 'astronomia', color: '#1D4F91', left: 50, top: 47, statue: true,
    phenomenon: 'El reloj es la estatua del director Dr. Moi en la plaza central: su brazo es el gnomon. Apunta al norte celeste, inclinado igual que la latitud, y su sombra avanza 15° cada hora porque la Tierra gira.',
    measure: 'Latitud, ángulo horario y hora solar', tool: 'Software astronómico',
    formulas: 'Inclinación del gnomon = latitud φ; 15° por hora; ecuación del tiempo',
    challenge: {
      question: 'En Monterrey (25.7° N), ¿cuántos grados se inclina el brazo del Dr. Moi y cuánto gira su sombra en 3 horas?',
      options: ['25.7° y 45°', '64.3° y 45°', '25.7° y 30°'], correct: 0,
      explanation: 'El gnomon se inclina igual que la latitud y la sombra avanza 15° por hora: 3 × 15° = 45°.',
    },
  },
  'bumper-cars': {
    theme: 'choques', color: '#8A5A00', left: 77, top: 73,
    phenomenon: 'En cada choque la cantidad de movimiento total se conserva; el cinturón alarga el tiempo del frenón y baja la fuerza sobre el pasajero.',
    measure: 'Masa, velocidad, momento e impulso', tool: 'PhET y registro de datos',
    formulas: 'p = m·v, J = F·Δt, coeficiente de restitución e',
    challenge: {
      question: 'Un carrito de 180 kg a 3 m/s choca con otro igual que está detenido y quedan pegados. ¿A qué velocidad siguen?',
      options: ['1.5 m/s', '3 m/s', '0.75 m/s'], correct: 0,
      explanation: 'Se conserva la cantidad de movimiento: 180·3 = 360·v, así que v = 1.5 m/s.',
    },
  },
};

/** Lugares libres del mapa para atracciones que se agreguen después. */
export const EXTRA_SPOTS = [{ left: 50, top: 12 }, { left: 50, top: 86 }, { left: 10, top: 50 }, { left: 90, top: 50 }];
