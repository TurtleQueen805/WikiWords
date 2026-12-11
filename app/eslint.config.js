// ESLint: TypeScript, Svelte 5, StyleX and security rules, with Prettier handling layout.
// `pnpm lint` runs this along with the line limit, pin check and vulnerability scan (see scripts/).
import js from "@eslint/js";
import stylex from "@stylexjs/eslint-plugin";
import prettier from "eslint-config-prettier";
import security from "eslint-plugin-security";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import ts from "typescript-eslint";

export default ts.config(
  { ignores: ["build/", ".svelte-kit/", "node_modules/"] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs.recommended,
  security.configs.recommended,
  prettier,
  ...svelte.configs.prettier,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { "@stylexjs": stylex },
    rules: {
      "@stylexjs/valid-styles": "error",
      "@stylexjs/no-unused": "error",
      "@stylexjs/valid-shorthands": "error",
      "@stylexjs/no-legacy-contextual-styles": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "smart"],
      // the board engine indexes arrays and maps by number on every frame; these are not user-controlled keys
      "security/detect-object-injection": "off",
      // shared state lives in $state objects; the plain Maps and Sets left in state modules are local working copies
      "svelte/prefer-svelte-reactivity": "off",
      // the app is a single page: every link is to another site
      "svelte/no-navigation-without-resolve": "off",
    },
  },
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: { parserOptions: { parser: ts.parser, extraFileExtensions: [".svelte"] } },
  },
  {
    // repo checks: they read files that git lists and match short lines from them
    files: ["scripts/**"],
    rules: { "security/detect-non-literal-fs-filename": "off", "security/detect-unsafe-regex": "off" },
  },
  {
    // The StyleX rule can't follow keyframes declared inside a Svelte <script> block, so it reports them all.
    // The StyleX compiler still checks every style in these files when it builds them.
    files: ["**/*.svelte"],
    rules: { "@stylexjs/valid-styles": "off" },
  },
);
