// src/data/casosDeExito.ts
// Casos publicados en el sitio. `publicado: false` mantiene el caso en datos pero lo saca de todas las listas.
import type { ImageMetadata } from 'astro';
import frigorinoquiaThumb from '../assets/casos-de-exito/frigorinoquia/screenshot-reporte-beneficio-animales.png';
import teslaThumb from '../assets/casos-de-exito/tesla-gps/panel.png';

export type CaseVisual = 'screenshot' | 'formulacion' | 'marketplace' | 'sitios' | 'propuesta';

export interface CasoDeExito {
  slug: string;
  cliente: string;
  nombreCorto?: string;
  industria: string;
  tipo: string;
  relacion: 'cliente' | 'producto' | 'portafolio';
  status: 'ejecutado' | 'propuesta';
  publicado: boolean;
  featured: boolean;
  titular: string;
  dolor: string;
  solucion: string;
  resultado: string;
  metricas: { valor: string; label: string }[];
  stack: string[];
  visual: CaseVisual;
  image?: ImageMetadata;
  urlExterna?: string;
}

const todos: CasoDeExito[] = [
  {
    slug: 'frigorinoquia',
    cliente: 'Frigorinoquia',
    industria: 'Planta de beneficio animal y desposte',
    tipo: 'Trazabilidad industrial',
    relacion: 'cliente',
    status: 'ejecutado',
    publicado: true,
    featured: true,
    titular: 'Estaciones en planta, 9 portales web, una aplicación móvil de control y su sitio web, sobre una sola base de datos.',
    dolor: 'Lotes, pesos, inventario y despachos se llevaban en papel y Excel, con reportes que llegaban días tarde.',
    solucion: 'Un ecosistema completo: báscula e impresora en planta, portales en la nube, aplicación móvil de control y sitio web.',
    resultado: 'Cada animal, lote, corte y despacho trazado de punta a punta, y la planta visible desde el celular.',
    metricas: [
      { valor: '9', label: 'portales web' },
      { valor: '1', label: 'app móvil de control' },
      { valor: '1', label: 'fuente de verdad' },
    ],
    stack: ['Supabase', 'PostgreSQL', 'Cloudflare', 'Python', 'React', 'ZPL'],
    visual: 'screenshot',
    image: frigorinoquiaThumb,
  },
  {
    slug: 'tracing-colombina',
    cliente: 'Colombina Conservas',
    industria: 'Manufactura de alimentos',
    tipo: 'Trazabilidad de producción',
    relacion: 'cliente',
    status: 'ejecutado',
    publicado: true,
    featured: true,
    titular: 'La orden de producción semanal convertida en un ciclo de datos que se ve en tiempo real.',
    dolor: 'Órdenes en Excel por correo y formulación en planta sin registro de lote, peso ni bache.',
    solucion: 'Ingesta automática de la orden, captura validada en planta y tablero en vivo para gerencia.',
    resultado: 'Gerencia ve baches, fórmulas y eficiencia del turno mientras la operación ocurre.',
    metricas: [
      { valor: '4', label: 'fases conectadas' },
      { valor: 'En vivo', label: 'tablero de gerencia' },
    ],
    stack: ['Python', 'PostgreSQL', 'pandas', 'Tkinter', 'ZPL'],
    visual: 'formulacion',
  },
  {
    slug: 'feriaapp',
    cliente: 'FeriaApp',
    industria: 'Marketplace ganadero — Orinoquía',
    tipo: 'App móvil · producto propio',
    relacion: 'producto',
    status: 'ejecutado',
    publicado: true,
    featured: true,
    titular: 'Un canal formal de compraventa de ganado, pensado para fincas con poca señal.',
    dolor: 'La compraventa ocurría por contactos y llamadas, sin forma de validar confianza.',
    solucion: 'App móvil con dos roles, chat en tiempo real, reseñas y búsqueda por ubicación.',
    resultado: 'Ganaderos publican gratis y comerciantes negocian con reputación visible.',
    metricas: [
      { valor: '2', label: 'roles' },
      { valor: 'iOS + Android', label: 'un solo código' },
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'Supabase'],
    visual: 'marketplace',
    urlExterna: 'https://feria-app.com/',
  },
  {
    slug: 'portafolio-interlink',
    cliente: 'Interlink',
    industria: 'Agencia de marketing digital — Australia',
    tipo: 'Sitios web',
    relacion: 'portafolio',
    status: 'ejecutado',
    publicado: true,
    featured: false,
    titular: 'Seis sitios de producción, cada uno con identidad propia para su industria.',
    dolor: 'Clientes de nichos muy distintos que necesitaban sitios rápidos y memorables.',
    solucion: 'Una base técnica común en Astro con diseño y animación a la medida de cada marca.',
    resultado: 'Seis sitios entregados, con reservas, captura de leads y animación propia.',
    metricas: [{ valor: '6', label: 'sitios entregados' }],
    stack: ['Astro', 'TypeScript', 'GSAP', 'Supabase'],
    visual: 'sitios',
  },
  {
    slug: 'tracing-b4',
    cliente: 'Organizaciones ganaderas campesinas (ACFEC)',
    nombreCorto: 'TRACING B-4.0',
    industria: 'Trazabilidad agroalimentaria bovina',
    tipo: 'Propuesta técnica',
    relacion: 'cliente',
    status: 'propuesta',
    publicado: true,
    featured: false,
    titular: 'Arquitectura completa de trazabilidad bovina offline-first, de la finca al consumidor.',
    dolor: 'Productores campesinos fuera de la trazabilidad formal y con conectividad rural muy baja.',
    solucion: 'App de campo sin conexión, integración con SINIGAN-ICA y código QR al consumidor.',
    resultado: 'Propuesta formulada para Minciencias; no fue financiada ni ejecutada.',
    metricas: [],
    stack: ['RFID', 'Offline-first', 'API SINIGAN', 'QR'],
    visual: 'propuesta',
  },
  {
    slug: 'tesla-gps',
    cliente: 'Tesla GPS',
    industria: 'Instalación y monitoreo de GPS vehicular',
    tipo: 'Gestión operativa',
    relacion: 'cliente',
    status: 'ejecutado',
    publicado: true,
    featured: false,
    titular: 'Cada GPS con su historia: qué equipo es, en qué vehículo quedó y quién firmó.',
    dolor: 'Operación dispersa en hojas de cálculo, sin trazabilidad de dispositivos ni alertas de renovación.',
    solucion: 'Un sistema a la medida: órdenes con firma digital, inventario por IMEI, planes y cinco roles con permisos en la base de datos.',
    resultado: 'Cada cliente, vehículo, dispositivo y plan queda trazado en un solo lugar.',
    metricas: [
      { valor: '5', label: 'roles' },
      { valor: '16', label: 'módulos' },
    ],
    stack: ['React', 'TypeScript', 'Supabase', 'Cloudflare'],
    visual: 'screenshot',
    image: teslaThumb,
  },
];

export const casosDeExito = todos.filter((c) => c.publicado);
export const getCaso = (slug: string) => casosDeExito.find((c) => c.slug === slug);
