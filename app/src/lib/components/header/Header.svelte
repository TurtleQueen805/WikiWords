<!-- The top bar: logo, topic, timer and count, room, theme, light/dark and New puzzle. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c, space } from "../../styles/tokens.stylex";

  const s = stylex.create({
    bar: {
      position: "relative",
      zIndex: 1,
      display: "flex",
      alignItems: "center",
      gap: { default: 10, [bp.mobile]: 8, [bp.small]: 6, [bp.tiny]: 5 },
      paddingTop: { default: 10, [bp.mobile]: 8, [bp.standalone]: "calc(10px + env(safe-area-inset-top))" },
      paddingBottom: { default: 10, [bp.mobile]: 8 },
      paddingInline: { default: space.gutter, [bp.tiny]: 8 },
      backgroundColor: c.headBg,
      color: c.headText,
      borderBottom: `1px solid ${c.line}`,
      backdropFilter: "blur(12px) saturate(1.2)",
      WebkitBackdropFilter: "blur(12px) saturate(1.2)",
    },
    stats: {
      display: "flex",
      gap: { default: 8, [bp.mobile]: 6, [bp.tiny]: 5 },
      flex: "none",
      marginRight: { default: null, [bp.mobile]: "auto" },
    },
    offline: { alignSelf: "center", fontSize: 16, marginRight: 2 },
    lime: { backgroundColor: c.lime, color: "#21153f", borderColor: c.lime },
    newBtn: {
      flex: "none",
      width: { default: "auto", [bp.small]: 40, [bp.tiny]: 36 },
      height: { default: 44, [bp.small]: 40, [bp.tiny]: 36 },
      paddingInline: { default: 16, [bp.small]: 0 },
    },
    lbl: { display: { default: null, [bp.mobile]: "none", [bp.tabletPortrait]: "inline", [bp.small]: "none" } },
    none: { flex: "none" },
    ico: { width: 22, height: 22 },
  });
</script>

<script lang="ts">
  import { watchLayout } from "../../board/engine";
  import { setDark } from "../../state/prefs.svelte";
  import { room, isGuest, openMp } from "../../state/rooms.svelte";
  import { openSetup } from "../../state/setup.svelte";
  import { theme } from "../../state/theme.svelte";
  import { toast, ui } from "../../state/ui.svelte";
  import Button from "../ui/Button.svelte";
  import Icon from "../ui/Icon.svelte";
  import BigJoin from "./BigJoin.svelte";
  import CountPill from "./CountPill.svelte";
  import Logo from "./Logo.svelte";
  import PauseButton from "./PauseButton.svelte";
  import SparkIcon from "./SparkIcon.svelte";
  import ThemeChip from "./ThemeChip.svelte";
  import TopicLine from "./TopicLine.svelte";
  import { hdr } from "./styles";

  let el: HTMLElement;
  $effect(() => watchLayout(el));
  const themed = $derived(!!theme.active);
  const modeTitle = $derived(theme.dark ? "Switch to light mode" : "Switch to dark mode");
  const guest = $derived(isGuest());
  // playing together needs the internet
  function together() {
    if (!ui.online && !room.mp) {
      toast("Playing together needs the internet. Try again when you're online");
      return;
    }
    openMp();
  }
</script>

<header bind:this={el} {...stylex.attrs(s.bar)}>
  <Logo {themed} />
  {#if !ui.mobile && !ui.big}<TopicLine place="header" {themed} />{/if}
  {#if ui.big && room.mp}<BigJoin code={room.mp.code} />{/if}
  <div {...stylex.attrs(s.stats)}>
    {#if !ui.online}<span {...stylex.attrs(s.offline)}>📴</span>{/if}
    <PauseButton {themed} />
    {#if !ui.mobile}<CountPill {themed} />{/if}
  </div>
  <Button
    id="mpBtn"
    icon
    aria-pressed={!!room.mp}
    aria-label="Play together"
    title={room.mp ? "Your room" : "Play together"}
    onclick={together}
    xstyle={[s.none, hdr.iconBtn, themed && hdr.themed, !!room.mp && s.lime]}
  >
    <Icon name="people" xstyle={s.ico} />
  </Button>
  {#if theme.found}<ThemeChip found={theme.found} />{/if}
  {#if !themed}
    <Button
      id="themeBtn"
      icon
      aria-pressed={theme.dark}
      aria-label={modeTitle}
      title={modeTitle}
      onclick={() => setDark(!theme.dark)}
      xstyle={[s.none, hdr.iconBtn]}
    >
      <Icon name={theme.dark ? "sun" : "moon"} xstyle={s.ico} />
    </Button>
  {/if}
  <Button
    id="newBtn"
    variant="go"
    disabled={guest}
    title={guest ? "The host picks the puzzle" : ""}
    onclick={openSetup}
    xstyle={s.newBtn}
  >
    <SparkIcon /><span {...stylex.attrs(s.lbl)}>New puzzle</span>
  </Button>
</header>
