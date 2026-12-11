declare global {
  namespace App {}
  interface Window {
    /** Overrides where rooms connect (for local testing against another host). */
    __ROOMS_URL?: string;
    /** Debug/automation hooks, as in the single-file app. */
    WikiWords?: Record<string, unknown>;
  }
}
declare module "virtual:themes" {
  const themes: import("#lib/types.ts").Theme[];
  export default themes;
}
export {};
