<script lang="ts">
  // Fonts are served from this site (no requests to Google), so they also work offline.
  import "@fontsource-variable/rubik/wght.css";
  import "@fontsource/lilita-one/400.css";
  import "../app.css";
  import type { Snippet } from "svelte";

  if (import.meta.env.DEV) {
    // StyleX hot reload in dev (see https://stylexjs.com/docs/learn/installation/vite/sveltekit)
    // @ts-expect-error virtual module, not typed
    $effect(() => import("virtual:stylex:runtime"));
  }

  let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
  {#if import.meta.env.DEV}
    <link rel="stylesheet" href="/virtual:stylex.css" />
  {/if}
</svelte:head>

{@render children()}
