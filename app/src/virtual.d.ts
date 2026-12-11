/* Modules made up at build time by Vite plugins (see vite.config.ts). */
declare module "virtual:themes" {
  import type { Theme } from "#lib/types.ts";
  const themes: Theme[];
  export default themes;
}
declare module "virtual:stylex:runtime";
