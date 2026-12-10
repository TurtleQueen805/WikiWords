#!/usr/bin/env python3
"""WikiWords topic themes: validate the YAML files in themes/ and bundle them into the page.

  python3 tools/themes.py check                    # validate every theme (used by the PR check)
  python3 tools/themes.py build index.html         # bundle themes into index.html, in place (used by the deploy)
  python3 tools/themes.py build index.html -o preview.html   # write a local preview copy instead

Theme files are data only. Every value is checked against a fixed list of allowed keys,
colour formats and words, so a theme can't run code or load anything from outside the site.
Needs PyYAML (pip install -r tools/requirements.txt).
"""
import argparse, json, re, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
THEMES_DIR = ROOT / "themes"
MAX_BYTES = 8 * 1024
ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
HEX_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")
OPAQUE_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")

MODES = ["dark", "light"]

# Each colour group: key -> (required, must be opaque). Opaque = #rrggbb, otherwise #rrggbbaa is fine too.
COLOR_GROUPS = {
    "colors": {
        "background": (True, True),     # page colour
        "glow": (False, True),          # list of 1-2 soft glows over the background
        "dots": (False, False),         # the dot pattern on the page
        "cells": (False, False),        # the round spot under each letter
        "letter": (True, True),         # letters in the grid
        "found_letter": (False, True),  # letters inside a found word
        "selection": (False, False),    # the line while you drag
        "hint": (False, True),          # hint flash and answer outlines
        "text": (False, True),          # words in the side panels
        "muted": (False, True),         # quieter text
        "panel": (False, False),        # panel and button fill
        "accent": (False, True),        # main button, progress bar, focus ring
        "words": (False, True),         # list of 3-12 highlight colours for found words
    },
    "header": {"background": (False, False), "text": (False, True), "logo": (False, True)},
    "footer": {"background": (False, False), "text": (False, True), "link": (False, True)},
    "notifications": {"background": (False, True), "text": (False, True)},
}
TOP_KEYS = {"name", "author", "icon", "description", "match", "mode", "colors", "header", "footer", "notifications", "icons"}
MATCH_KEYS = {"titles", "words"}
ICON_KEYS = {"found", "win", "hint"}
TEXT_KEYS = {"found", "win"}  # notifications.found (list of cheers), notifications.win


class NoAliasLoader(yaml.SafeLoader):
    """Safe YAML loader that also refuses anchors/aliases (no 'billion laughs')."""

    def compose_node(self, parent, index):
        if self.check_event(yaml.AliasEvent):
            raise yaml.YAMLError("YAML aliases (*name) are not allowed in theme files")
        event = self.peek_event()
        if getattr(event, "anchor", None):
            raise yaml.YAMLError("YAML anchors (&name) are not allowed in theme files")
        return super().compose_node(parent, index)


def plain_text(v, field, max_len, errors, required=False):
    if v is None:
        if required:
            errors.append(f"`{field}` is required")
        return None
    if not isinstance(v, str):
        errors.append(f"`{field}` must be text")
        return None
    v = v.strip()
    if not v:
        if required:
            errors.append(f"`{field}` can't be empty")
        return None
    if len(v) > max_len:
        errors.append(f"`{field}` is longer than {max_len} characters")
    if re.search(r"[\x00-\x1f\x7f<>]", v):
        errors.append(f"`{field}` can't contain < > or control characters")
    if re.search(r"(https?:|www\.|//)", v, re.I):
        errors.append(f"`{field}` can't contain links")
    return v


def rgb(h):
    h = h[1:]
    if len(h) in (3,):
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def blend(top, under):
    """A #rrggbbaa colour painted over an opaque one, as #rrggbb."""
    if len(top) == 7:
        return top
    a = int(top[7:9], 16) / 255
    t, u = rgb(top[:7]), rgb(under)
    return "#" + "".join(f"{round((a * x + (1 - a) * y) * 255):02x}" for x, y in zip(t, u))


def luminance(h):
    def ch(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(c) for c in rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def validate(path):
    """Return (theme_dict, errors)."""
    errors = []
    tid = path.stem
    if path.suffix != ".yaml":
        return None, ["theme files must end in .yaml"]
    if not ID_RE.match(tid) or len(tid) > 40:
        errors.append("file name must be lowercase words joined by dashes, like `deep-space.yaml`")
    raw = path.read_bytes()
    if len(raw) > MAX_BYTES:
        return None, [f"file is bigger than {MAX_BYTES // 1024} KB"]
    try:
        data = yaml.load(raw.decode("utf-8"), Loader=NoAliasLoader)
    except UnicodeDecodeError:
        return None, ["file must be UTF-8 text"]
    except yaml.YAMLError as e:
        return None, [f"not valid YAML: {e}"]
    if not isinstance(data, dict):
        return None, ["the file must be a set of `key: value` lines"]

    for k in data:
        if k not in TOP_KEYS:
            errors.append(f"unknown key `{k}` (allowed: {', '.join(sorted(TOP_KEYS))})")

    out = {"id": tid}
    out["name"] = plain_text(data.get("name"), "name", 30, errors, required=True)
    out["author"] = plain_text(data.get("author"), "author", 40, errors, required=True)
    icon = plain_text(data.get("icon"), "icon", 8, errors, required=True)
    if icon:
        if re.search(r"[A-Za-z0-9]", icon):
            errors.append("`icon` should be one emoji, not letters")
        out["icon"] = icon
    desc = plain_text(data.get("description"), "description", 140, errors)
    if desc:
        out["description"] = desc

    # topics
    m = data.get("match")
    titles, words = [], []
    if not isinstance(m, dict):
        errors.append("`match` is required, with `titles:` and/or `words:` lists")
    else:
        for k in m:
            if k not in MATCH_KEYS:
                errors.append(f"unknown key `match.{k}` (allowed: titles, words)")
        for key, dest in (("titles", titles), ("words", words)):
            v = m.get(key)
            if v is None:
                continue
            if not isinstance(v, list) or len(v) > 40:
                errors.append(f"`match.{key}` must be a list of up to 40 entries")
                continue
            for i, s in enumerate(v):
                if isinstance(s, (int, float)) and not isinstance(s, bool):
                    s = str(s)
                s = plain_text(s, f"match.{key}[{i + 1}]", 60, errors, required=True)
                if s:
                    if key == "words" and len(s) < 3:
                        errors.append(f"`match.words` entry `{s}` is too short (3 letters minimum)")
                    dest.append(s.lower())
        if not titles and not words:
            errors.append("`match` needs at least one entry in `titles` or `words`")
    out["match"] = {"titles": titles, "words": words}

    mode = data.get("mode", "dark")
    if mode not in MODES:
        errors.append("`mode` must be dark or light")
        mode = "dark"
    out["mode"] = mode

    def color(v, opaque, field):
        rx = OPAQUE_RE if opaque else HEX_RE
        if not isinstance(v, str) or not rx.match(v):
            fmt = "#rrggbb" if opaque else "#rrggbb or #rrggbbaa"
            errors.append(f"`{field}` must look like {fmt}, in quotes, e.g. \"#3a7d44\"")
            return None
        h = v[1:].lower()
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        return "#" + h

    for group, spec in COLOR_GROUPS.items():
        g = data.get(group)
        if g is None:
            if group == "colors":
                errors.append("`colors` is required (at least `background` and `letter`)")
            continue
        if not isinstance(g, dict):
            errors.append(f"`{group}` must be a set of `key: value` lines")
            continue
        allowed = set(spec) | (TEXT_KEYS if group == "notifications" else set())
        for k in g:
            if k not in allowed:
                errors.append(f"unknown key `{group}.{k}` (allowed: {', '.join(sorted(allowed))})")
        gout = {}
        for k, (req, opaque) in spec.items():
            v = g.get(k)
            if v is None:
                if req:
                    errors.append(f"`{group}.{k}` is required")
                continue
            if k in ("glow", "words"):
                lo, hi = (1, 2) if k == "glow" else (3, 12)
                if isinstance(v, str):
                    v = [v]
                if not isinstance(v, list) or not lo <= len(v) <= hi:
                    errors.append(f"`{group}.{k}` must be a list of {lo} to {hi} colours")
                    continue
                vals = [color(c, opaque, f"{group}.{k}") for c in v]
                if all(vals):
                    gout[k] = vals
            else:
                c = color(v, opaque, f"{group}.{k}")
                if c:
                    gout[k] = c
        if group == "notifications":
            cheers = g.get("found")
            if cheers is not None:
                if isinstance(cheers, str):
                    cheers = [cheers]
                if not isinstance(cheers, list) or not 1 <= len(cheers) <= 12:
                    errors.append("`notifications.found` must be a list of 1 to 12 short cheers")
                else:
                    ok = [plain_text(c, f"notifications.found[{i + 1}]", 50, errors, required=True) for i, c in enumerate(cheers)]
                    if all(ok):
                        gout["found"] = ok
            win = plain_text(g.get("win"), "notifications.win", 60, errors)
            if win:
                gout["win"] = win
        if gout:
            out[group] = gout

    icons = data.get("icons")
    if icons is not None:
        if not isinstance(icons, dict):
            errors.append("`icons` must be a set of `key: value` lines")
        else:
            iout = {}
            for k, v in icons.items():
                if k not in ICON_KEYS:
                    errors.append(f"unknown key `icons.{k}` (allowed: {', '.join(sorted(ICON_KEYS))})")
                    continue
                e = plain_text(v, f"icons.{k}", 8, errors, required=True)
                if e and re.search(r"[A-Za-z0-9]", e):
                    errors.append(f"`icons.{k}` should be one emoji, not letters")
                elif e:
                    iout[k] = e
            if iout:
                out["icons"] = iout
    cout = out.get("colors", {})

    # readability: these games are for kids, so letters must stand out
    bg = cout.get("background")
    if bg and cout.get("letter") and contrast(bg, cout["letter"]) < 4.5:
        errors.append(f"`colors.letter` is hard to read on `colors.background` "
                      f"(contrast {contrast(bg, cout['letter']):.1f}, needs 4.5 or more)")
    if bg and cout.get("text") and contrast(bg, cout["text"]) < 4.5:
        errors.append(f"`colors.text` is hard to read on `colors.background` "
                      f"(contrast {contrast(bg, cout['text']):.1f}, needs 4.5 or more)")
    def check(group, fg, bgk="background", need=4.5):
        g = out.get(group, {})
        back = blend(g[bgk], bg) if g.get(bgk) and bg else bg
        if g.get(fg) and back and contrast(g[fg], back) < need:
            errors.append(f"`{group}.{fg}` is hard to read on `{group}.{bgk}` "
                          f"(contrast {contrast(g[fg], back):.1f}, needs {need})")
    check("notifications", "text")
    check("header", "text")
    check("footer", "text")
    check("footer", "link")
    for w in cout.get("words", []):
        fl = cout.get("found_letter", "#1b1145")
        if contrast(w, fl) < 3:
            errors.append(f"found-word colour {w} is too close to `found_letter` {fl} (contrast {contrast(w, fl):.1f}, needs 3)")
    return out, errors


def load_all():
    themes, problems = [], {}
    files = sorted(THEMES_DIR.glob("*"))
    for p in files:
        if p.name.startswith(".") or p.name == "README.md":
            continue
        t, errs = validate(p)
        if errs:
            problems[p.name] = errs
        else:
            themes.append(t)
    # two themes can't claim the same exact article title
    owner = {}
    for t in themes:
        for title in t["match"]["titles"]:
            if title in owner:
                problems.setdefault(t["id"] + ".yaml", []).append(
                    f"title `{title}` is already used by {owner[title]}.yaml")
            else:
                owner[title] = t["id"]
    return themes, problems


def report(problems):
    for name, errs in problems.items():
        for e in errs:
            print(f"::error file=themes/{name}::{e}" if "GITHUB_ACTIONS" in __import__("os").environ else f"themes/{name}: {e}")


MARK = re.compile(r"/\*THEMES\*/.*?/\*END THEMES\*/", re.S)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check")
    b = sub.add_parser("build")
    b.add_argument("html")
    b.add_argument("-o", "--out")
    a = ap.parse_args()

    themes, problems = load_all()
    if problems:
        report(problems)
        print(f"\n{len(problems)} theme file(s) need fixing.")
        sys.exit(1)
    if a.cmd == "check":
        print(f"All {len(themes)} themes look good: " + ", ".join(t["id"] for t in themes))
        return
    html = Path(a.html).read_text(encoding="utf-8")
    if len(MARK.findall(html)) != 1:
        sys.exit(f"{a.html}: expected exactly one /*THEMES*/ ... /*END THEMES*/ marker")
    js = json.dumps(themes, ensure_ascii=False, separators=(",", ":"))
    # keep the JSON inert inside <script>
    js = js.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026") \
           .replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    html = MARK.sub(lambda _: "/*THEMES*/" + js + "/*END THEMES*/", html)
    Path(a.out or a.html).write_text(html, encoding="utf-8")
    print(f"Bundled {len(themes)} themes into {a.out or a.html}")


if __name__ == "__main__":
    main()
