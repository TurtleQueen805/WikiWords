"""What a theme file may contain, and the colour maths the checks use. Used by themes.py."""
import re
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
        "found_letter": (False, True),  # no longer used: found letters are always white with a coloured outline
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
