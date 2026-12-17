// src/scripts/dot-grid.ts
// Fondo del hero (spec 2026-12-17-hero-home-transformacion-design.md, §5): una cuadrícula de puntos que arranca
// levemente desordenada y se alinea cuando la animación del hero llega a "Arquitectura", reforzando la idea de
// pasar del desorden al orden. Cerca del cursor los puntos se iluminan un poco.
//
// Eficiencia: canvas 2D, sin bucle permanente. Solo se dibuja un cuadro cuando algo cambia (el orden, el cursor
// o el tamaño); en reposo no hay trabajo de CPU. Fuera de pantalla no dibuja.
// Contrato: escucha `ht:phase` { n } (lo emite hero-transform.ts): -1 vuelve al desorden, ≥ 1 ordena.
// Solo se carga en escritorio con puntero fino y sin movimiento reducido (ver HomeHero.astro).

import { gsap } from 'gsap';

const PASO = 28; // px entre puntos
const TAM = 1.5; // px de cada punto
const ALFA = 0.06; // opacidad máxima del fondo
const ALFA_CURSOR = 0.32;
const RADIO = 150; // px de influencia del cursor
const DESORDEN = 7; // px máximos de desplazamiento cuando está desordenada

export function initDotGrid(canvas: HTMLCanvasElement, hero: HTMLElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const orden = { v: 0 };
  const foco = { v: 0 };
  let w = 0;
  let h = 0;
  let cols = 0;
  let rows = 0;
  let ox = 0;
  let oy = 0;
  let offs = new Float32Array(0);
  let px = -9999;
  let py = -9999;
  let visible = true;
  let raf = 0;
  let cuadros = 0;

  const request = () => {
    if (!raf && visible) raf = requestAnimationFrame(draw);
  };

  function resize() {
    w = hero.clientWidth;
    h = hero.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / PASO) + 1;
    rows = Math.ceil(h / PASO) + 1;
    ox = (w - (cols - 1) * PASO) / 2;
    oy = (h - (rows - 1) * PASO) / 2;
    // Desplazamiento fijo de cada punto en el estado desordenado.
    offs = new Float32Array(cols * rows * 2);
    for (let i = 0; i < cols * rows; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = DESORDEN * (0.3 + 0.7 * Math.random());
      offs[i * 2] = Math.cos(a) * r;
      offs[i * 2 + 1] = Math.sin(a) * r;
    }
    request();
  }

  function draw() {
    raf = 0;
    cuadros++;
    const k = 1 - orden.v;
    const c = ctx!;
    c.clearRect(0, 0, w, h);

    c.fillStyle = `rgba(236, 236, 242, ${ALFA})`;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const i = (r * cols + col) * 2;
        c.fillRect(ox + col * PASO + offs[i] * k - TAM / 2, oy + r * PASO + offs[i + 1] * k - TAM / 2, TAM, TAM);
      }
    }

    // Brillo cerca del cursor: solo recorre los puntos dentro del radio.
    if (foco.v > 0.01) {
      const c0 = Math.max(0, Math.floor((px - RADIO - ox) / PASO));
      const c1 = Math.min(cols - 1, Math.ceil((px + RADIO - ox) / PASO));
      const r0 = Math.max(0, Math.floor((py - RADIO - oy) / PASO));
      const r1 = Math.min(rows - 1, Math.ceil((py + RADIO - oy) / PASO));
      for (let r = r0; r <= r1; r++) {
        for (let col = c0; col <= c1; col++) {
          const i = (r * cols + col) * 2;
          const x = ox + col * PASO + offs[i] * k;
          const y = oy + r * PASO + offs[i + 1] * k;
          const d = Math.hypot(x - px, y - py);
          if (d >= RADIO) continue;
          const t = 1 - d / RADIO;
          c.fillStyle = `rgba(201, 139, 255, ${(ALFA_CURSOR * t * t * foco.v).toFixed(3)})`;
          const s = TAM * (1 + 0.6 * t);
          c.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
    }
  }

  // Orden: sigue las fases de la animación del hero.
  hero.addEventListener('ht:phase', (e) => {
    const n = (e as CustomEvent<{ n: number }>).detail.n;
    if (n === -1) gsap.to(orden, { v: 0, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: request });
    else if (n >= 1) gsap.to(orden, { v: 1, duration: 1.2, ease: 'power3.inOut', overwrite: true, onUpdate: request });
  });

  // Cursor
  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
    if (foco.v < 1) gsap.to(foco, { v: 1, duration: 0.3, overwrite: true, onUpdate: request });
    request();
  });
  hero.addEventListener('pointerleave', () => {
    gsap.to(foco, { v: 0, duration: 0.45, overwrite: true, onUpdate: request });
  });

  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  }).observe(hero);

  hero.classList.add('has-dots');
  if (import.meta.env.DEV) (window as any).__dotGrid = { get cuadros() { return cuadros; }, orden, foco };
}
