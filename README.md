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
- Turk the Turtle stops by every 5 minutes with a nudge to support Wikipedia and gaming charities (you can turn him off)
- Your game is saved, so a refresh doesn't lose your progress
- One self-contained `index.html` with no build step, no tracking and no accounts

## ❤️ This game runs on Wikipedia, so please support it

All of the words and facts in WikiWords come from **Wikipedia**, written by volunteers and free for everyone, with no ads. It's run by the nonprofit Wikimedia Foundation and kept alive by donations from readers.

If you or your kids enjoy WikiWords, please consider **[donating to Wikipedia](https://donate.wikimedia.org/)**. Even a few dollars helps keep free knowledge free.

You can also support charities that use games for good:

- [Child's Play](https://childsplaycharity.org/): games and toys for kids in hospitals
- [AbleGamers](https://ablegamers.org/): helping people with disabilities play games
- [SpecialEffect](https://www.specialeffect.org.uk/): adapted controllers and eye-gaze gaming for people with physical disabilities

## Releasing

The site is deployed to GitHub Pages by [`.github/workflows/release.yml`](.github/workflows/release.yml). Pushing a version tag starts it:

```sh
git tag v1.1.0
git push origin v1.1.0
```

No command line? On GitHub, go to **Releases → Draft a new release**, type a new tag such as `v1.1.0`, and publish. That creates the tag and starts the same pipeline.

The workflow publishes the site to Pages, then creates a GitHub Release with notes generated from the commits since the last tag. You can also redeploy by hand from the **Actions** tab (Release → Run workflow).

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
