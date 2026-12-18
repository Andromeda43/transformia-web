# Hero solo texto con Gradient ASCII — plan de trabajo

Fecha: 2026-12-17 · Reemplaza el hero de cuadros que titilan (commit `2833efc`), que Andrés descartó.

## Objetivo

El hero es **únicamente texto** sobre el fondo [Gradient ASCII](https://reactbits.dev/backgrounds/gradient-ascii?colors=7c3aed,f43f5e,7c3aed,ec4899) con los colores `#7c3aed, #f43f5e, #7c3aed, #ec4899`. Sin visual a la derecha, sin selector de casos, sin panel. Directo, conciso, claro y llamativo.

## Lo que encontré

- **Gradient ASCII es gratis, no es Pro.** Es un solo componente de 884 líneas, más un CSS de 15.
  - Usa WebGL para el degradado y un canvas 2D para los caracteres.
  - De React solo usa `useEffect` y `useRef`, así que se puede pasar a TypeScript sin React. No hace falta meter React en el sitio, que pesaría unos 45 KB.
  - Ya incluye IntersectionObserver, respeta `prefers-reduced-motion` y espera a que cargue la fuente.
- **Opciones que usaré:**
  - Forma: `shape: 'horizon'` (luz que sube desde una curva oscura), o `rise`, que sale desde abajo.
  - Caracteres: `' =+xX0S8#@'`.
  - Por defecto: `density 0.8`, `glow 0.2`, `flicker 0.2`, `grain 0.08`.
  - Al pasar el cursor, los caracteres se revuelven (`mouseInteraction`); al hacer clic, sale una onda (`clickEffect: 'wave'`).
  - Al cargar, la luz entra y los caracteres se "decodifican" (`intro`).
- **Licencia:** hay que confirmar la del repo de React Bits antes de copiar el código. La versión gratis suele ser MIT + Commons Clause, que permite usarlo en un sitio propio pero no revender el componente. En el archivo portado dejo la atribución.

## Propuesta de texto (≈ 15 palabras)

```
Convertimos tu operación en [software.]      ← H1, la última palabra rota
Apps, plataformas web e IA a la medida.       ← una línea
[Agenda un diagnóstico →]  [WhatsApp]
En operación en: Frigorinoquia · Colombina · Interlink · Vera · FeriaApp
```

- Texto centrado y abajo del centro, con la luz del degradado saliendo detrás del título.
- Detrás del texto hay un velo oscuro suave para que se pueda leer sobre los caracteres.

## Propuesta de animaciones de texto (React Bits, versión gratis)

| Opción | Componente | Qué hace en el hero | Por qué |
|---|---|---|---|
| **A · Recomendada** | **Decrypted Text** + **Rotating Text** | El H1 se descifra con los mismos caracteres del fondo (`=+xX0S8#@`) hasta quedar legible. Después, la última palabra rota: *software → apps → plataformas → IA*. | Es el mismo lenguaje ASCII del fondo, así que se ve como un solo efecto. La rotación dice todo lo que hacen sin agregar texto. |
| B | **Masked Heading** | El degradado violeta y rosa se ve *a través* de las letras del H1, que aparecen palabra por palabra. | Muy llamativo y elegante. Con poco contraste sobre el fondo ASCII puede competir con él. |
| C | **Split Flap Text** | La palabra final cambia como un tablero de aeropuerto: *SOFTWARE / APPS / IA*. | Tiene mucha personalidad y es mecánico, "de ingeniería". Va en mayúsculas y cambia el tono de la marca. |
| Complemento | **Shiny Text** | Un brillo que cruza el botón "Agenda un diagnóstico" cada pocos segundos. | Lleva la mirada al CTA sin moverlo. |

**Descartadas:** Warp, Particle, Fuzzy y Glitch Text. Son pesadas o cuestan leerlas, y el H1 tiene que leerse en menos de un segundo.

Igual que con el fondo, las animaciones se portan a TypeScript con GSAP, que ya está en el sitio, sin React.

## Fases

1. **Fondo.** Portar Gradient ASCII a `src/scripts/gradient-ascii.ts`:
   - Mismos parámetros y los colores pedidos.
   - Pausa fuera de pantalla y con la pestaña oculta.
   - Con movimiento reducido queda una imagen quieta.
   - En móvil, celdas más grandes y DPR ≤ 1.5.
2. **Hero solo texto.** Reescribir `HomeHero.astro`:
   - Centrado, a pantalla completa (`min-height: 100svh`), con el texto de arriba.
   - Quitar `HeroTransform`, los casos y el fondo de cuadros.
3. **Animación de texto.** Implementar la opción elegida (A por defecto), con versión accesible:
   - `aria-label` con la frase completa, para que los lectores de pantalla lean todo de una vez.
   - Sin movimiento, se muestra el texto final.
4. **Revisión.** Probar en 375, 768 y 1440 px, con `?sinmovimiento` y con movimiento reducido. Revisar el contraste AA del texto sobre el fondo, el peso del JS y la CPU en reposo.
5. **Limpieza y publicación.**
   - Borrar `blinking-squares.ts`, `hero-transform.ts`, `HeroTransform.astro` y `HeroDevice.astro`.
   - Decidir qué pasa con `heroEscenarios.ts` (ver decisiones).
   - Actualizar el spec y la memoria, y publicar con tu visto bueno.

## Implementado (2026-12-17)

Andrés eligió la opción **A**. Lo que quedó:

- **Fondo:** `src/scripts/gradient-ascii.ts`, el componente portado sin React y con el aviso de licencia.
  - Forma `horizon`; celdas de 18 px en escritorio y 15 px en móvil; caracteres en Space Mono; DPR máximo 1.5.
  - Con `?sinmovimiento` o movimiento reducido, se pinta una vez y queda quieto.
  - Sin WebGL2, queda un degradado CSS con los mismos colores.
  - Pesa 7,6 KB comprimido.
- **Título:** `src/scripts/hero-title.ts`, 1,4 KB comprimido.
  - Las letras arrancan como caracteres del fondo (`=+xX0S8#@`) y se descifran de izquierda a derecha en 1,3 s.
  - Luego la última palabra rota cada 2,6 s. La rotación se detiene fuera de pantalla o con la pestaña oculta.
  - Los lectores de pantalla leen "Convertimos tu operación en software a la medida." en un span oculto, y las letras animadas van con `aria-hidden`.
- **Texto:**
  - H1 "Convertimos tu operación en software." (software / apps / plataformas / IA).
  - Apoyo: "A la medida de tu empresa. Entregado funcionando."
  - Los dos botones y la franja "En operación en" (`src/data/heroPrueba.ts`).
- **Se borró:** `HeroTransform.astro`, `HeroDevice.astro`, `hero-transform.ts`, `blinking-squares.ts` y `heroEscenarios.ts`. Si se quieren recuperar los casos, quedan en el historial de git (commit `2833efc`).

## Decisiones abiertas

1. ~~Animación del título~~ → A (Decrypted + Rotating).
2. **Paleta:** `#f43f5e` y `#ec4899` meten rosa en una marca hoy violeta (`#b042ff`). ¿Se queda solo en el hero o se adopta como acento secundario del sitio? *Por ahora: solo en el hero.*
3. **Los 4 casos (Excel y papel, Pagos por WhatsApp…):** ¿pasan a una sección justo debajo del hero o se eliminan? *Por ahora: eliminados del home.*
4. **Interacción del fondo:** ¿se dejan los caracteres que se revuelven con el cursor y la onda al hacer clic, o fondo quieto con solo la animación de entrada? *Por ahora: se dejan.*
5. **Palabras que rotan** (si es A o C): ¿software / apps / plataformas / IA, u otra lista?
