// src/scripts/hero-transform.ts
// Animación del hero "La transformación" (spec 2026-12-17-hero-home-transformacion-design.md, §4).
// La carga HeroTransform.astro con import dinámico cuando el visual entra en pantalla, y nunca con
// movimiento reducido. Secuencia por escenario:
//   Antes        → los fragmentos de desorden flotan (o entran, al cambiar de escenario)
//   Diagnóstico  → una línea de escaneo los recorre y cada uno se "descifra" en un dato limpio (ScrambleText)
//   Arquitectura → se ordenan en una grilla 2 × 2 y se dibujan sus conexiones (DrawSVG)
//   Construcción → convergen al centro mientras aparece la interfaz final
//   Operación    → la interfaz queda "en vivo" con un pequeño cambio cada ~4 s
// Solo se anima transform/opacity (y el trazo SVG). Todo se pausa fuera de pantalla, con la pestaña oculta o
// con el botón de pausa (WCAG 2.2.2).

import { gsap } from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrambleTextPlugin, DrawSVGPlugin);

/** Centro de cada celda de la grilla, en % del escenario. Coincide con las líneas de [data-ht-links]. */
const CELDAS: [number, number][] = [
  [28, 28],
  [72, 28],
  [28, 66],
  [72, 66],
];
const CARACTERES = '01#%&*<>/[]';
const INTERVALO_VIVO = 4; // segundos entre cada cambio "en vivo"
const RESERVAS = ['2 huéspedes · 14 nov', '4 huéspedes · 21 nov', '1 huésped · 3 dic'];

const fmtKg = (v: number) => Math.round(v).toLocaleString('es-CO');

export function initHeroTransform(root: HTMLElement, inicio = 0) {
  const stage = root.querySelector<HTMLElement>('.ht-stage')!;
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-ht-scene]'));
  const links = Array.from(root.querySelectorAll<SVGPathElement>('[data-ht-links] path'));
  const scan = root.querySelector<HTMLElement>('[data-ht-scan]')!;
  const phases = Array.from(root.querySelectorAll<HTMLElement>('[data-ht-phase]'));
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-ht-pause]');

  let current = inicio;
  let seq: gsap.core.Timeline | null = null; // secuencia en curso
  let vivo: gsap.core.Tween | null = null; // próximo cambio "en vivo"
  let visible = true;
  let userPaused = false;
  let reserva = 0;

  const running = () => visible && !document.hidden && !userPaused;

  const parts = (scene: HTMLElement) => ({
    after: scene.querySelector<HTMLElement>('[data-ht-after]')!,
    frags: Array.from(scene.querySelectorAll<HTMLElement>('[data-ht-frag]')),
    fields: Array.from(scene.querySelectorAll<HTMLElement>('[data-ht-field]')),
    ins: Array.from(scene.querySelectorAll<HTMLElement>('[data-ht-in]')),
    bars: Array.from(scene.querySelectorAll<HTMLElement>('[data-ht-bar]')),
    tagBefore: scene.querySelector<HTMLElement>('[data-ht-tag-before]'),
    tagAfter: scene.querySelector<HTMLElement>('[data-ht-tag-after]'),
  });

  /** -1: ninguna fase; 0–2: fase en curso; 3: todo listo y "en operación". Avisa con `ht:phase` (fondo de puntos). */
  const setPhase = (n: number) => {
    phases.forEach((li, i) => {
      li.classList.toggle('is-done', i < n || n === 3);
      li.classList.toggle('is-current', i === n && n < 3);
      li.classList.toggle('is-live', n === 3 && i === phases.length - 1);
    });
    root.dispatchEvent(new CustomEvent('ht:phase', { detail: { n }, bubbles: true }));
  };

  /** Deja una escena en su estado "Antes", lista para animarse. */
  const reset = (scene: HTMLElement) => {
    const p = parts(scene);
    gsap.killTweensOf([...p.frags, ...p.fields, p.after, ...p.ins, ...p.bars, p.tagBefore, p.tagAfter]);
    p.frags.forEach((f) => {
      f.classList.remove('is-read');
      gsap.set(f, { x: 0, y: 0, scale: 1, rotation: Number(f.dataset.rot ?? 0), autoAlpha: 1 });
    });
    p.fields.forEach((el) => {
      el.textContent = '';
      gsap.set(el, { autoAlpha: 0 });
    });
    gsap.set(p.after, { autoAlpha: 0, scale: 0.94 });
    gsap.set(p.ins, { autoAlpha: 0, y: 8 });
    gsap.set(p.bars, { scaleY: 0, transformOrigin: '50% 100%' });
    if (p.tagBefore) gsap.set(p.tagBefore, { autoAlpha: 1 });
    if (p.tagAfter) gsap.set(p.tagAfter, { autoAlpha: 0 });
    gsap.set(links, { drawSVG: '0%', opacity: 1 });
    gsap.set(scan, { autoAlpha: 0, y: 0 });
  };

  /** Secuencia completa de una escena. `rapidez` < 1 la acorta (cambio de escenario). */
  const build = (scene: HTMLElement, rapidez: number, entrar: boolean) => {
    const p = parts(scene);
    const d = (t: number) => t * rapidez;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const centro = (f: HTMLElement) => [f.offsetLeft + f.offsetWidth / 2, f.offsetTop + f.offsetHeight / 2];
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Antes
    tl.call(() => setPhase(-1));
    if (entrar) {
      tl.from(p.frags, {
        autoAlpha: 0,
        x: () => gsap.utils.random(-40, 40),
        y: () => gsap.utils.random(-30, 30),
        rotation: () => `+=${gsap.utils.random(-14, 14)}`,
        duration: d(0.55),
        stagger: d(0.08),
      });
    } else {
      tl.to(p.frags, { y: '-=6', duration: 0.55, yoyo: true, repeat: 1, ease: 'sine.inOut', stagger: 0.1 });
    }

    // Diagnóstico: el escaneo baja y cada fragmento se descifra cuando la línea pasa por su centro.
    const barrido = d(1);
    tl.addLabel('scan', '+=0.1');
    tl.call(() => setPhase(0), [], 'scan');
    tl.fromTo(scan, { y: 0, autoAlpha: 0 }, { y: H, autoAlpha: 1, duration: barrido, ease: 'none' }, 'scan');
    tl.to(scan, { autoAlpha: 0, duration: 0.2 }, `scan+=${barrido - 0.15}`);
    p.frags.forEach((f, i) => {
      const field = p.fields[i];
      const at = `scan+=${(barrido * centro(f)[1]) / H}`;
      tl.call(() => f.classList.add('is-read'), [], at);
      tl.to(field, { autoAlpha: 1, duration: 0.2 }, at);
      tl.to(field, { duration: d(0.7), scrambleText: { text: field.dataset.htField ?? '', chars: CARACTERES, speed: 0.6 } }, at);
    });

    // Arquitectura: a la grilla, derechos, y se dibujan las conexiones.
    tl.addLabel('arq', `scan+=${barrido + d(0.55)}`);
    tl.call(() => setPhase(1), [], 'arq');
    if (p.tagBefore) tl.to(p.tagBefore, { autoAlpha: 0, duration: 0.3 }, 'arq');
    p.frags.forEach((f, i) => {
      const [cx, cy] = CELDAS[i % CELDAS.length];
      const [fx, fy] = centro(f);
      tl.to(
        f,
        { x: (W * cx) / 100 - fx, y: (H * cy) / 100 - fy, rotation: 0, scale: 0.85, duration: d(0.9), ease: 'power3.inOut' },
        `arq+=${d(i * 0.05)}`
      );
    });
    tl.to(links, { drawSVG: '100%', duration: d(0.6), stagger: d(0.08), ease: 'power2.out' }, `arq+=${d(0.6)}`);

    // Construcción: los datos convergen y aparece la interfaz.
    tl.addLabel('build', `arq+=${d(1.55)}`);
    tl.call(() => setPhase(2), [], 'build');
    tl.to(
      p.frags,
      {
        x: (_i: number, f: HTMLElement) => W / 2 - centro(f)[0],
        y: (_i: number, f: HTMLElement) => H / 2 - centro(f)[1],
        scale: 0.4,
        autoAlpha: 0,
        duration: d(0.6),
        ease: 'power3.in',
        stagger: d(0.04),
      },
      'build'
    );
    tl.to(links, { opacity: 0, duration: d(0.4) }, 'build');
    tl.to(p.after, { autoAlpha: 1, scale: 1, duration: d(0.75) }, `build+=${d(0.45)}`);
    tl.to(p.ins, { autoAlpha: 1, y: 0, duration: d(0.45), stagger: d(0.06) }, `build+=${d(0.75)}`);
    if (p.bars.length) tl.to(p.bars, { scaleY: 1, duration: d(0.7), stagger: d(0.04) }, `build+=${d(0.85)}`);

    // Operación
    tl.addLabel('live');
    tl.call(() => setPhase(3), [], 'live');
    if (p.tagAfter) tl.to(p.tagAfter, { autoAlpha: 1, duration: 0.3 }, 'live');
    tl.call(() => startVivo(scene), [], 'live');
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
        .to(toast, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' });
    }
    const sync = scene.querySelector<HTMLElement>('[data-ht-sync]');
    if (sync) gsap.to(sync, { rotation: '+=360', duration: 0.9, ease: 'power2.inOut' });
    const ok = scene.querySelector<HTMLElement>('[data-ht-ok]');
    if (ok) gsap.fromTo(ok, { scale: 1 }, { scale: 1.03, duration: 0.25, yoyo: true, repeat: 1, transformOrigin: '0% 50%' });
  };

  const startVivo = (scene: HTMLElement) => {
    vivo?.kill();
    const tick = () => {
      latido(scene);
      vivo = gsap.delayedCall(INTERVALO_VIVO, tick);
      if (!running()) vivo.pause();
    };
    vivo = gsap.delayedCall(INTERVALO_VIVO * 0.6, tick);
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

  function goTo(index: number) {
    if (index === current || !scenes[index]) return;
    const next = scenes[index];
    current = index;
    seq?.kill();
    vivo?.kill();
    vivo = null;

    // Sale todo lo que esté visible (con clics rápidos puede haber una escena a medio salir).
    const salientes = scenes.filter((s) => s.classList.contains('is-active'));
    const tl = gsap.timeline();
    tl.to(salientes, { autoAlpha: 0, scale: 0.98, duration: 0.3, ease: 'power2.in', overwrite: true });
    tl.call(() => {
      scenes.forEach((s) => {
        if (s === next) return;
        s.classList.remove('is-active');
        gsap.set(s, { clearProps: 'opacity,visibility,transform' });
      });
      salientes.forEach(reset);
      gsap.set(next, { clearProps: 'opacity,visibility,transform' });
      reset(next);
      next.classList.add('is-active');
    });
    // La secuencia corta se construye al llegar aquí, ya con la escena nueva medida.
    tl.call(() => {
      const short = build(next, 0.55, true);
      seq = short;
      if (userPaused) short.progress(1);
      else if (!running()) short.pause();
    });
    play(tl);
  }

  // ---------- Arranque ----------
  root.dataset.htAnimated = '';
  scenes.forEach((s, i) => s.classList.toggle('is-active', i === current));
  scenes.forEach(reset);
  setPhase(-1);
  play(build(scenes[current], 1, false).delay(0.4));

  root.addEventListener('ht:goto', (e) => goTo((e as CustomEvent<{ index: number }>).detail.index));

  if (pauseBtn) {
    pauseBtn.hidden = false;
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      const label = userPaused ? 'Reanudar animación' : 'Pausar animación';
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', label);
      pauseBtn.title = label;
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

  if (import.meta.env.DEV) (window as any).__heroTransform = { goTo, get seq() { return seq; } };
}
