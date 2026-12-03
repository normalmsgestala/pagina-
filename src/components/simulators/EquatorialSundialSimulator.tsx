// Equipo 4 · El Reloj Ecuatorial — simulador 3D con el Dr. Moi (public/simuladores/reloj-solar.html).
import React from 'react';
import { HtmlSimulator } from './HtmlSimulator';

export const EquatorialSundialSimulator: React.FC = () =>
  <HtmlSimulator src="/simuladores/reloj-solar.html" label="☀️ Equipo 4 · El Reloj Ecuatorial — latitud, ángulo horario y estaciones"
    title="Simulador 3D del reloj de sol ecuatorial con el Dr. Moi" />;
