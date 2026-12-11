<!-- One action: an icon and a label. -->
<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import Button from "../ui/Button.svelte";
  import Icon from "../ui/Icon.svelte";
  import type { IconName } from "../ui/icons";
  import { tile } from "./tile";

  type Props = {
    id: string;
    icon: IconName;
    label: string;
    disabled?: boolean;
    title?: string;
    xstyle?: StyleXStyles;
    onclick: () => void;
  };
  let { id, icon, label, disabled = false, title, xstyle, onclick }: Props = $props();
</script>

<Button {id} {disabled} {title} {onclick} xstyle={[tile.tile, xstyle]}>
  <Icon name={icon} xstyle={tile.ico} />
  {label}
</Button>
