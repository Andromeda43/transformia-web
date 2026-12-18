# Hero del home: "De la idea a la operación", mostrado y no solo dicho

> **Reemplazado** el 2026-12-17 por [2026-12-17-hero-gradient-ascii-design.md](2026-12-17-hero-gradient-ascii-design.md): el hero ahora es solo texto sobre el fondo Gradient ASCII.


**Fecha:** 2026-12-17
**Estado:** propuesta para aprobar
**Alcance:** solo el hero del home (`src/components/home/HomeHero.astro` y su visual). El resto del home no cambia.
**Stack:** Astro + GSAP 3.15 (ya instalado). React Bits se usa como referencia de efectos y se porta a GSAP o JS sin React (ver §7).

---

## 1. Diagnóstico del hero actual

| Lo que hay hoy | Problema |
|---|---|
| H1: "Construimos el software que tu operación necesita." | Cualquier agencia de software podría firmarlo. Dice **qué categoría** vendemos, no **qué cambia** para el cliente. |
| Bajada: "Páginas web, apps móviles, IA y sistemas de gestión…" | Es una lista de entregables (outputs). El visitante tiene que traducir solo esa lista a su problema. |
| Visual: cuatro pantallas de negocios inventados (hotel, logística, veterinaria, planta) | Muestra variedad, pero muestra **el producto final**, no lo que hacemos nosotros: entender una operación desordenada y convertirla en un sistema que funciona. Además, son negocios ficticios cuando tenemos casos reales. |
| Sin prueba en el primer pantallazo | No hay ninguna señal de "esto ya lo hicimos y está funcionando". Lo primero que demuestra experiencia está varias secciones abajo. |
| El eslogan "De la idea a la operación." no aparece en el hero | Es lo que mejor describe la propuesta y no se usa donde más pesa. |

**En resumen:** el hero de hoy dice "hacemos software". El nuevo debe decir "tomamos cómo trabaja tu empresa hoy y lo dejamos funcionando en un sistema", y debe **mostrarlo** en los primeros 5 segundos.

---

## 2. Estrategia (marco UX)

### 2.1 El trabajo que nos contratan (JTBD)

- **Trabajo principal:** "Que mi operación funcione en orden y sin depender de que todo pase por mí, por Excel o por WhatsApp."
- **Trabajo emocional:** sentir control y tranquilidad; dejar de apagar incendios.
- **Trabajo social:** que la empresa se vea seria y moderna ante clientes, auditores y socios.
- **Momento de compra:** algo se rompió o ya no escala. Un error de inventario, un pago mal validado, una auditoría, un cliente grande que exige trazabilidad o crecer y no dar abasto.

### 2.2 Las cuatro fuerzas del cambio

| Fuerza | Qué siente el gerente de una PYME | Qué hace el hero al respecto |
|---|---|---|
| **Empuje** (alejarse de lo actual) | "Todo está en Excel, chats y papel; nadie sabe cuál es el archivo final." | **Mostrar ese desorden** de forma reconocible en el visual: que se vea a sí mismo. |
| **Atracción** (hacia lo nuevo) | "Quiero ver todo en un solo lugar, en vivo." | El desorden **se transforma** en un sistema en operación frente a sus ojos. |
| **Ansiedad** (miedo al cambio) | "¿Un proyecto eterno? ¿Me dejan botado? ¿Será carísimo?" | Fases visibles (Diagnóstico → Arquitectura → Construcción → Operación) + prueba real + CTA de bajo compromiso ("diagnóstico"). |
| **Hábito** (inercia) | "Así como estamos, más o menos funciona." | Copy que nombra el costo del "más o menos": reprocesos, errores, información perdida. |

El cambio pasa cuando empuje + atracción > ansiedad + hábito. El hero actual solo trabaja la atracción, y de forma genérica.

### 2.3 Contra quién competimos de verdad

- **Directos:** fábricas de software y agencias. La mayoría usa mensajes intercambiables ("transformación digital", "soluciones innovadoras"). Si nuestro hero suena igual, competimos por precio.
- **Software de estante (SaaS, ERP genéricos):** resuelven el 70 % y el 30 % restante termina otra vez en Excel. Este es el argumento de `servicios.ts → desarrollo.problema` y debe estar en el hero.
- **Competidor JTBD, el más peligroso:** **Excel + WhatsApp + papel.** Es gratis, ya lo usan y "funciona". El hero debe hacerlo **visible como enemigo**.

**Posición diferencial:** no vendemos código ni licencias. Entregamos **sistemas en operación**, diseñados alrededor del proceso real, por fases aprobadas. Somos fuertes en trazabilidad e IA aplicada, pero ese es un ejemplo, no la identidad (regla de marca).

### 2.4 Resultado que buscamos e hipótesis

> **Creemos que** mostrar la transformación de una operación desordenada en un sistema funcionando, y dejar que el visitante elija su propio dolor, **hará que** más gerentes de PYMES entiendan qué hacemos en 5 segundos y den el primer paso. **Sabremos que acertamos cuando** 5 de 7 personas en una prueba de 5 segundos describan a Transformia como "hacen software a la medida para ordenar/automatizar la operación" (hoy esperamos respuestas tipo "hacen páginas y apps"), y cuando los clics del hero en "Agenda un diagnóstico" + WhatsApp suban frente a la línea base.

**Requisito previo:** el sitio no tiene analítica instalada (no encontré gtag, Plausible, Umami ni similares). Sin línea base no podemos medir. Ver decisiones abiertas.

---

## 3. Concepto recomendado: "La transformación"

El nombre de la empresa es **Transformia**. El hero debe ser literalmente eso: **un desorden que se transforma en un sistema en operación**, siguiendo las mismas 4 fases que el cliente vivirá con nosotros.

### 3.1 Estructura

```
┌────────────────────────────────────────────────────────────────────────┐
│  [eyebrow] De la idea a la operación                                   │
│                                                                        │
│  H1  Convertimos cómo trabaja         ┌──────────────────────────────┐ │
│      tu empresa en software           │                              │ │
│      que funciona.                    │   VISUAL "LA TRANSFORMACIÓN" │ │
│                                       │   desorden → sistema         │ │
│  Bajada (2 líneas)                    │                              │ │
│                                       │  ● Diagnóstico ─ Arquitectura│ │
│  [Agenda un diagnóstico →] [WhatsApp] │    ─ Construcción ─ Operación│ │
│                                       └──────────────────────────────┘ │
│  ¿Qué te pasa hoy?                                                     │
│  (Producción en Excel) (Pagos por WhatsApp) (Nadie me encuentra)       │
│  (Mi equipo reporta por papel)                                         │
│                                                                        │
│  En operación en: Frigorinoquia · Colombina · Vera · FeriaApp · …      │
└────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Copy propuesto (tuteo)

- **Eyebrow:** `De la idea a la operación.` (el eslogan, en Space Mono, color acento)
- **H1 (recomendado):** **Convertimos cómo trabaja tu empresa en software que funciona.**
  - Alternativa A: *Del Excel y el WhatsApp a un sistema que trabaja contigo.*
  - Alternativa B: *Tu operación, convertida en software.*
- **Bajada:** Si hoy tu negocio vive entre hojas de Excel, chats y papel, lo convertimos en una plataforma web, una app, un bot o un sistema con IA, diseñado alrededor de tus procesos y entregado funcionando.
- **CTA principal:** `Agenda un diagnóstico` (se mantiene, botón magnético).
- **CTA secundario:** `Escríbenos por WhatsApp` (se mantiene).
- **Selector de dolor, título:** `¿Qué te pasa hoy?`
- **Franja de prueba:** `En operación en` + nombres o logos reales (ver decisiones abiertas sobre permisos).

> No se inventa ninguna métrica. Los números que aparezcan en el visual son datos de ejemplo dentro de una interfaz ilustrativa, igual que hoy, y nunca se presentan como resultados.

### 3.3 Los cuatro escenarios (selector de dolor)

Cada botón reproduce la transformación con otro "antes" y otro "después". Todos están basados en trabajo real y cubren tipos de software distintos (la trazabilidad es uno de cuatro, no el hilo conductor).

| Botón (dolor, en voz del cliente) | Antes (fragmentos de desorden) | Después (sistema en operación) | Evidencia real | Enlace "Ver cómo lo hacemos" |
|---|---|---|---|---|
| **Llevo la producción en Excel** | `inventario_FINAL_v3.xlsx`, celda con `#¡REF!`, planilla de papel con lotes tachados | Panel de planta: lotes, kilos, estado en vivo | Frigorinoquia, Colombina | `/servicios/desarrollo` |
| **Valido pagos de WhatsApp a mano** | Capturas de comprobantes, "¿ya llegó la plata?", lista en libreta | Bot que valida el comprobante y responde solo | Vera | `/servicios/ia` |
| **Mis clientes no me encuentran** | Tarjeta de presentación, "¿tienen página?", post de Facebook viejo | Sitio web rápido con formulario y WhatsApp | Sitios de Interlink | `/servicios/sitios-web` |
| **Mi equipo reporta por papel y llamadas** | Formato en papel, nota de voz, "llámame cuando llegues" | App móvil que funciona con poca señal | FeriaApp | `/servicios/desarrollo` |

El escenario por defecto es el primero. El orden de los botones se puede rotar si la analítica muestra que otro dolor convierte más.

---

## 4. Storyboard de la animación (GSAP)

Duración total: **≈ 4,5 s una sola vez al cargar**. Después queda "vivo" en estado de operación, con poco movimiento. Un indicador de 4 pasos debajo del visual se sincroniza con cada fase y usa los mismos nombres que `ProcessStack.astro`.

| t (s) | Fase | Qué se ve | Técnica GSAP |
|---|---|---|---|
| 0,0 – 0,8 | — | El H1 entra línea por línea (ya existe `data-split`). | `SplitText` (ya en `motion.ts`) |
| 0,3 – 1,2 | **Antes** | 5 o 6 fragmentos flotan desordenados con leve rotación y deriva: celda de Excel con error, burbuja de WhatsApp, papel, nota adhesiva, nombre de archivo. Etiqueta: `Antes`. | `gsap.from` con `rotation`/`x`/`y` aleatorios (`gsap.utils.random`) + deriva con `yoyo` |
| 1,2 – 2,0 | **Diagnóstico** | Una línea de escaneo tipo plano técnico barre el área. El texto desordenado de cada fragmento se "descifra" en un campo limpio: `#¡REF!` → `lote`, "¿ya llegó la plata?" → `pago`. | `ScrambleTextPlugin` (efecto "Decrypted Text" de React Bits, hecho con GSAP) |
| 2,0 – 3,0 | **Arquitectura** | Los fragmentos vuelan a una grilla ordenada y se dibujan las conexiones entre ellos (modelo de datos). | Tween de `x`/`y`/`rotation` calculado hacia cada celda (FLIP manual, sin el plugin `Flip`) + `DrawSVGPlugin` para las líneas |
| 3,0 – 4,2 | **Construcción → Operación** | Los nodos se convierten en la interfaz final del escenario. Aparece `● en vivo` y arrancan contadores de ejemplo. Etiqueta: `En operación`. | Convergencia al centro + fundido cruzado; contador propio en el idle del panel |
| 4,2 → | **Idle** | Una fila se actualiza cada ~4 s y un punto pulsa. Se pausa fuera de pantalla. | `ScrollTrigger` con `onToggle` para pausar/reanudar la línea de tiempo |

**Al hacer clic en un botón de dolor:** el sistema actual se "desarma" en 0,4 s hacia los fragmentos del nuevo escenario y se repite la secuencia (versión corta, ≈ 2,5 s). Si el usuario hace clic durante la animación, se cancela con `timeline.progress(1)` y se arranca la nueva. No hay colas.

**Por qué no un hero fijo que avanza con el scroll:** obliga a hacer scroll para entender el mensaje y castiga a quien solo quiere bajar. La transformación debe entenderse sin tocar nada. El scroll sigue siendo libre.

---

## 5. Plano de fondo

Se reemplaza la grilla estática `.blueprint` por una **cuadrícula de puntos que se ordena**. Al inicio los puntos están levemente desalineados (ruido). Al llegar a la fase *Arquitectura* se alinean en la grilla, reforzando la metáfora de pasar del desorden al orden. Cerca del cursor, los puntos se iluminan un poco (solo con puntero fino).

- Referencia: **Dot Grid** de React Bits.
- Implementación: un `<canvas>` 2D propio (sin WebGL ni React), dibujado solo mientras haya cambios y detenido en idle. Densidad baja (paso de ~28 px) y opacidad máxima del 6 % para no competir con el texto.

---

## 6. Responsive, accesibilidad y movimiento reducido

### Móvil (≤ 768 px)
- Orden: eyebrow → H1 → bajada → CTAs → visual → botones de dolor → prueba.
- **Los CTAs deben quedar visibles sin hacer scroll a 375 × 667.** El visual baja y se limita a `aspect-ratio: 4/3`.
- Animación simplificada: 3 fragmentos (no 6), sin la fase de conexiones y sin canvas de puntos (queda la grilla estática).
- Botones de dolor en carrusel horizontal con `scroll-snap`, objetivo táctil ≥ 44 px.

### Accesibilidad (WCAG 2.2 AA)
- El visual es decorativo (`aria-hidden="true"`) y va acompañado de un texto oculto visualmente que describe el escenario activo ("Ejemplo: producción llevada en Excel convertida en un panel de planta en vivo").
- Los botones de dolor son `<button aria-pressed>` dentro de un `role="group"` con etiqueta, como las pestañas actuales.
- **2.2.2 Pausar, detener, ocultar:** el estado idle se mueve por más de 5 s, así que lleva un botón de pausa visible (ícono + tooltip "Pausar animación").
- Foco visible en todos los controles. Contraste ≥ 4,5:1 en etiquetas pequeñas.

### Movimiento reducido (`prefers-reduced-motion` y `?sinmovimiento`)
- Sin secuencia: se muestra un **"Antes | Después" estático lado a lado** del escenario activo.
- Los botones de dolor siguen funcionando: cambian el contenido con un fundido de opacidad.
- Sin JS: se ve el mismo "Antes | Después" del primer escenario (decidido en la fase 2: explica mejor la propuesta que el "Después" solo).

---

## 7. Implementación técnica

### 7.1 GSAP como base y React Bits como referencia

El sitio es Astro **sin React**. Agregar `@astrojs/react` solo para el hero carga React + ReactDOM en la ruta más importante del sitio. **Recomendación: no agregar React.** Los efectos de React Bits que nos sirven se portan a GSAP o canvas:

| Efecto React Bits (referencia) | Uso en el hero | Cómo lo hacemos aquí |
|---|---|---|
| Decrypted Text / Scrambled Text | Desorden → campos limpios (Diagnóstico) | `ScrambleTextPlugin` de GSAP |
| Dot Grid | Fondo que se ordena | Canvas 2D propio |
| Rotating Text | (Opcional) palabra del H1 que cambia según el escenario | El `data-rotate` que ya existe en `motion.ts` |
| Magnet | CTA principal | El `data-magnetic` que ya existe |
| Logo Loop | Franja de prueba, si crece a más de 6 nombres | El patrón de `StackMarquee.astro` |

Plugins de GSAP nuevos: **`ScrambleTextPlugin` y `DrawSVGPlugin`** (en la fase 3 el movimiento a la grilla se resolvió con tweens de transform, sin `Flip`). El módulo `hero-transform.ts` pesa ~8 KB gzip y se descarga solo cuando el visual entra en pantalla. Ya están en `node_modules/gsap` y desde GSAP 3.13 son gratuitos, igual que el `SplitText` que ya usamos. Si se copia código de React Bits, hay que revisar antes su licencia.

### 7.2 Archivos

| Archivo | Cambio |
|---|---|
| `src/components/home/HomeHero.astro` | Nueva estructura: eyebrow, H1, bajada, CTAs, selector de dolor y franja de prueba. |
| `src/components/home/HeroTransform.astro` (nuevo) | Visual: fragmentos, grilla, 4 interfaces finales, indicador de fases y botón de pausa. Reemplaza a `HeroDevice.astro`, que se borra cuando el nuevo esté aprobado. |
| `src/scripts/hero-transform.ts` (nuevo) | Línea de tiempo por escenario, cambio de escenario y pausa fuera de pantalla. Se carga **solo en el home** con import dinámico cuando el visual entra en pantalla. |
| `src/scripts/dot-grid.ts` (nuevo) | Canvas de puntos (solo escritorio, puntero fino). |
| `src/data/heroEscenarios.ts` (nuevo) | Los 4 escenarios: dolor, fragmentos "antes", interfaz "después", servicio enlazado y caso. Todo el contenido sale de aquí (convención de `src/data/*.ts`). |

### 7.3 Presupuesto de rendimiento

- **LCP = el H1** (texto, no el visual). El visual nunca retrasa el H1.
- **CLS = 0:** el contenedor del visual reserva su espacio con `aspect-ratio` desde el HTML.
- Solo se anima `transform` y `opacity` (más `stroke-dashoffset` en las líneas SVG). Nada de `filter: blur` animado.
- JS nuevo del hero: objetivo **< 25 KB gzip** (script del hero + los 3 plugins), cargado después del primer pintado.
- Todo se pausa con `ScrollTrigger` cuando el hero sale de pantalla y con `visibilitychange` cuando la pestaña está oculta.
- Revisar en el panel del navegador con `?sinmovimiento`, como ya se hace.

---

## 8. Conceptos alternativos que descarté

| Concepto | Idea | Por qué no es el recomendado |
|---|---|---|
| **B. "Dime qué necesitas"** | Un campo tipo chat donde el visitante escribe su problema y la IA "arma" el sistema. | Muy llamativo, pero exige backend, cuesta por uso y una mala respuesta en el hero es un riesgo de marca. Mejor como herramienta aparte (por ejemplo, en `/cotizacion`). |
| **C. "Mapa vivo"** | Grafo de nodos (bodega, ventas, campo, gerencia) con pulsos de datos entre ellos, estilo Threads o Beams. | Bonito pero abstracto: no muestra el "antes" y el visitante no se reconoce en él. Quedó como inspiración para la fase *Arquitectura*. |
| **D. Mantener el dispositivo actual con casos reales** | Cambiar los 4 negocios ficticios por los 4 escenarios reales. | Es la opción más barata, pero sigue mostrando solo el resultado y no la transformación. Sirve como plan B si el tiempo es corto. |

---

## 9. Validación antes y después de publicar

1. **Antes de construir (1 día):** prueba de 5 segundos con un prototipo estático (captura del estado "Después" + H1) con 5 a 7 empresarios o gerentes de PYMES de la región. Pregunta: "¿Qué hace esta empresa y para quién?". Criterio de éxito: 5 de 7 lo describen como "software a la medida para ordenar o automatizar la operación".
2. **Prototipo animado (opcional):** misma prueba, pero preguntando "¿cuál de estos problemas se parece al tuyo?" para validar los 4 dolores y su redacción.
3. **Después de publicar (4 semanas):**
   - Tasa de clic del hero (diagnóstico + WhatsApp) / visitas al home.
   - % de visitas que usan el selector de dolor y cuál eligen. Esto nos dice qué dolor pesa más en el mercado.
   - Clics de "Ver cómo lo hacemos" hacia `/servicios/*`.
   - Core Web Vitals del home: LCP < 2,5 s y CLS < 0,1 en móvil.

---

## 10. Fases de trabajo

| Fase | Entregable | Revisión |
|---|---|---|
| 1. Copy y estructura | H1, bajada, selector y franja con el visual actual de marcador | Prueba de 5 segundos + revisión a 1440 y 375 px |
| 2. Visual "Después" estático | 4 interfaces finales + versión de movimiento reducido | Visual, contraste y CLS |
| 3. Animación | Línea de tiempo GSAP, cambio de escenario y pausa | Rendimiento (Performance panel), teclado y lector de pantalla |
| 4. Fondo de puntos | Canvas que se ordena | Que no haya trabajo de CPU en idle |
| 5. Medición | Analítica + eventos del hero | Línea base durante 4 semanas |

---

## Fase 5: analítica (implementada)

- **Herramienta:** Cloudflare Web Analytics (decisión de 2026-12-17). El dominio ya pasa por Cloudflare, pero la inyección automática no llegó a salir, así que se usa la instalación con fragmento JS: el token está en `analitica.cloudflareToken` (`src/data/site.ts`) y el beacon se carga solo en el build de producción.
- **Qué mide:** visitas, páginas, referentes, países, dispositivos y Core Web Vitals (LCP, INP, CLS) por página. Con esto se cubren la línea base de visitas al home y la métrica de rendimiento de §9.
- **Qué NO mide:** eventos propios. Los clics del hero (CTA, WhatsApp, selector) no se ven en Web Analytics. Quedaron declarados con `data-track` y `src/scripts/track.ts` los envía a **Cloudflare Zaraz** (`zaraz.track`) si se activa en el dominio; si no, no hacen nada.
- **Eventos declarados:** `hero_diagnostico`, `hero_whatsapp`, `hero_dolor { dolor }`, `hero_ver_servicio { dolor, servicio }`, `hero_prueba { caso }`, `hero_pausa`.
- **Mientras no haya eventos:** Web Analytics no muestra de qué página interna llegó cada visita, así que la aproximación es comparar por semana las visitas a `/contacto` con las del home.
- **Privacidad:** se agregó la sección "Analítica del sitio" en `/privacidad`. Sigue pendiente la revisión legal profesional de esa página.

## Rediseño: cuadros que titilan, menos texto (2026-12-17)

Andrés pidió el fondo "Blinking Squares" de React Bits Pro, animaciones menos genéricas y un hero más directo. Esto reemplaza partes de las fases 1, 3 y 4:

- **Texto:** se quitaron el eyebrow, el párrafo largo, el título "¿Qué te pasa hoy?", la respuesta "Lo convertimos en… Ya funciona en…" y las cuatro fases con nombre (Diagnóstico, Arquitectura…).
  - H1: "Convertimos tu operación en software."
  - Una línea de apoyo: "Apps, plataformas web e IA a la medida. Entregadas funcionando."
  - Botones de caso de 2 o 3 palabras (`dolor`) y una etiqueta de resultado bajo el visual (`resultado`), que enlaza al servicio.
- **Fondo:** `src/scripts/blinking-squares.ts`, implementación propia en WebGL2 inspirada en el componente; no usa su código.
  - Cuadros densos hacia el visual, vacíos detrás del texto, titileo por grupos.
  - El cursor enciende los cuadros cercanos.
  - Corre a 30 fps como máximo y se detiene fuera de pantalla, con la pestaña oculta o con la pausa.
  - Con movimiento reducido queda un cuadro quieto. Reemplaza el fondo de puntos de la fase 4 (`dot-grid.ts`, eliminado).
- **Título:** cada palabra la destapa un bloque morado que pasa, y al final queda un cursor cuadrado que titila.
- **Visual** (`hero-transform.ts`):
  1. Los fragmentos caen y tiemblan.
  2. Una nube de cuadros (2D canvas, mismo lenguaje del fondo) los tapa y lanza una onda al fondo (`ht:pulse`).
  3. Los cuadros se apagan en barrido y la interfaz se arma pieza por pieza.
  4. Tras dos "latidos" en vivo, pasa solo al siguiente caso.
  - Un clic en un caso detiene el avance automático.
  - Ya no hay escaneo, SVG de conexiones ni ScrambleText/DrawSVG.

## Decisiones abiertas

1. **H1:** ¿te quedas con "Convertimos cómo trabaja tu empresa en software que funciona." o prefieres una de las alternativas?
2. **Franja de prueba:** ¿podemos mostrar los **nombres** o **logos** de Frigorinoquia y Colombina en el hero? Ya aparecen como casos en el sitio, pero un logo en el primer pantallazo implica más respaldo y conviene tener su permiso.
3. ~~**Analítica:**~~ resuelta: Cloudflare Web Analytics (ver Fase 5). Queda abierto si se activa Zaraz para los eventos del hero.
4. **Escenarios:** ¿estás de acuerdo con los 4 dolores? ¿Cambiarías alguno por otro más frecuente en tus conversaciones comerciales (por ejemplo, integraciones entre sistemas o bases de datos)?
5. **Alcance:** ¿lo hacemos completo (fases 1 a 5) o arrancamos con el plan B (concepto D) y dejamos la animación para después?
