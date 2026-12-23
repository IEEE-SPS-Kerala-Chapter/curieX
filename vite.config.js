import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { CURIEX } from './src/content/curiex.js';

const escapeHtml = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const contentMetaPlugin = {
  name: 'curiex-content-metadata',
  transformIndexHtml(html) {
    const replacements = {
      __CURIEX_TITLE__: CURIEX.seo.title,
      __CURIEX_DESCRIPTION__: CURIEX.seo.description,
      __CURIEX_IMAGE__: CURIEX.seo.openGraphImage,
      __CURIEX_IMAGE_ALT__: CURIEX.event.name,
    };
    return Object.entries(replacements).reduce(
      (output, [placeholder, value]) => output.replaceAll(placeholder, escapeHtml(value)),
      html
    );
  },
};

export default defineConfig({
  plugins: [react(), contentMetaPlugin],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('node_modules/lenis')) return 'vendor-lenis';
          if (id.includes('node_modules/react')) return 'vendor-react';
          return undefined;
        },
      },
    },
  },
  server: {
    port: 8080,
    open: true,
  },
});
