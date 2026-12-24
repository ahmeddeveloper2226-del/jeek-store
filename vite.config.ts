import tailwindcss from '@tailwindcss/vite';
import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import legacyCss from './legacy-css.mjs';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // './' keeps the site working from any host path (GitHub Pages sub-folders included).
  base: process.env.VITE_BASE || './',
  plugins: [
    react(),
    tailwindcss(),
    // A second copy of the code for old phones and Windows 7/8; new browsers never download it.
    legacy({
      targets: ['chrome >= 49', 'android >= 5', 'ios >= 10', 'safari >= 10', 'firefox >= 52', 'edge >= 15', 'samsung >= 5'],
      additionalLegacyPolyfills: [path.resolve(rootDir, 'legacy-polyfills.js')],
    }),
    legacyCss(),
    {
      // Copies src/assets into dist/ so image paths like "/src/assets/images/..." resolve in production.
      name: 'copy-unbundled-src-assets',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const distDir = path.resolve(rootDir, 'dist');
        const srcAssets = path.resolve(rootDir, 'src/assets');
        const distAssets = path.resolve(distDir, 'src/assets');
        if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
          fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
        }
      },
    },
  ],
  resolve: { alias: { '@': rootDir } },
  build: { chunkSizeWarningLimit: 1500, },
});
