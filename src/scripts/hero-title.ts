// src/scripts/hero-title.ts
// Título del hero (HomeHero.astro), inspirado en "Decrypted Text" y "Rotating Text" de React Bits:
//   1. Cada letra arranca como un carácter del fondo ASCII y se descifra de izquierda a derecha.
//   2. Luego la última palabra rota (software → apps → plataformas → IA): sus letras salen hacia arriba y
//      entran las de la siguiente, mientras el bloque ajusta su ancho.
// Solo corre con movimiento; sin él, el título se ve completo y quieto.
import { gsap } from 'gsap';

/** Los mismos caracteres del fondo (gradient-ascii.ts), sin el espacio. */
const CIFRA = '=+xX0S8#@';
const DESCIFRAR_S = 1.3;
const CAMBIO_MS = 50;
const ROTAR_CADA_S = 2.6;
/** Hex de un token de tokens.css, como [r, g, b]. */
const rgb = (token: string, porDefecto: number[]) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : porDefecto;
};
/** La palabra que rota lleva el mismo gradiente que .gradient-text (texto → acento → texto), letra por letra
 *  porque cada una se mueve sola. */
const CLARO = rgb('--text', [0xec, 0xec, 0xf2]);
const ACENTO = rgb('--accent-text', [0xc9, 0x8b, 0xff]);

const azar = () => CIFRA[Math.floor(Math.random() * CIFRA.length)];

const colorEn = (t: number) => {
  // Igual que el gradiente del sitio: claro en 10 %, acento en 55 %, claro en 95 %.
  const k = Math.max(0, 1 - Math.abs(t - 0.55) / 0.45);
  const c = CLARO.map((d, i) => Math.round(d + (ACENTO[i] - d) * k));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

/** Parte el texto en palabras que no se cortan y letras que se pueden animar. Devuelve las letras. */
function partir(el: HTMLElement, colorear = false): HTMLElement[] {
  const texto = el.textContent ?? '';
  el.textContent = '';
  const letras: HTMLElement[] = [];
  const total = texto.replace(/\s/g, '').length;
  texto.split(/(\s+)/).forEach((trozo) => {
    if (!trozo) return;
    if (/^\s+$/.test(trozo)) {
      el.append(document.createTextNode(' '));
      return;
    }
    const palabra = document.createElement('span');
    palabra.style.display = 'inline-block';
    palabra.style.whiteSpace = 'nowrap';
    [...trozo].forEach((c) => {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.textContent = c;
      ch.dataset.c = c;
      if (colorear) ch.style.color = colorEn(total > 1 ? letras.length / (total - 1) : 0);
      palabra.append(ch);
      letras.push(ch);
    });
    el.append(palabra);
  });
  return letras;
}

/** Descifra las letras en orden. `alAvanzar` recibe el progreso 0–1; la promesa se cumple al terminar. */
function descifrar(letras: HTMLElement[], alAvanzar?: (p: number) => void): Promise<void> {
  // Cada letra guarda su ancho real, para que el carácter cifrado (mono) no mueva el renglón.
  letras.forEach((ch) => {
    ch.style.width = `${ch.getBoundingClientRect().width}px`;
    ch.classList.add('is-enc');
    ch.textContent = azar();
  });
  return new Promise((listo) => {
    const inicio = performance.now();
    let ultimo = 0;
    const paso = (ahora: number) => {
      const p = Math.min(1, (ahora - inicio) / (DESCIFRAR_S * 1000));
      const hasta = Math.floor(p * letras.length);
      const cambiar = ahora - ultimo > CAMBIO_MS;
      if (cambiar) ultimo = ahora;
      letras.forEach((ch, i) => {
        if (i < hasta) {
          if (ch.classList.contains('is-enc')) {
            ch.classList.remove('is-enc');
            ch.textContent = ch.dataset.c ?? '';
          }
        } else if (cambiar) {
          ch.textContent = azar();
        }
      });
      alAvanzar?.(p);
      if (p < 1) {
        requestAnimationFrame(paso);
        return;
      }
      letras.forEach((ch) => {
        ch.classList.remove('is-enc');
        ch.textContent = ch.dataset.c ?? '';
        ch.style.width = '';
      });
      listo();
    };
    requestAnimationFrame(paso);
  });
}

export async function initHeroTitle(hero: HTMLElement, titulo: HTMLElement) {
  const palabras: string[] = JSON.parse(titulo.dataset.palabras ?? '[]');
  const rot = titulo.querySelector<HTMLElement>('[data-rot]');
  const piezas = Array.from(titulo.querySelectorAll<HTMLElement>('[data-decrypt]'));
  const apoyo = hero.querySelectorAll<HTMLElement>('[data-hero-in]');

  // Medir con la fuente real; si tarda, seguir igual.
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1200))]);

  rot?.classList.add('is-split');
  const letras = piezas.flatMap((el) => partir(el, el.classList.contains('hero-rot-word')));
  titulo.classList.add('is-ready');

  let apoyoFuera = false;
  await descifrar(letras, (p) => {
    if (p > 0.55 && !apoyoFuera) {
      apoyoFuera = true;
      gsap.fromTo(apoyo, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12 });
    }
  });

  if (!rot || palabras.length < 2) return;
  rotar(hero, rot, palabras);
}

/** La última palabra rota. Se detiene con el hero fuera de pantalla o la pestaña oculta. */
function rotar(hero: HTMLElement, rot: HTMLElement, palabras: string[]) {
  let actual = 0;
  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
  }).observe(hero);

  const siguiente = () => {
    if (!visible || document.hidden) {
      gsap.delayedCall(ROTAR_CADA_S, siguiente);
      return;
    }
    const viejo = rot.querySelector<HTMLElement>('.hero-rot-word');
    if (!viejo) return;
    actual = (actual + 1) % palabras.length;

    const nuevo = document.createElement('span');
    nuevo.className = 'hero-rot-word';
    nuevo.textContent = palabras[actual];
    const letrasNuevas = partir(nuevo, true);

    // Ancho de la palabra nueva, medido fuera del flujo.
    nuevo.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    rot.append(nuevo);
    const desde = rot.getBoundingClientRect().width;
    const hasta = nuevo.getBoundingClientRect().width;
    nuevo.style.cssText = '';
    nuevo.remove();

    const tl = gsap.timeline({ onComplete: () => void gsap.delayedCall(ROTAR_CADA_S, siguiente) });
    tl.to(viejo.querySelectorAll('.ch'), { yPercent: -110, opacity: 0, duration: 0.32, ease: 'power3.in', stagger: 0.022 });
    tl.call(() => {
      viejo.replaceWith(nuevo);
      gsap.set(letrasNuevas, { yPercent: 110, opacity: 0 });
    });
    tl.fromTo(rot, { width: desde }, { width: hasta, duration: 0.45, ease: 'power3.inOut', clearProps: 'width' }, '<-0.1');
    tl.to(letrasNuevas, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)', stagger: 0.03 }, '<0.05');
  };
  gsap.delayedCall(ROTAR_CADA_S, siguiente);
}
