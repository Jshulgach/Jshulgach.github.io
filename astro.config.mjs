import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  integrations: [react()],
  site: process.env.SITE_URL || 'https://jonathan.shulgach.com',
  output: 'static',
  trailingSlash: 'always',
});
