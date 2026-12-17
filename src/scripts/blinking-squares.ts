// src/scripts/blinking-squares.ts
// Fondo del hero: una grilla de cuadros que titilan por grupos, densa hacia un borde y vacía detrás del texto.
// Implementación propia en WebGL2 (un solo shader de pantalla completa), inspirada en "Blinking Squares".
//
// Interacción:
//   - El cursor enciende y sincroniza los cuadros que tiene cerca.
//   - `ht:pulse` { x, y, fuerza } (coordenadas de la ventana) lanza una onda desde ese punto: la usa el visual
//     del hero cada vez que transforma un escenario, para que fondo y visual se sientan una sola pieza.
//   - `ht:paused` { paused } detiene el titileo (botón de pausa del visual, WCAG 2.2.2).
// Rendimiento: 30 cuadros por segundo como máximo, DPR ≤ 1.5, y nada se dibuja fuera de pantalla, con la
// pestaña oculta o en pausa. Con movimiento reducido se dibuja un solo cuadro quieto.

const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uCell;
uniform vec2 uDir;
uniform vec3 uColor;
uniform vec3 uGlint;
uniform vec3 uPointer;
uniform vec4 uPulse;
out vec4 outColor;

const float SIZE = 0.57;       // lado del cuadro, como fracción de la celda
const float FADE_START = 0.30; // fracción del campo que queda vacía, desde el borde contrario
const float FADE_END = 1.0;
const float FALLOFF = 1.25;
const float MIN_B = 0.5;
const float STRENGTH = 0.92;
const float GROUPING = 0.6;
const float INTENSITY = 0.8;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 local = fract(gl_FragCoord.xy / uCell) - 0.5;
  if (max(abs(local.x), abs(local.y)) > SIZE * 0.5) { outColor = vec4(0.0); return; }

  vec2 center = (cell + 0.5) * uCell;
  vec2 uv = center / uRes;

  // Cursor y onda: encienden los cuadros cercanos, también en la zona vacía.
  float dp = distance(center, uPointer.xy);
  float r = uCell * 7.0;
  float pointer = uPointer.z * exp(-(dp * dp) / (r * r));
  float t = uTime - uPulse.z;
  float dr = distance(center, uPulse.xy);
  float w = uCell * 3.5;
  float ring = t < 0.0 ? 0.0 : uPulse.w * exp(-pow((dr - t * uRes.x * 0.55) / w, 2.0)) * exp(-t * 1.1);
  float boost = clamp(pointer + ring, 0.0, 1.0);

  // Densidad: llena hacia uDir, vacía hacia el lado contrario.
  float side = clamp(dot(uv - 0.5, uDir) + 0.5, 0.0, 1.0);
  float dens = pow(smoothstep(FADE_START, FADE_END, side), FALLOFF);
  float pick = hash(cell);
  float present = step(pick, dens + boost * 0.55);
  if (present < 0.5) { outColor = vec4(0.0); return; }

  // Titileo por grupos: los vecinos comparten fase y ritmo.
  float g = noise(cell * 0.11);
  float phase = mix(hash(cell + 7.1), g, GROUPING) * 6.2831 * 3.0;
  float speed = mix(0.7 + hash(cell + 3.3) * 0.9, 1.0, GROUPING);
  float tw = 0.5 + 0.5 * sin(uTime * 1.4 * speed + phase);
  float base = mix(MIN_B, 1.0, hash(cell + 1.7));
  float b = base * (1.0 - STRENGTH + STRENGTH * tw);
  float glint = smoothstep(0.8, 1.0, tw) * smoothstep(0.5, 0.85, g);

  b = min(1.0, b + boost * 0.9);
  glint = max(glint, boost);
  // Los cuadros que solo aparecen por el cursor o la onda se ven más tenues en el borde vacío.
  float edge = mix(0.35, 1.0, smoothstep(0.0, 0.6, side));

  vec3 col = mix(uColor, uGlint, glint);
  float a = clamp(b * INTENSITY * edge, 0.0, 1.0) * mix(0.55, 1.0, dens + boost);
  outColor = vec4(col * a, a);
}`;

interface Opciones {
  /** Borde donde los cuadros son más densos, como vector (x a la derecha, y hacia arriba). */
  direccion: () => [number, number];
  /** Lado de la celda en píxeles CSS. */
  celda: () => number;
  quieto: boolean;
}

const rgb = (v: string, fallback: [number, number, number]): [number, number, number] => {
  const n = v.split(',').map((x) => Number(x.trim()) / 255);
  return n.length === 3 && n.every((x) => !Number.isNaN(x)) ? (n as [number, number, number]) : fallback;
};

export function initBlinkingSquares(canvas: HTMLCanvasElement, host: HTMLElement, op: Opciones) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return false;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = {
    res: u('uRes'), time: u('uTime'), cell: u('uCell'), dir: u('uDir'),
    color: u('uColor'), glint: u('uGlint'), pointer: u('uPointer'), pulse: u('uPulse'),
  };

  const css = getComputedStyle(document.documentElement);
  gl.uniform3fv(U.color, rgb(css.getPropertyValue('--accent-rgb'), [0.69, 0.26, 1]));
  gl.uniform3fv(U.glint, [0.97, 0.66, 1]);

  let dpr = 1;
  let w = 0;
  let h = 0;
  let visible = true;
  let paused = false;
  let raf = 0;
  let last = 0;
  let time = 0; // segundos de animación (no avanza en pausa)
  const pointer = { x: -1e4, y: -1e4, e: 0, target: 0 };
  const pulse = { x: 0, y: 0, start: -100, fuerza: 0 };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const r = host.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width * dpr));
    h = Math.max(1, Math.round(r.height * dpr));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  };

  const draw = () => {
    gl.uniform2f(U.res, w, h);
    gl.uniform1f(U.time, time);
    gl.uniform1f(U.cell, op.celda() * dpr);
    const [dx, dy] = op.direccion();
    gl.uniform2f(U.dir, dx, dy);
    gl.uniform3f(U.pointer, pointer.x, pointer.y, pointer.e);
    gl.uniform4f(U.pulse, pulse.x, pulse.y, pulse.start, pulse.fuerza);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const running = () => visible && !paused && !document.hidden && !op.quieto;

  const frame = (now: number) => {
    raf = 0;
    if (!running()) return;
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 30) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    time += dt;
    pointer.e += (pointer.target - pointer.e) * Math.min(1, dt * 6);
    draw();
  };
  const sync = () => {
    if (running()) {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      draw(); // deja el último cuadro quieto (también el inicial con movimiento reducido)
    }
  };

  // Coordenadas del canvas (origen abajo a la izquierda, en píxeles del dispositivo).
  const toGL = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect();
    return [(cx - r.left) * dpr, (r.bottom - cy) * dpr];
  };

  if (!op.quieto) {
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      [pointer.x, pointer.y] = toGL(e.clientX, e.clientY);
      pointer.target = 0.85;
    });
    host.addEventListener('pointerleave', () => (pointer.target = 0));
    host.addEventListener('ht:pulse', (e) => {
      const d = (e as CustomEvent<{ x: number; y: number; fuerza?: number }>).detail;
      [pulse.x, pulse.y] = toGL(d.x, d.y);
      pulse.start = time;
      pulse.fuerza = d.fuerza ?? 1;
    });
  }
  host.addEventListener('ht:paused', (e) => {
    paused = (e as CustomEvent<{ paused: boolean }>).detail.paused;
    sync();
  });

  new ResizeObserver(() => {
    resize();
    draw();
  }).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(host);
  document.addEventListener('visibilitychange', sync);

  resize();
  // Arranca a mitad de un ciclo para que el primer cuadro ya tenga titileo.
  time = 3.7;
  draw();
  sync();
  host.classList.add('has-squares');
  return true;
}
