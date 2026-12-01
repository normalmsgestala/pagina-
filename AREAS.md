# Áreas del campus (un semestre = un área)

Cada semestre de la generación LEAF 2026–2030 es un **área distinta** del campus.
El 1.er semestre es **El Parque** (Parque Temático de la Física). Los demás todavía no se definen.

Todas las áreas tienen la misma página y el mismo orden:

1. **Inicio del área** – número de semestre, nombre, una línea de qué trata, asignaturas que junta y botones a las secciones.
2. **Presentación** – imagen, elenco o video que presenta el proyecto (en El Parque: «¡Bienvenidos al Parque!»).
3. **Recorrido** – los proyectos de los equipos (en El Parque: el mapa y las atracciones).

Enlaces: `/?semestre=N` abre el área del semestre N (`/?parque=1` es el atajo del 1.º).

## Abrir un semestre nuevo (pasos)

1. **Datos del área** – en `src/areas/areas.ts` cambia la entrada del semestre:
   `name`, `fullName`, `tagline`, `color`, `itemsLabel` (por ejemplo «estaciones») y `status: 'abierta'`.
2. **Proyectos de los equipos** – desde la página, en *Modo edición*, entra al semestre y usa
   «Agregar equipo o proyecto a este semestre». Con eso ya aparece un recorrido genérico (una tarjeta por proyecto).
3. **(Opcional) Presentación y recorrido propios** – crea los componentes, por ejemplo
   `src/areas/semestre-2/Presentacion.tsx` y `src/areas/semestre-2/Recorrido.tsx`, y regístralos en
   `src/areas/index.tsx`:

   ```tsx
   2: { Intro: Presentacion, Content: (p) => <Recorrido {...p} /> },
   ```

   Si no registras nada, la página usa la presentación con los datos del semestre (título y propósito
   del proyecto integrador) y la lista genérica de proyectos.

No hace falta tocar el menú, el Inicio ni las rutas: todo se arma a partir de esa lista.
