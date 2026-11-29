import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

export default defineConfig({
  integrations: [react()],
  adapter: vercel({
    webAnalytics: {
      enabled: true,
    },
  }),
  site: process.env.SITE_URL || 'https://jonathan.shulgach.com',
  output: 'static',
  trailingSlash: 'always',
});
