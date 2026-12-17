// src/data/heroEscenarios.ts
// Los cuatro escenarios del hero "La transformación" (spec 2026-12-17-hero-home-transformacion-design.md).
// Cada uno nace de trabajo real (`evidencia`), enlaza al servicio que lo resuelve y define:
//   - `antes`: los fragmentos de desorden que el visitante reconoce (Excel, chats, papel…)
//   - `despues`: qué interfaz de HeroTransform lo muestra ya en operación.
// Los fragmentos se posicionan en % del área "Antes" (x/y = esquina superior izquierda, rot en grados).
// En la animación, el fragmento i se ordena en la celda i de una grilla de 2 × 2.

export type TipoFragmento = 'archivo' | 'celda' | 'chat' | 'captura' | 'papel' | 'nota' | 'tarjeta' | 'post' | 'audio';

export interface Fragmento {
  tipo: TipoFragmento;
  texto: string;
  /** El dato limpio en que se convierte durante el "Diagnóstico" (animación del hero). */
  campo: string;
  /** Mensaje enviado por el cliente (burbuja a la derecha) o texto tachado en papel. */
  variante?: 'yo' | 'tachado';
  x: number;
  y: number;
  rot: number;
}

export interface HeroEscenario {
  id: string;
  /** El dolor, en voz del cliente. Es el texto del botón. */
  dolor: string;
  /** En qué lo convertimos. Completa la frase "Lo convertimos en…". */
  solucion: string;
  /** Descripción del visual para lectores de pantalla. */
  descripcion: string;
  servicio: string;
  evidencia: string;
  despues: 'panel' | 'chat' | 'web' | 'app';
  antes: Fragmento[];
}

export const heroEscenarios: HeroEscenario[] = [
  {
    id: 'produccion',
    dolor: 'Llevo la producción en Excel',
    solucion: 'un panel de planta con lotes, kilos y estado en vivo',
    descripcion:
      'Ejemplo: una producción llevada en hojas de Excel y planillas de papel, convertida en un panel de planta con lotes, kilos y estado en vivo.',
    servicio: '/servicios/desarrollo',
    evidencia: 'Frigorinoquia, Colombina',
    despues: 'panel',
    antes: [
      { tipo: 'archivo', texto: 'inventario_FINAL_v3.xlsx', campo: 'inventario', x: 4, y: 6, rot: -4 },
      { tipo: 'celda', texto: '#¡REF!', campo: 'kilos', x: 44, y: 27, rot: 3 },
      { tipo: 'papel', texto: 'Lote 12 · 480 kg', campo: 'lote', variante: 'tachado', x: 6, y: 47, rot: -6 },
      { tipo: 'nota', texto: '¿Quién cambió la hoja?', campo: 'responsable', x: 50, y: 66, rot: 5 },
    ],
  },
  {
    id: 'pagos',
    dolor: 'Valido pagos de WhatsApp a mano',
    solucion: 'un asistente que revisa cada comprobante y responde solo',
    descripcion:
      'Ejemplo: pagos que llegan como capturas por WhatsApp y se revisan a mano, convertidos en un asistente que verifica cada comprobante y confirma el pedido.',
    servicio: '/servicios/ia',
    evidencia: 'Vera',
    despues: 'chat',
    antes: [
      { tipo: 'chat', texto: 'Ya te pagué 👇', campo: 'pago', variante: 'yo', x: 40, y: 5, rot: 3 },
      { tipo: 'captura', texto: 'IMG_2231.jpg', campo: 'comprobante', x: 6, y: 18, rot: -5 },
      { tipo: 'chat', texto: '¿Ya llegó la plata?', campo: 'estado', x: 46, y: 46, rot: -2 },
      { tipo: 'papel', texto: 'Pedido 1042 ¿pagó?', campo: 'pedido', x: 8, y: 66, rot: 4 },
    ],
  },
  {
    id: 'visibilidad',
    dolor: 'Mis clientes no me encuentran',
    solucion: 'un sitio web rápido que recibe clientes por formulario y WhatsApp',
    descripcion:
      'Ejemplo: un negocio que solo tiene tarjetas de presentación y una red social abandonada, convertido en un sitio web que recibe reservas y mensajes de WhatsApp.',
    servicio: '/servicios/sitios-web',
    evidencia: 'Interlink',
    despues: 'web',
    antes: [
      { tipo: 'tarjeta', texto: 'Hotel Llanos del Sol', campo: 'contacto', x: 5, y: 7, rot: -5 },
      { tipo: 'chat', texto: '¿Tienen página web?', campo: 'sitio web', x: 46, y: 28, rot: 3 },
      { tipo: 'post', texto: 'Publicado hace 2 años', campo: 'contenido', x: 6, y: 46, rot: 4 },
      { tipo: 'nota', texto: 'Reservas solo por llamada', campo: 'reservas', x: 50, y: 68, rot: -4 },
    ],
  },
  {
    id: 'campo',
    dolor: 'Mi equipo reporta por papel y llamadas',
    solucion: 'una app móvil que funciona incluso con poca señal',
    descripcion:
      'Ejemplo: reportes de campo en papel, notas de voz y llamadas, convertidos en una app móvil que guarda el reporte sin señal y lo sincroniza al conectarse.',
    servicio: '/servicios/desarrollo',
    evidencia: 'FeriaApp',
    despues: 'app',
    antes: [
      { tipo: 'papel', texto: 'Formato de visita #18', campo: 'reporte', x: 5, y: 6, rot: -4 },
      { tipo: 'audio', texto: '0:47', campo: 'observación', x: 48, y: 22, rot: 4 },
      { tipo: 'chat', texto: 'Llámame cuando llegues', campo: 'ubicación', x: 8, y: 50, rot: 3 },
      { tipo: 'nota', texto: 'Pasar reporte a Excel', campo: 'sincronización', x: 50, y: 66, rot: -5 },
    ],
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
