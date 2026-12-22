import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
// Relative asset paths so the build works from any folder (GitHub Pages project sites included).
export default defineConfig({ base: './', define: { __APP_VERSION__: JSON.stringify(version) } });
