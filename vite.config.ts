import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Rewrites the classic Pillowfort bundle tag in index.html to the TypeScript
 * Vite module entrypoint during `vite dev` / `vite build`, while keeping
 * `index.html` compatible with direct static serving of `dist/bundle.js`.
 */
function rewriteEntryForVite(): Plugin {
  return {
    name: 'rewrite-entry-for-vite',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(
          /<script\s+src="dist\/bundle\.js"><\/script>/,
          '<script type="module" src="/src/main.ts"></script>',
        );
      },
    },
  };
}

/**
 * Resolves `import Phaser from 'phaser'` to the CDN-loaded global `window.Phaser`
 * so the Vite production bundle stays lean and matches index.html's pinned Phaser 4 script.
 */
function phaserGlobalAlias(): Plugin {
  const virtualId = '\0virtual:phaser-global';
  return {
    name: 'phaser-global-alias',
    enforce: 'pre',
    resolveId(id) {
      if (id === 'phaser') return virtualId;
      return null;
    },
    load(id) {
      if (id === virtualId) {
        return 'export default globalThis.Phaser;';
      }
      return null;
    },
  };
}

/**
 * Copies the game's static `assets/` directory into `dist/assets/` on build
 * so all sprites, backgrounds, fonts, and audio resolve cleanly on Vercel.
 */
function copyGameAssets(): Plugin {
  return {
    name: 'copy-game-assets',
    closeBundle() {
      const srcDir = path.resolve(process.cwd(), 'assets');
      const destDir = path.resolve(process.cwd(), 'dist/assets');
      if (fs.existsSync(srcDir)) {
        fs.cpSync(srcDir, destDir, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: 'public',
  plugins: [rewriteEntryForVite(), phaserGlobalAlias(), copyGameAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
});
