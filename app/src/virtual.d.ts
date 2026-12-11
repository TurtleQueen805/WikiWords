/* Modules made up at build time by Vite plugins (see vite.config.ts). */
declare module "virtual:themes" {
  const themes: import("#lib/types.ts").Theme[];
  export default themes;
}
declare module "virtual:stylex:runtime";
