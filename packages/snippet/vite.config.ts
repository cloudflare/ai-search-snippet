import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import dts from 'vite-plugin-dts';
import { defineConfig } from 'vite-plus';

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8')
) as { version: string };

export default defineConfig({
  run: {
    tasks: {
      // Cached, because the Workers site, the demos and `check` all need it first.
      bundle: {
        command: ['tsc --noEmit', 'vp build', 'vp build --config vite.optimized.config.ts'],
        cache: { input: [{ auto: true }, '!dist/**', '!dist-cdn/**'] },
      },
    },
  },
  define: {
    __SNIPPET_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    dts({
      rollupTypes: true,
      tsconfigPath: './tsconfig.json',
    }),
  ],
  build: {
    lib: {
      entry: './src/main.ts',
      name: 'SearchSnippet',
      formats: ['es', 'umd'],
      fileName: (format) => `search-snippet.${format}.js`,
    },
    rollupOptions: {
      output: {
        // Ensure CSS is inlined in JS
        codeSplitting: false,
        // Provide global names for UMD build
        globals: {},
        // Use named exports only
        exports: 'named',
      },
    },

    target: 'es2020',
    minify: true,
    sourcemap: true,
    // Optimize bundle size
    reportCompressedSize: true,
    chunkSizeWarningLimit: 100,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [],
  },
});
