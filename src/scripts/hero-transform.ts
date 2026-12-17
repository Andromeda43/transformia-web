// src/scripts/hero-transform.ts
// Animación del visual del hero. La carga HeroTransform.astro con import dinámico cuando el visual entra en
// pantalla, y nunca con movimiento reducido. Por escenario:
//   Antes     → los fragmentos de desorden caen en su lugar y tiemblan
//   Cuadros   → una nube de cuadros (el mismo lenguaje del fondo) tapa el desorden y lanza una onda al fondo
//   Después   → los cuadros se apagan en barrido y la interfaz en operación se arma pieza por pieza
//   En vivo   → un pequeño cambio cada ~3 s; tras dos cambios pasa solo al siguiente escenario
// Un clic en los botones del hero detiene el avance automático. Todo se pausa fuera de pantalla, con la pestaña
// oculta o con el botón de pausa (WCAG 2.2.2), que también detiene el fondo (`ht:paused`).

import { gsap } from 'gsap';

const INTERVALO_VIVO = 3; // segundos entre cada cambio "en vivo"
const LATIDOS_POR_ESCENA = 2; // cambios "en vivo" antes de avanzar solo
const RESERVAS = ['2 huéspedes · 14 nov', '4 huéspedes · 21 nov', '1 huésped · 3 dic'];
const GLINT: [number, number, number] = [247, 168, 255];

const fmtKg = (v: number) => Math.round(v).toLocaleString('es-CO');

/** Ruido suave para agrupar cuadros en nubes, como el fondo. */
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ruido = (x: number, y: number) => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * ux;
  const b = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * ux;
  return a + (b - a) * uy;
};

interface Celda {
  x: number;
  y: number;
  cubre: number; // umbral de aparición (0–1)
  revela: number; // umbral de apagado (0–1)
  tono: number;
  fase: number;
}

/** Transición cuadro por cuadro sobre el escenario. Solo dibuja mientras corre una transición. */
function crearPixeles(canvas: HTMLCanvasElement, stage: HTMLElement) {
  const ctx = canvas.getContext('2d')!;
  const css = getComputedStyle(document.documentElement);
  const accent = css.getPropertyValue('--accent-rgb').split(',').map(Number);
  const bg = css.getPropertyValue('--bg').trim() || '#0b0b12';
  let celdas: Celda[] = [];
  let lado = 0;
  let dpr = 1;
  let semilla = 0;

  const preparar = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    lado = Math.max(12, w / 22);
    const cols = Math.ceil(w / lado);
    const rows = Math.ceil(h / lado);
    semilla += 17.3;
    celdas = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const r = hash(x + semilla, y - semilla);
        celdas.push({
          x,
          y,
          // Aparecen en nubes (ruido) con algo de azar: se siente orgánico, no una cortina.
          cubre: ruido(x * 0.28 + semilla, y * 0.28) * 0.65 + r * 0.35,
          // Se apagan en barrido diagonal: el sistema "enciende" de izquierda a derecha.
          revela: ((x / cols) * 0.7 + (y / rows) * 0.3) * 0.82 + hash(y - semilla, x) * 0.18,
          tono: ruido(x * 0.4 - semilla, y * 0.4),
          fase: r * 6.28,
        });
      }
    }
  };

  const limpiar = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const dibujar = (cubre: number, revela: number, t: number) => {
    limpiar();
    if (cubre <= 0 || revela >= 1) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = Math.max(1.5, lado * 0.16);
    for (const c of celdas) {
      const on = Math.min(1, Math.max(0, (cubre * 1.25 - c.cubre) / 0.25));
      const off = Math.min(1, Math.max(0, (revela * 1.25 - c.revela) / 0.25));
      const a = on * (1 - off);
      if (a <= 0.01) continue;
      const px = c.x * lado;
      const py = c.y * lado;
      // Fondo opaco: tapa por completo lo que hay debajo mientras cambia.
      ctx.globalAlpha = a;
      ctx.fillStyle = bg;
      ctx.fillRect(px, py, lado + 0.5, lado + 0.5);
      // Cuadro de color que titila, como el fondo del hero.
      const brillo = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 14 + c.fase));
      const g = Math.min(1, Math.max(0, c.tono - 0.45) * 1.8 * brillo);
      const r = accent[0] + (GLINT[0] - accent[0]) * g;
      const gg = accent[1] + (GLINT[1] - accent[1]) * g;
      const b = accent[2] + (GLINT[2] - accent[2]) * g;
      ctx.globalAlpha = a * (0.2 + 0.6 * brillo);
      ctx.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
      ctx.fillRect(px + gap / 2, py + gap / 2, lado - gap, lado - gap);
    }
    ctx.globalAlpha = 1;
  };

  /** Cubre, ejecuta `cambio` con todo tapado y revela. */
  const transicion = (cambio: () => void, rapidez = 1) => {
    const estado = { cubre: 0, revela: 0, t: 0 };
    const tl = gsap.timeline({
      onStart: preparar,
      onUpdate: () => dibujar(estado.cubre, estado.revela, estado.t),
      onComplete: limpiar,
      onInterrupt: limpiar,
    });
    tl.to(estado, { t: 3, duration: 1.6 * rapidez, ease: 'none' }, 0);
    tl.to(estado, { cubre: 1, duration: 0.6 * rapidez, ease: 'power1.in' }, 0);
    tl.call(cambio, [], 0.62 * rapidez);
    tl.to(estado, { revela: 1, duration: 0.8 * rapidez, ease: 'power2.inOut' }, 0.7 * rapidez);
    return tl;
  };

  return { transicion, limpiar };
}

export function initHeroTransform(root: HTMLElement, inicio = 0) {
  const stage = root.querySelector<HTMLElement>('.ht-stage')!;
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-ht-scene]'));
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-ht-pause]');
  const pixeles = crearPixeles(root.querySelector<HTMLCanvasElement>('[data-ht-pixels]')!, stage);

  let current = inicio;
  let seq: gsap.core.Timeline | null = null; // secuencia en curso
  let vivo: gsap.core.Tween | null = null; // próximo cambio "en vivo"
  let visible = true;
  let userPaused = false;
  let auto = true; // avanza solo hasta que la persona elige un escenario
  let reserva = 0;

  const running = () => visible && !document.hidden && !userPaused;

  const parts = (scene: HTMLElement) => ({
    before: scene.querySelector<HTMLElement>('[data-ht-before]')!,
    after: scene.querySelector<HTMLElement>('[data-ht-after]')!,
    frags: Array.from(scene.querySelectorAll<HTMLElement>('[data-ht-frag]')),
    ins: Array.from(scene.querySelectorAll<HTMLElement>('[data-ht-in]')),
    bars: Array.from(scene.querySelectorAll<HTMLElement>('[data-ht-bar]')),
    tagAfter: scene.querySelector<HTMLElement>('[data-ht-tag-after]'),
  });

  /** Onda en el fondo del hero desde el centro del visual. */
  const pulso = (fuerza = 1) => {
    const r = stage.getBoundingClientRect();
    root.dispatchEvent(new CustomEvent('ht:pulse', { bubbles: true, detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, fuerza } }));
  };

  /** Deja una escena en su "Antes", lista para animarse. */
  const reset = (scene: HTMLElement) => {
    const p = parts(scene);
    gsap.killTweensOf([...p.frags, p.before, p.after, ...p.ins, ...p.bars, p.tagAfter]);
    gsap.set(p.before, { autoAlpha: 1 });
    p.frags.forEach((f) => gsap.set(f, { x: 0, y: 0, scale: 1, rotation: Number(f.dataset.rot ?? 0), autoAlpha: 1 }));
    gsap.set(p.after, { autoAlpha: 0 });
    gsap.set(p.ins, { autoAlpha: 0, y: 10 });
    gsap.set(p.bars, { scaleY: 0, transformOrigin: '50% 100%' });
    if (p.tagAfter) gsap.set(p.tagAfter, { autoAlpha: 0 });
  };

  const activar = (scene: HTMLElement) => {
    scenes.forEach((s) => {
      s.classList.toggle('is-active', s === scene);
      if (s !== scene) reset(s);
    });
    reset(scene);
  };

  /** Antes → cuadros → Después → en vivo. `rapidez` < 1 la acorta. */
  const transformar = (scene: HTMLElement, rapidez: number, caer: boolean) => {
    const p = parts(scene);
    const d = (t: number) => t * rapidez;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (caer) {
      tl.from(p.frags, {
        autoAlpha: 0,
        y: () => gsap.utils.random(-50, -20),
        rotation: () => `+=${gsap.utils.random(-18, 18)}`,
        duration: d(0.5),
        ease: 'back.out(1.6)',
        stagger: d(0.09),
      });
    }
    // Un temblor breve: el desorden "pesa".
    tl.to(p.frags, { rotation: '+=3', duration: d(0.12), yoyo: true, repeat: 3, ease: 'sine.inOut', stagger: d(0.04) }, `+=${d(0.5)}`);

    tl.call(() => pulso(1));
    tl.add(
      pixeles.transicion(() => {
        gsap.set(p.before, { autoAlpha: 0 });
        gsap.set(p.after, { autoAlpha: 1 });
      }, rapidez)
    );
    // La interfaz se arma mientras los últimos cuadros se apagan.
    tl.to(p.ins, { autoAlpha: 1, y: 0, duration: d(0.4), stagger: d(0.07) }, `-=${d(0.45)}`);
    if (p.bars.length) tl.to(p.bars, { scaleY: 1, duration: d(0.6), stagger: d(0.035), ease: 'expo.out' }, '<');
    if (p.tagAfter) tl.to(p.tagAfter, { autoAlpha: 1, duration: 0.3 }, '<+=0.1');
    tl.call(() => startVivo(scene));
    return tl;
  };

  /** Un pequeño cambio en la interfaz, para que se sienta en operación. */
  const latido = (scene: HTMLElement) => {
    const kg = scene.querySelector<HTMLElement>('[data-ht-kg]');
    if (kg) {
      const o = { v: Number(kg.textContent!.replace(/\./g, '')) };
      gsap.to(o, { v: o.v + gsap.utils.random(30, 70, 1), duration: 0.8, ease: 'power2.out', onUpdate: () => void (kg.textContent = fmtKg(o.v)) });
      const bars = scene.querySelectorAll<HTMLElement>('[data-ht-bar]');
      gsap.fromTo(bars[bars.length - 1], { scaleY: 0.55 }, { scaleY: 1, duration: 0.9, ease: 'power3.out' });
    }
    const toast = scene.querySelector<HTMLElement>('[data-ht-toast]');
    const toastText = scene.querySelector<HTMLElement>('[data-ht-toast-text]');
    if (toast && toastText) {
      gsap
        .timeline()
        .to(toast, { autoAlpha: 0, y: -6, duration: 0.25, ease: 'power2.in' })
        .call(() => {
          reserva = (reserva + 1) % RESERVAS.length;
          toastText.textContent = RESERVAS[reserva];
        })
        .to(toast, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'back.out(2)' });
    }
    const sync = scene.querySelector<HTMLElement>('[data-ht-sync]');
    if (sync) gsap.to(sync, { rotation: '+=360', duration: 0.9, ease: 'power2.inOut' });
    const ok = scene.querySelector<HTMLElement>('[data-ht-ok]');
    if (ok) gsap.fromTo(ok, { scale: 1 }, { scale: 1.04, duration: 0.25, yoyo: true, repeat: 1, transformOrigin: '0% 50%' });
    pulso(0.35);
  };

  const startVivo = (scene: HTMLElement) => {
    vivo?.kill();
    let latidos = 0;
    const tick = () => {
      if (auto && latidos >= LATIDOS_POR_ESCENA) {
        vivo = null;
        // Avisa a los botones del hero y al texto accesible; el listener de abajo hace el cambio.
        root.dispatchEvent(new CustomEvent('ht:goto', { detail: { index: (current + 1) % scenes.length, auto: true } }));
        return;
      }
      latido(scene);
      latidos++;
      vivo = gsap.delayedCall(INTERVALO_VIVO, tick);
      if (!running()) vivo.pause();
    };
    vivo = gsap.delayedCall(INTERVALO_VIVO * 0.7, tick);
    if (!running()) vivo.pause();
  };

  const sync = () => {
    const run = running();
    if (run) {
      seq?.resume();
      vivo?.resume();
    } else {
      seq?.pause();
      vivo?.pause();
    }
    root.classList.toggle('is-paused', !run);
  };

  /** Arranca una secuencia respetando la pausa: con pausa del usuario salta al final, fuera de pantalla espera. */
  const play = (tl: gsap.core.Timeline) => {
    seq?.kill();
    seq = tl;
    if (userPaused) tl.progress(1);
    else if (!running()) tl.pause();
  };

  /** Cambio de escenario: los cuadros tapan el actual, aparece el "Antes" del nuevo y se transforma. */
  function goTo(index: number, automatico = false) {
    if (index === current || !scenes[index]) return;
    if (!automatico) auto = false;
    const next = scenes[index];
    current = index;
    seq?.kill();
    pixeles.limpiar();
    vivo?.kill();
    vivo = null;
    const rapidez = automatico ? 0.85 : 0.6;
    const tl = gsap.timeline();
    tl.add(pixeles.transicion(() => activar(next), rapidez * 0.8));
    tl.add(transformar(next, rapidez, false), `-=${0.2 * rapidez}`);
    play(tl);
  }

  // ---------- Arranque ----------
  root.dataset.htAnimated = '';
  activar(scenes[current]);
  play(transformar(scenes[current], 1, true).delay(0.3));

  root.addEventListener('ht:goto', (e) => {
    const d = (e as CustomEvent<{ index: number; auto?: boolean }>).detail;
    goTo(d.index, Boolean(d.auto));
  });

  if (pauseBtn) {
    pauseBtn.hidden = false;
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      const label = userPaused ? 'Reanudar animación' : 'Pausar animación';
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', label);
      pauseBtn.title = label;
      root.dispatchEvent(new CustomEvent('ht:paused', { bubbles: true, detail: { paused: userPaused } }));
      sync();
    });
  }

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      sync();
    },
    { threshold: 0.15 }
  ).observe(stage);
  document.addEventListener('visibilitychange', sync);

  if (import.meta.env.DEV) (window as any).__heroTransform = { goTo, get seq() { return seq; }, get auto() { return auto; } };
}
