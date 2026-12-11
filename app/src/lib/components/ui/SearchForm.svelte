<!-- A big text field with a go button (topic search, Downloads search). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    form: { display: "flex", gap: 8 },
    input: {
      flex: 1,
      height: 52,
      borderRadius: 14,
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.2)",
      backgroundColor: "rgba(0,0,0,.25)",
      paddingInline: 16,
      fontSize: 17,
      fontWeight: 600,
      "::placeholder": { color: "#9d93d0" },
    },
    btn: { height: 52 },
  });
</script>

<script lang="ts">
  import Button from "./Button.svelte";

  type Props = {
    id: string;
    value: string;
    placeholder: string;
    label: string;
    button: string;
    enterkeyhint: "go" | "search";
    onsubmit: () => void;
    input?: HTMLInputElement;
  };
  let {
    id,
    value = $bindable(),
    placeholder,
    label,
    button,
    enterkeyhint,
    onsubmit,
    input = $bindable(),
  }: Props = $props();
</script>

<form
  onsubmit={e => {
    e.preventDefault();
    onsubmit();
  }}
  {...stylex.attrs(s.form)}
>
  <input
    {id}
    bind:this={input}
    bind:value
    {placeholder}
    autocomplete="off"
    {enterkeyhint}
    aria-label={label}
    {...stylex.attrs(s.input)}
  />
  <Button type="submit" variant="go" xstyle={s.btn}>{button}</Button>
</form>
