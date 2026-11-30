import type { Modulo } from '../types';
import { explorandoElUniverso } from './explorando-el-universo';
import { fisicaEnMovimiento } from './fisica-en-movimiento';
import { aguamedNl } from './aguamed-nl-caudal';
import { electromagnetismo } from './electromagnetismo-ahorro-hogar';
import { espaciosFrescos } from './espacios-frescos';

// Agrega aquí cada módulo nuevo.
export const MODULOS: Modulo[] = [explorandoElUniverso, fisicaEnMovimiento, aguamedNl, electromagnetismo, espaciosFrescos];

export const getModulo = (id: string) => MODULOS.find((m) => m.id === id);

export const todasLasSesiones = (m: Modulo) => m.fases.flatMap((f) => f.sesiones);
