// src/data/heroEscenarios.ts
// Los cuatro dolores del selector "¿Qué te pasa hoy?" del hero del home.
// Cada uno nace de trabajo real (ver `evidencia`) y enlaza al servicio que lo resuelve.
// `pantalla` es el índice de la pantalla de HeroDevice que lo ilustra mientras el visual
// "La transformación" está en construcción (spec 2026-12-17-hero-home-transformacion-design.md).

export interface HeroEscenario {
  id: string;
  /** El dolor, en voz del cliente. Es el texto del botón. */
  dolor: string;
  /** En qué lo convertimos. Completa la frase "Lo convertimos en…". */
  solucion: string;
  servicio: string;
  evidencia: string;
  pantalla: 0 | 1 | 2 | 3;
}

export const heroEscenarios: HeroEscenario[] = [
  {
    id: 'produccion',
    dolor: 'Llevo la producción en Excel',
    solucion: 'un panel de planta con lotes, kilos y estado en vivo',
    servicio: '/servicios/desarrollo',
    evidencia: 'Frigorinoquia, Colombina',
    pantalla: 3,
  },
  {
    id: 'pagos',
    dolor: 'Valido pagos de WhatsApp a mano',
    solucion: 'un asistente que revisa cada comprobante y responde solo',
    servicio: '/servicios/ia',
    evidencia: 'Vera',
    pantalla: 2,
  },
  {
    id: 'visibilidad',
    dolor: 'Mis clientes no me encuentran',
    solucion: 'un sitio web rápido que recibe clientes por formulario y WhatsApp',
    servicio: '/servicios/sitios-web',
    evidencia: 'Interlink',
    pantalla: 0,
  },
  {
    id: 'campo',
    dolor: 'Mi equipo reporta por papel y llamadas',
    solucion: 'una app móvil que funciona incluso con poca señal',
    servicio: '/servicios/desarrollo',
    evidencia: 'FeriaApp',
    pantalla: 1,
  },
];

/** Franja de prueba: software nuestro que ya está funcionando. */
export const heroPrueba = [
  { nombre: 'Frigorinoquia', href: '/casos-de-exito/frigorinoquia' },
  { nombre: 'Colombina', href: '/casos-de-exito/tracing-colombina' },
  { nombre: 'Interlink', href: '/casos-de-exito/portafolio-interlink' },
  { nombre: 'Vera', href: '/productos' },
  { nombre: 'FeriaApp', href: '/casos-de-exito/feriaapp' },
];
