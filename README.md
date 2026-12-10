# WikiWords

**Turn any Wikipedia article into a word search game.** Type a topic (a band, a video game, a planet, a period of history), and WikiWords pulls the article from Wikipedia, picks out the key names and terms, and builds a puzzle you can play right in the browser.

Every word you find unlocks a real fact from the article in the "Did you know?" panel, so you learn about the topic while you play.

▶ **Play it:** https://turtlequeen805.github.io/WikiWords/

## Features

- Type any topic and the article loads automatically (or paste your own text)
- A slider for how many words (5 to 30) that snaps to Chill, Classic, Tricky, Tough and Epic. Bigger puzzles add diagonals, then backwards words
- Drag across letters to circle a word, on a phone or a computer
- Facts from the article unlock as you find words
- The puzzle is drawn on a full-page dot-matrix canvas, with letters that fly in, hop and ripple
- Timer (with pause), hints, shuffle, light and dark mode, and a celebration when you finish
- Words whose Wikipedia page has a picture are special (marked ✦). Find one and speed lines sweep the screen as a holo trading card with a picture and fact flies in (can be turned off)
- Turk the Turtle stops by every 5 minutes with a nudge to support Wikipedia and gaming charities (you can turn him off)
- Your game is saved, so a refresh doesn't lose your progress
- Topic themes: play a Minecraft, space, dinosaur or volcano article and the colours, header, footer and messages change to match. Anyone can add one (see [Add a theme](#add-a-theme))
- One self-contained `index.html` with no tracking and no accounts

## Install it and play offline

WikiWords is an installable app that works without internet. Every topic you play is saved on your device (up to 30, oldest dropped first), together with its facts and pictures. Tap ⭐ on a saved topic to keep it for good. **Downloads** (on the New puzzle screen) shows how much storage is used, lets you search Wikipedia and save topics ahead of time, and offers ready-made packs (Animals, Space, Games, Dinosaurs, History, Science) that you can save in one go. A few starter puzzles are built in, so there's always something to play. Playing together needs internet.

- **Android (Chrome):** open the site, tap **New puzzle** then **📲 Install WikiWords** (or Chrome's ⋮ menu → **Install app**).
- **iPhone / iPad (Safari):** open the site, tap **Share** ⬆︎ then **Add to Home Screen**.
- **Computer (Chrome or Edge):** click the install icon in the address bar.

## ❤️ This game runs on Wikipedia, so please support it

All of the words and facts in WikiWords come from **Wikipedia**, written by volunteers and free for everyone, with no ads. It's run by the nonprofit Wikimedia Foundation and kept alive by donations from readers.

If you or your kids enjoy WikiWords, please consider **[donating to Wikipedia](https://donate.wikimedia.org/)**. Even a few dollars helps keep free knowledge free.

You can also support charities that use games for good:

- [Child's Play](https://childsplaycharity.org/): games and toys for kids in hospitals
- [AbleGamers](https://ablegamers.org/): helping people with disabilities play games
- [SpecialEffect](https://www.specialeffect.org.uk/): adapted controllers and eye-gaze gaming for people with physical disabilities

## Add a theme

Themes are small YAML files in the [`themes/`](themes/) folder. When an article's title matches a theme, the game uses that theme's colours, header, footer, notifications and emoji. Anyone can add one with a pull request.

1. Copy an existing file, such as [`themes/deep-space.yaml`](themes/deep-space.yaml), and rename it. Use lowercase words joined by dashes, like `rainforest.yaml`.
2. Change the name, the topics it matches and the colours.
3. Open a pull request. A check runs automatically and tells you if anything needs fixing.

You can also check your theme on your own computer:

```sh
pip install -r tools/requirements.txt
python3 tools/themes.py check
python3 tools/themes.py build index.html -o preview.html   # then open preview.html?theme=rainforest
```

### What goes in a theme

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
  found_letter: "#0f2a1a"   # letters inside a found word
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

### Rules for themes

- **Make it original.** A theme should *suggest* its topic with colours, words and emoji. Don't copy a game's, show's or brand's official logos, art, textures, characters, fonts or catchphrases. "Blocky grass and dirt colours" is great. A copied logo or texture is not.
- **Keep it kind.** WikiWords is played by kids and families. Messages must be friendly and suitable for all ages.
- **Keep it readable.** The check makes sure letters and text stand out from the background.
- **No links or code.** Theme files can only hold the keys above. Text can't contain links or `<` `>`, and nothing in a theme is run or loaded from the internet, so themes are safe for everyone who plays.
- **One theme per title.** Two themes can't claim the same exact article title. If your topic is already covered, improve that theme instead.

## Releasing

The site is deployed to GitHub Pages by [`.github/workflows/release.yml`](.github/workflows/release.yml). Pushing a version tag starts it:

```sh
git tag v1.1.0
git push origin v1.1.0
```

No command line? On GitHub, go to **Releases → Draft a new release**, type a new tag such as `v1.1.0`, and publish. That creates the tag and starts the same pipeline.

Before publishing, the workflow bundles the theme files into the page with `tools/themes.py`. It publishes the site to Pages, then creates a GitHub Release with notes generated from the commits since the last tag. You can also redeploy by hand from the **Actions** tab (Release → Run workflow).

**One-time setup** (repo owner):

1. **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**.
2. **Settings → Environments → github-pages → Deployment branches and tags:** add a tag rule `v*`. Otherwise GitHub blocks deployments that come from tags.

The workflow is generic: to reuse it in another static-site project, copy the file and change `BUILD_COMMAND` and `SITE_DIR` at the top (for example `npm ci && npm run build` and `dist`).

## Run it locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Credits

Article text comes from [Wikipedia](https://www.wikipedia.org/) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Pictures are loaded from Wikipedia and keep their own licenses. Each puzzle links back to its source article.
