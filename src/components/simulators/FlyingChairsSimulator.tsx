// Equipo 2 · Sillas Voladoras — simulador 3D (public/simuladores/sillas-voladoras.html).
import React from 'react';
import { HtmlSimulator } from './HtmlSimulator';

export const FlyingChairsSimulator: React.FC = () =>
  <HtmlSimulator src="/simuladores/sillas-voladoras.html" label="🎠 Equipo 2 · Sillas Voladoras — dinámica rotacional y vectores 3D"
    title="Simulador 3D de las Sillas Voladoras: física y primera persona" allowSerial />;

