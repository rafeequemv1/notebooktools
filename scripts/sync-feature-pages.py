#!/usr/bin/env python3
"""Copy the demo markup from scripts/feature-demos.html to every feature page.

All feature pages share the same <main> sidebar; each page keeps only its own
demo panel (one topic per URL) and marks its feature as active. Edit scripts/feature-demos.html (not the pages), then run:

    python3 scripts/sync-feature-pages.py
"""
import re
from pathlib import Path

FEATURES = Path(__file__).resolve().parent.parent / "website" / "features"
MAIN_RE = re.compile(r"<main\b.*?</main>", re.S)
NLM = FEATURES / "nlm"
SCRIPTS_BEFORE_DEMO = [
    '<script src="/features/nlm/nlm-config.js"></script>',
    '<script src="/features/nlm/nlm-shell.js"></script>',
    '<script src="/features/surfaces/surfaces.js"></script>',
]
SCRIPTS_AFTER_DEMO = [
    '<script src="/features/demo-scenes.js"></script>',
    # Stageshow demos (built from website-demos/ with `npm run build`)
    '<script src="/features/stage/stage.js" defer></script>',
]


def icon_names() -> str:
    """Every Material Symbol the demos use: "ms:<name>" or ms("<name>") in
    the shell/surface scripts, and nlm-ms glyphs written into the markup."""
    names = set()
    for f in [NLM / "nlm-config.js", NLM / "nlm-shell.js", FEATURES / "surfaces" / "surfaces.js", FEATURES / "demo-scenes.js"]:
        text = f.read_text(encoding="utf-8")
        names |= set(re.findall(r'"ms:([a-z0-9_]+)"', text))
        names |= set(re.findall(r'\bms\("([a-z0-9_]+)"', text))
    html = (Path(__file__).resolve().parent / "feature-demos.html").read_text(encoding="utf-8")
    names |= set(re.findall(r'class="nlm-ms[^"]*"[^>]*>([a-z0-9_]+)<', html))
    return ",".join(sorted(names))


def head_links() -> list:
    return [
        '<link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&amp;family=Google+Sans+Text:wght@400;500;700&amp;family=Roboto:wght@400;500&amp;display=swap" rel="stylesheet">',
        '<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..24,400,0,0&amp;icon_names='
        + icon_names() + '&amp;display=block" rel="stylesheet">',
        '<link rel="stylesheet" href="/features/nlm/nlm-ui.css">',
        '<link rel="stylesheet" href="/features/surfaces/surfaces.css">',
        '<link rel="stylesheet" href="/features/stage/stage.css">',
    ]


def activate(main: str, feature: str) -> str:
    # Reset every active marker, then set the page's own feature.
    main = main.replace(' selected>', ">")
    main = re.sub(r' is-active(?=")', "", main)
    main = main.replace(' aria-current="page"', "")
    main = re.sub(r'(<article class="md-panel" data-panel="[^"]+" id="panel-[^"]+")(?! hidden)>', r"\1 hidden>", main)

    main = main.replace(f'<option value="{feature}">', f'<option value="{feature}" selected>', 1)
    href = "/features" if feature == "overview" else f"/features/{feature}"
    main = re.sub(
        rf'<a class="md-nav-item( md-nav-overview)?" href="{re.escape(href)}" data-feature="{feature}">',
        lambda m: f'<a class="md-nav-item{m.group(1) or ""} is-active" aria-current="page" href="{href}" data-feature="{feature}">',
        main, count=1)
    main = main.replace(
        f'<article class="md-panel" data-panel="{feature}" id="panel-{feature}" hidden>',
        f'<article class="md-panel is-active" data-panel="{feature}" id="panel-{feature}">', 1)
    return main


PANEL_RE = re.compile(r'\s*<article class="md-panel[^"]*" data-panel="([^"]+)".*?</article>', re.S)


def only_own_panel(main: str, feature: str) -> str:
    """Keep just this page's demo panel. Shipping all 14 panels on every page made
    the feature pages near-duplicates for search engines; demo.js now loads the
    other feature's page when you pick it in the sidebar."""
    return PANEL_RE.sub(lambda m: m.group(0) if m.group(1) == feature else "", main)


def main() -> None:
    source = (Path(__file__).resolve().parent / "feature-demos.html").read_text(encoding="utf-8")
    master = MAIN_RE.search(source).group(0)
    changed = 0
    for page in sorted(FEATURES.glob("*.html")):
        text = page.read_text(encoding="utf-8")
        feature = re.search(r'data-initial-feature="([^"]+)"', text).group(1)
        new = MAIN_RE.sub(lambda _: only_own_panel(activate(master, feature), feature), text, count=1)
        # Drop older copies of the NotebookLM links, then add the current ones.
        new = re.sub(r'\n\s*<link href="https://fonts\.googleapis\.com/css2\?family=(Google\+Sans|Material\+Symbols)[^"]*" rel="stylesheet">', "", new)
        new = re.sub(r'\n\s*<link rel="stylesheet" href="/features/((nlm/)?nlm-ui|surfaces/surfaces|stage/stage)\.css">', "", new)
        anchor = '<link rel="stylesheet" href="/features/features.css">'
        new = new.replace(anchor, anchor + "".join("\n    " + l for l in head_links()), 1)
        demo = '<script src="/features/demo.js"></script>'
        for tag in SCRIPTS_BEFORE_DEMO:
            if tag not in new:
                new = new.replace(demo, tag + "\n    " + demo, 1)
        # the extension's captured screens (scripts/capture-app-ui.js) load before surfaces.js
        screens = '<script src="/features/app/screens.js"></script>'
        surfaces = '<script src="/features/surfaces/surfaces.js"></script>'
        if screens not in new:
            new = new.replace(surfaces, screens + "\n    " + surfaces, 1)
        for tag in reversed(SCRIPTS_AFTER_DEMO):
            if tag not in new:
                new = new.replace(demo, demo + "\n    " + tag, 1)
        if new != text:
            page.write_text(new, encoding="utf-8")
            changed += 1
    print(f"Synced feature pages: {changed} changed")


if __name__ == "__main__":
    main()
