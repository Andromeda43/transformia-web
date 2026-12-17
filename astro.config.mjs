// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://transformia.dev',
  // Astro 7 compacta el HTML al estilo JSX por defecto y elimina el espacio entre elementos en línea
  // ("<span>hola</span> <em>mundo</em>" quedaría "holamundo"). true mantiene el comportamiento anterior.
  compressHTML: true,
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/cotizacion'),
    }),
  ],
});
