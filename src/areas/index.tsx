// Registro de las piezas propias de cada área. Un área sin registro usa las piezas
// genéricas (presentación a partir de los datos del semestre y lista de proyectos).
import React from 'react';
import type { ModuleItem, Semester } from '../types/curriculum';
import type { User } from '../lib/api';
import { CircusProjectIntro } from '../components/CircusProjectIntro';
import { ParkView } from '../components/park/ParkView';

export interface AreaContentProps {
  semester: Semester;
  user: User | null | undefined;
  onPlay: (mod: ModuleItem) => void;
}

export interface AreaParts {
  /** Presentación del área (va arriba, después del encabezado). */
  Intro?: React.FC;
  /** Recorrido principal del área (atracciones, estaciones…). */
  Content?: React.FC<AreaContentProps>;
}

export const AREA_PARTS: Record<number, AreaParts> = {
  1: {
    Intro: CircusProjectIntro,
    Content: (p) => <ParkView {...p} asSection />,
  },
  // 2: { Intro: PresentacionSemestre2, Content: RecorridoSemestre2 },
};
