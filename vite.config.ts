import cloudflare from '@cloudflare/oxlint-config/vite-plus';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: {
    singleQuote: true,
    trailingComma: 'es5',
    sortPackageJson: false,
    // Same order as Biome. A blank line starts a new block.
    sortImports: {
      customGroups: [{ groupName: 'protocol', elementNamePattern: ['*:*', '*:*/**'] }],
      groups: [
        'protocol',
        ['type-external', 'value-external'],
        ['type-internal', 'value-internal', 'type-subpath', 'value-subpath'],
        ['type-parent', 'value-parent'],
        ['type-sibling', 'value-sibling', 'type-index', 'value-index'],
        'unknown',
      ],
      newlinesBetween: false,
      partitionByNewline: true,
    },
    // Biome did not format these.
    ignorePatterns: ['**/*.{astro,html,md,vue,yaml,yml}'],
    overrides: [
      { files: ['**/*.css'], options: { singleQuote: false } },
      { files: ['**/*.jsonc'], options: { trailingComma: 'none' } },
    ],
  },
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    jsPlugins: [
      ...(cloudflare.jsPlugins ?? []),
      { name: 'react-hooks-js', specifier: 'eslint-plugin-react-hooks' },
    ],
    ignorePatterns: cloudflare.ignorePatterns,
    options: {
      // `pnpm run typecheck` and the app builds do this, including .astro and .vue files.
      typeCheck: false,
    },
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',

      // Carried over from the Biome recommended rules; not in the preset.
      // biome.json has the ones that Oxlint lacks or only partly covers.
      'eslint/no-sequences': ['error', { allowInParentheses: false }],
      'unicorn/no-static-only-class': 'error',
      'eslint/no-useless-constructor': 'error',
      'react/jsx-no-useless-fragment': 'error',
      'eslint/no-extra-label': 'error',
      'eslint/no-lone-blocks': 'error',
      'unicorn/no-useless-switch-case': 'error',
      'eslint/no-unneeded-ternary': 'error',
      'typescript/no-this-alias': 'error',
      'unicorn/prefer-date-now': 'error',
      'eslint/prefer-numeric-literals': 'error',
      'typescript/prefer-optional-chain': 'error',
      'eslint/prefer-regex-literals': 'error',
      'typescript/dot-notation': 'error',
      'eslint/no-constructor-return': 'error',
      'eslint/no-inner-declarations': 'error',
      'eslint/radix': 'error',
      'oxc/no-const-enum': 'error',
      'typescript/consistent-type-exports': 'error',
      'typescript/prefer-literal-enum-member': 'error',
      'typescript/prefer-function-type': 'error',
      'eslint/prefer-exponentiation-operator': 'error',
      'eslint/prefer-template': 'error',
      'eslint/no-return-assign': 'error',
      'eslint/no-label-var': 'error',
      'typescript/no-invalid-void-type': 'error',
      'unicorn/no-document-cookie': 'error',
      'eslint/no-template-curly-in-string': 'error',
      'unicorn/no-thenable': 'error',
      'eslint/default-case-last': 'error',
      'eslint/no-useless-computed-key': 'error',
      'jsx-a11y/no-access-key': 'error',
      'jsx-a11y/no-aria-hidden-on-focusable': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/no-autofocus': 'error',
      'jsx-a11y/no-distracting-elements': 'error',
      'jsx-a11y/scope': 'error',
      'jsx-a11y/no-interactive-element-to-noninteractive-role': 'error',
      'jsx-a11y/label-has-associated-control': 'error',
      'jsx-a11y/no-noninteractive-element-to-interactive-role': 'error',
      'jsx-a11y/no-noninteractive-tabindex': 'error',
      'jsx-a11y/tabindex-no-positive': 'error',
      'jsx-a11y/img-redundant-alt': 'error',
      'jsx-a11y/no-redundant-roles': 'error',
      'jsx-a11y/no-static-element-interactions': [
        'error',
        {
          handlers: [
            'onClick',
            'onContextMenu',
            'onDblClick',
            'onDoubleClick',
            'onDrag',
            'onDragEnd',
            'onDragEnter',
            'onDragExit',
            'onDragLeave',
            'onDragOver',
            'onDragStart',
            'onDrop',
            'onMouseDown',
            'onMouseEnter',
            'onMouseLeave',
            'onMouseMove',
            'onMouseOut',
            'onMouseOver',
            'onMouseUp',
            'onKeyDown',
            'onKeyPress',
            'onKeyUp',
            'onFocus',
            'onBlur',
          ],
        },
      ],
      'jsx-a11y/anchor-has-content': 'error',
      'jsx-a11y/aria-activedescendant-has-tabindex': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
      'jsx-a11y/interactive-supports-focus': 'error',
      'jsx-a11y/heading-has-content': 'error',
      'jsx-a11y/html-has-lang': 'error',
      'jsx-a11y/iframe-has-title': 'error',
      'jsx-a11y/click-events-have-key-events': 'error',
      'jsx-a11y/mouse-events-have-key-events': 'error',
      'jsx-a11y/prefer-tag-over-role': 'error',
      'jsx-a11y/media-has-caption': 'error',
      'jsx-a11y/anchor-is-valid': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-role': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/autocomplete-valid': 'error',
      'jsx-a11y/lang': 'error',
      'eslint/array-callback-return': ['error', { checkForEach: true }],
      'eslint/no-labels': ['error', { allowLoop: true }],
      'unicorn/new-for-builtins': 'error',
      'unicorn/no-this-assignment': 'error',
      // Biome has no comment that allows a fallthrough.
      'eslint/no-fallthrough': ['error', { commentPattern: '$^' }],
      // Reports "use strict", which modules do not need.
      'unicorn/prefer-module': 'error',
      // Sorts the names inside the braces. Oxfmt sorts the declarations.
      'eslint/sort-imports': ['error', { ignoreCase: true, ignoreDeclarationSort: true }],
      'eslint/no-use-before-define': [
        'error',
        { functions: false, classes: false, variables: false },
      ],

      // Style only. Enabling these rewrites hundreds of lines and conflicts with open pull requests.
      'eslint/curly': 'off',
      'typescript/array-type': 'off',
      'unicorn/numeric-separators-style': 'off',
      'unicorn/prefer-dom-node-append': 'off',

      // `replaceAll` is newer than the ES2020 build target.
      'unicorn/prefer-string-replace-all': 'off',

      // API responses, attributes, metadata and DOM events are cast at the boundary by design.
      '@nkzw/no-instanceof': 'off',
      'quality/no-chained-type-assertions': 'off',
      'quality/no-unknown-returns': 'off',
      'quality/no-unsafe-dictionary-type': 'off',
      'typescript/no-unsafe-type-assertion': 'off',

      // Existing structure.
      'unicorn/consistent-function-scoping': 'off',
    },
    overrides: [
      {
        // `astro check` and `vue-tsc` report undefined names and know the compiler globals.
        files: ['**/*.{astro,vue}'],
        rules: { 'eslint/no-undef': 'off' },
      },
      {
        // The demos show how to use the library in an ordinary Vite app.
        files: ['apps/**'],
        rules: { 'vite-plus/prefer-vite-plus-imports': 'off' },
      },
      {
        // CI lints before building the library, so its types do not resolve here.
        // The type-aware linter cannot resolve .vue imports either.
        files: ['apps/demo-*/**'],
        rules: {
          'typescript/no-unsafe-argument': 'off',
          'typescript/no-unsafe-assignment': 'off',
          'typescript/no-unsafe-call': 'off',
          'typescript/no-unsafe-member-access': 'off',
        },
      },
      {
        // Reads `error` from failed responses, which the response type does not declare.
        files: ['packages/snippet/src/api/ai-search.ts'],
        rules: { 'typescript/no-unsafe-argument': 'off' },
      },
      {
        // Carried over from the demo's ESLint config; not in the preset.
        files: ['apps/demo-react/**/*.{ts,tsx}'],
        rules: {
          'react/only-export-components': ['error', { allowConstantExport: true }],
          'typescript/no-namespace': 'error',
          // Oxlint has no version of the first three and reports fewer cases of the others.
          'react-hooks-js/component-hook-factories': 'error',
          'react-hooks-js/config': 'error',
          'react-hooks-js/gating': 'error',
          'react-hooks-js/preserve-manual-memoization': 'error',
          'react-hooks-js/unsupported-syntax': 'error',
        },
      },
      {
        // Plain JavaScript that sorts strings.
        files: ['packages/snippet/scripts/build-cdn.mjs'],
        rules: { 'typescript/require-array-sort-compare': 'off' },
      },
      {
        // Carried over from Biome. The preset turns these off for TypeScript or test
        // files, so this comes last.
        files: ['**/*'],
        rules: {
          'eslint/constructor-super': 'error',
          'eslint/getter-return': 'error',
          'eslint/no-class-assign': 'error',
          'eslint/no-const-assign': 'error',
          'eslint/no-dupe-class-members': 'error',
          'eslint/no-dupe-keys': 'error',
          'eslint/no-func-assign': 'error',
          'eslint/no-import-assign': 'error',
          'eslint/no-new-native-nonconstructor': 'error',
          'eslint/no-obj-calls': 'error',
          'eslint/no-redeclare': 'error',
          'eslint/no-setter-return': 'error',
          'eslint/no-this-before-super': 'error',
          'eslint/no-unreachable': 'error',
          'eslint/no-unsafe-negation': 'error',
          'eslint/no-with': 'error',
          'eslint/no-unused-vars': [
            'error',
            { args: 'all', argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
          ],
          'eslint/prefer-rest-params': 'error',
          'typescript/no-explicit-any': 'error',
          'typescript/no-non-null-assertion': 'error',
          'unicorn/no-instanceof-array': 'error',
        },
      },
      {
        // The demo's ESLint config had no exception for names that start with `_`.
        files: ['apps/demo-react/**/*.{ts,tsx}'],
        rules: {
          'eslint/no-unused-vars': [
            'error',
            { args: 'all', argsIgnorePattern: '^$', varsIgnorePattern: '^$' },
          ],
        },
      },
    ],
  },
});
