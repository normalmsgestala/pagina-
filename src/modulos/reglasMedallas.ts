// Medallas de Campus LEAF: se calculan a partir del avance guardado (no se guardan aparte).
import type { Modulo } from './types';
import { APROBATORIO } from './types';
import { estadoFases, type ProgresoModulo } from './progreso';

export interface Medalla {
  id: string;
  titulo: string;
  descripcion: string;
  icono: string;
  color: string;        // color principal de la medalla
  grupo: string;        // título del grupo en el álbum
  nivel: 'fase' | 'modulo' | 'logro';
  ganada: boolean;
  fecha?: string;
}

const ESTILO: Record<string, { icono: string; color: string }> = {
  'explorando-el-universo': { icono: '🔭', color: '#3B4FA8' },
  'fisica-en-movimiento': { icono: '🚦', color: '#C2410C' },
  'aguamed-nl-caudal': { icono: '💧', color: '#0E7490' },
  'electromagnetismo-ahorro-hogar': { icono: '🧲', color: '#B91C1C' },
  'espacios-frescos': { icono: '🌳', color: '#15803D' },
};
const OTROS = ['#7C3AED', '#A16207', '#BE185D', '#0F766E', '#4D7C0F'];
export const estiloModulo = (m: Modulo, i = 0) => ESTILO[m.id] ?? { icono: '⭐', color: OTROS[i % OTROS.length] };

const LOGRO = '#B7791F';

/** Calcula todas las medallas (ganadas y por ganar) de un usuario. */
export function calcularMedallas(modulos: Modulo[], prog: Record<string, ProgresoModulo | undefined>, registro?: string): Medalla[] {
  const out: Medalla[] = [];
  const todas = modulos.map((m) => ({ m, p: prog[m.id] }));
  let sesiones = 0, fechaPrimera: string | undefined, perfecto = false, evid = 0, evidRev = 0, empezados = 0, terminados = 0;
  const sims = new Set<string>();
  for (const { m, p } of todas) {
    if (!p) continue;
    const ses = Object.values(p.sesiones);
    const term = ses.filter((s) => s.terminada);
    sesiones += term.length;
    for (const s of term) if (s.actualizado && (!fechaPrimera || s.actualizado < fechaPrimera)) fechaPrimera = s.actualizado;
    ses.forEach((s) => s.simuladores.forEach((x) => sims.add(x)));
    if (Object.values(p.repasos).some((r) => r.mejor >= 1)) perfecto = true;
    evid += p.entregas.length; evidRev += p.entregas.filter((e) => e.estado === 'revisada').length;
    if (ses.length || Object.keys(p.repasos).length) empezados++;
    if (p.certificado) terminados++;
    void m;
  }

  // Logros generales
  const logro = (id: string, titulo: string, descripcion: string, icono: string, ganada: boolean, fecha?: string) =>
    out.push({ id, titulo, descripcion, icono, color: LOGRO, grupo: 'Logros de Campus LEAF', nivel: 'logro', ganada, fecha: ganada ? fecha : undefined });
  logro('bienvenida', 'Bienvenida', 'Creaste tu usuario en Campus LEAF.', '👋', true, registro);
  logro('primera-sesion', 'Primer paso', 'Terminaste tu primera sesión.', '👣', sesiones >= 1, fechaPrimera);
  logro('diez-sesiones', 'Constancia', 'Terminaste 10 sesiones.', '📚', sesiones >= 10);
  logro('veinticinco-sesiones', 'Gran constancia', 'Terminaste 25 sesiones.', '🏃', sesiones >= 25);
  logro('simuladores-5', 'Experimentador', 'Usaste 5 simuladores distintos.', '🧪', sims.size >= 5);
  logro('simuladores-15', 'Científico de laboratorio', 'Usaste 15 simuladores distintos.', '🔬', sims.size >= 15);
  logro('repaso-perfecto', 'Repaso perfecto', 'Sacaste 100 % en un repaso.', '🎯', perfecto);
  logro('primera-evidencia', 'Evidencia entregada', 'Subiste tu primera foto o video de evidencia.', '📸', evid >= 1);
  logro('evidencia-revisada', 'Trabajo revisado', 'Tu docente revisó una de tus evidencias.', '✅', evidRev >= 1);
  logro('explorador', 'Explorador', 'Empezaste 3 módulos distintos.', '🧭', empezados >= 3);
  logro('coleccionista', 'Coleccionista', 'Terminaste 3 módulos.', '🏅', terminados >= 3);
  logro('campus-completo', 'Campus completo', `Terminaste los ${modulos.length} módulos.`, '🏆', modulos.length > 0 && terminados >= modulos.length);

  // Medallas de cada módulo: una por fase y una por terminar el módulo
  modulos.forEach((m, i) => {
    const p = prog[m.id];
    const { icono, color } = estiloModulo(m, i);
    const ef = p ? estadoFases(m, p) : [];
    m.fases.forEach((f, k) => out.push({
      id: `${m.id}:fase${f.numero}`, titulo: `Fase ${f.numero}: ${f.nombre}`, descripcion: `Aprobaste la fase ${f.numero} (sesiones y repaso con ${Math.round(APROBATORIO * 100)} % o más).`,
      icono, color, grupo: m.titulo, nivel: 'fase', ganada: !!ef[k]?.aprobada,
    }));
    out.push({ id: `${m.id}:modulo`, titulo: 'Módulo completo', descripcion: `Terminaste «${m.titulo}» y obtuviste tu certificado.`, icono, color, grupo: m.titulo, nivel: 'modulo', ganada: !!p?.certificado, fecha: p?.certificado?.fecha });
  });
  return out;
}
