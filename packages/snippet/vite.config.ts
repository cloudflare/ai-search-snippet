import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { defineConfig } from 'vite-plus';
import type { UserConfig } from 'vite-plus/pack';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};
const define = { __SNIPPET_VERSION__: JSON.stringify(pkg.version) };

const entries = { search: 'src/entries/search.ts', chat: 'src/entries/chat.ts' };

const bundle: UserConfig = {
  platform: 'browser',
  target: 'es2020',
  define,
  dts: false,
  sourcemap: true,
};

// ES modules keep their whitespace, like `vp build` does for libraries, so that
// comments such as `/* @__PURE__ */` still reach the user's bundler.
const moduleOutput = {
  comments: { annotation: true, jsdoc: false, legal: true },
  minify: { compress: true, mangle: true, codegen: false },
  minifyInternalExports: true,
  topLevelVar: true,
} as const;

export default defineConfig({
  define,
  run: {
    tasks: {
      // Cached, because the Workers site, the demos and `check` all need it first.
      // `tsc` runs here because `vp pack` does not fail on type errors.
      bundle: {
        command: ['tsc --noEmit', 'vp pack'],
        cache: { input: [{ auto: true }, '!dist/**', '!dist-cdn/**'] },
      },
    },
  },
  pack: [
    {
      ...bundle,
      // Everything in one file, for `import`, `require` and script tags.
      entry: { 'search-snippet': 'src/main.ts' },
      format: ['esm', 'umd'],
      globalName: 'SearchSnippet',
      outputOptions: (options, format) => ({
        ...options,
        codeSplitting: false,
        entryFileNames: `[name].${format}.js`,
        ...(format === 'es' ? moduleOutput : { minify: true, topLevelVar: true }),
        exports: 'named',
      }),
    },
    {
      ...bundle,
      // Search and chat on their own, with the shared code in a chunk.
      entry: entries,
      format: 'esm',
      outputOptions: {
        ...moduleOutput,
        chunkFileNames: 'chunks/[name]-[hash].js',
        entryFileNames: 'search-snippet.[name].es.js',
      },
      plugins: [
        {
          // Same format as Vite's `build.manifest`. It is published, and
          // scripts/build-cdn.mjs reads it.
          name: 'manifest',
          generateBundle(_options, output) {
            const chunks = Object.values(output).filter((file) => file.type === 'chunk');
            const keys = new Map(
              chunks.map(({ fileName, isEntry, name }) => [
                fileName,
                isEntry ? entries[name as keyof typeof entries] : `_${basename(fileName)}`,
              ])
            );
            const manifest: Record<string, object> = {};
            for (const { fileName, imports, isEntry, name } of chunks) {
              const key = keys.get(fileName) ?? fileName;
              manifest[key] = {
                file: fileName,
                name,
                ...(isEntry && { src: key, isEntry }),
                ...(imports.length > 0 && { imports: imports.map((file) => keys.get(file)) }),
              };
            }
            this.emitFile({
              type: 'asset',
              fileName: 'manifest.json',
              source: JSON.stringify(manifest, null, 2),
            });
          },
        },
      ],
    },
    // One self-contained declaration file for each entry in package.json.
    ...Object.entries({ main: 'src/main.ts', ...entries }).map(([name, file]): UserConfig => ({
      entry: { [name]: file },
      format: 'esm',
      dts: { dtsOnly: true },
      outExtensions: () => ({ dts: '.d.ts' }),
    })),
  ],
});
