# WikiWords topic themes

Each `.yaml` file here is a theme. When someone plays an article whose title matches a theme, the game switches to that theme's colours, header, footer, notifications and emoji. Players can turn a theme off with the theme button in the top bar.

## Add a theme

Themes are small YAML files in the [`themes/`](./) folder. When an article's title matches a theme, the game uses that theme's colours, header, footer, notifications and emoji. Anyone can add one with a pull request.

1. Copy an existing file, such as [`deep-space.yaml`](deep-space.yaml), and rename it. Use lowercase words joined by dashes, like `rainforest.yaml`.
2. Change the name, the topics it matches and the colours.
3. Open a pull request. A check runs automatically and tells you if anything needs fixing.

You can also check your theme on your own computer:

```sh
pip install -r tools/requirements.txt   # from the repo root
python3 tools/themes.py check
cd app && pnpm install && pnpm dev   # then open http://localhost:5173/?theme=rainforest
```

## What goes in a theme

```yaml
name: Rainforest            # up to 30 characters
author: your-github-name
icon: "🦜"                  # one emoji, shown on the theme button
description: Leafy greens and bright bird colours.

match:
  titles: [Amazon rainforest, Rainforest]   # exact article titles (any capitals)
  words: [rainforest, jungle]               # or any of these words in the title

mode: dark                  # dark or light: which way the rest of the page leans

colors:                     # only background and letter are required
  background: "#0f2a1a"     # page
  glow: ["#1f6b3a", "#0d4a4a"]   # one or two soft glows over the page
  dots: "#ffffff22"         # the dot pattern
  cells: "#ffffff10"        # the spot under each letter
  letter: "#f0fff4"         # grid letters
  selection: "#ffd16688"    # the line while you drag
  hint: "#ffd166"           # hint flash and answer outlines
  text: "#f0fff4"           # panel text
  muted: "#a8cdb4"          # quieter text
  panel: "#ffffff12"        # panels and buttons
  accent: "#5ee08a"         # main button, progress bar
  words: ["#5ee08a", "#ffd166", "#ff8fab", "#7cc8ff"]   # 3 to 12 found-word colours

header:   { background: "#1f6b3acc", text: "#ffffff", logo: "#ffd166" }
footer:   { background: "#0d3a22cc", text: "#a8cdb4", link: "#ffd166" }

notifications:              # the pop-up messages
  background: "#5ee08a"
  text: "#0f2a1a"
  found: ["You spotted {word}!", "{word} swings into view!"]   # {word} becomes the word found
  win: "You explored the whole rainforest!"

icons:                      # emoji used in messages
  found: "🍃"
  hint: "🔍"
  win: "🏆"
```

Colours are hex codes in quotes: `"#rrggbb"`, or `"#rrggbbaa"` for see-through ones where allowed. Themes change colours, words and emoji only. They can't change the layout or the shape of anything.

## Rules for themes

- **Make it original.** A theme should *suggest* its topic with colours, words and emoji. Don't copy a game's, show's or brand's official logos, art, textures, characters, fonts or catchphrases. "Blocky grass and dirt colours" is great. A copied logo or texture is not.
- **Keep it kind.** WikiWords is played by kids and families. Messages must be friendly and suitable for all ages.
- **Keep it readable.** The check makes sure letters and text stand out from the background.
- **No links or code.** Theme files can only hold the keys above. Text can't contain links or `<` `>`, and nothing in a theme is run or loaded from the internet, so themes are safe for everyone who plays.
- **One theme per title.** Two themes can't claim the same exact article title. If your topic is already covered, improve that theme instead.

Preview any theme on any article by adding `?theme=` and the file name (without `.yaml`) to the address, for example `?theme=deep-space`.
