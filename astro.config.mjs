import { defineConfig } from 'astro/config';
import { dvPunctIntegration } from './src/plugins/dv-punct.mjs';

export default defineConfig({
  site: 'https://afaal.net',
  trailingSlash: 'always',
  integrations: [dvPunctIntegration()],
});
