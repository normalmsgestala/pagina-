// Equipo 5 · Carritos Chocones — simulador 3D para 2 jugadores (public/simuladores/carritos-chocones.html).
import React from 'react';
import { HtmlSimulator } from './HtmlSimulator';

export const BumperCarsSimulator: React.FC = () =>
  <HtmlSimulator src="/simuladores/carritos-chocones.html" label="🚗 Equipo 5 · Carritos Chocones — momento, impulso y choques"
    title="Simulador 3D de carritos chocones para dos jugadores"
    note="Haz clic dentro del simulador antes de usar el teclado. Para dos jugadores conviene abrirlo en pantalla completa." />;
