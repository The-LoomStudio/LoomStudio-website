import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import siteSearch from './src/integrations/site-search.ts';

const astroCmd = process.argv.find((arg) => arg === 'build' || arg === 'check' || arg === 'preview') ?? 'dev';

const astroStyleHmrSync = {
  name: 'astro-style-hmr-sync',
  apply: 'serve',
  handleHotUpdate({ file, server }) {
    if (!file.endsWith('.astro')) return;
    const prefix = `${file}?astro&type=style`;
    for (const [id, mod] of server.moduleGraph.idToModuleMap) {
      if (id.startsWith(prefix)) {
        server.moduleGraph.invalidateModule(mod);
      }
    }
  },
};

export default defineConfig({
  site: 'https://loomstudio.pages.dev',
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    react(),
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        if (pathname.endsWith('.md') || pathname.endsWith('.txt') || pathname.endsWith('.zip')) return false;
        if (pathname.startsWith('/google') && pathname.endsWith('.html')) return false;
        if (/^\/(?:(?:en|ja|ko)\/)?showcase\/?$/.test(pathname)) return false;
        return true;
      },
    }),
    siteSearch(),
  ],
  vite: {
    // Keep dev / check / build / preview Vite caches isolated so concurrent runs never corrupt dev HMR.
    cacheDir: `node_modules/.vite-${astroCmd}`,
    plugins: [astroStyleHmrSync],
  },
});
