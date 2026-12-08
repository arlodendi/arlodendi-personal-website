// Static site for GitHub Pages: `npm run build` writes plain HTML/CSS/JS to dist/.
import { defineConfig } from 'astro/config';
import react from '@astrojs/react'; // only for Glisse's glass panels on /about

export default defineConfig({
  site: 'https://arlodendi.id',
  integrations: [react()],
});
