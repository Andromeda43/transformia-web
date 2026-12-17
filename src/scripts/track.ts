// src/scripts/track.ts
// Eventos de interacción (clics en CTAs, selector del hero…), declarados en el HTML:
//   <a data-track="hero_diagnostico">        → evento "hero_diagnostico"
//   <button data-track="hero_dolor" data-track-dolor="pagos"> → evento "hero_dolor" { dolor: "pagos" }
//
// Cloudflare Web Analytics solo mide visitas, páginas, referentes y Core Web Vitals: NO admite eventos propios.
// Por eso los eventos se envían a Cloudflare Zaraz (`zaraz.track`) si está activo en el dominio; si no, no hacen
// nada. En desarrollo se muestran en la consola para revisarlos. Nunca se envían datos personales.

declare global {
  interface Window {
    zaraz?: { track: (name: string, props?: Record<string, string>) => void };
  }
}

export function track(name: string, props: Record<string, string> = {}) {
  window.zaraz?.track(name, props);
  if (import.meta.env.DEV) console.debug('[track]', name, props);
}

document.addEventListener(
  'click',
  (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
    if (!el?.dataset.track) return;
    const props: Record<string, string> = {};
    for (const [key, value] of Object.entries(el.dataset)) {
      if (key.startsWith('track') && key !== 'track' && value) props[key.charAt(5).toLowerCase() + key.slice(6)] = value;
    }
    track(el.dataset.track, props);
  },
  { capture: true }
);
