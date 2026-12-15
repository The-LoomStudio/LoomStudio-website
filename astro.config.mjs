import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import siteSearch from './src/integrations/site-search.ts';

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
    // Check/build use production JSX; keep their optimizer cache away from the live dev server.
    cacheDir: `node_modules/.vite-${process.env.NODE_ENV === 'production' ? 'production' : 'development'}`,
  },
});
