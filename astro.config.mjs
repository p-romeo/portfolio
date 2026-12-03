import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://paulromeo.net',
  // The /31337/ page is a hidden easter egg, so it stays out of the sitemap.
  integrations: [sitemap({ filter: (page) => !page.includes('/31337') })],
});
