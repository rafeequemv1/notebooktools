#!/usr/bin/env python3
"""Prompt collections: /tools/notebooklm-prompts/<type or job> (+ Markdown twins), their
sitemap rows and the "by output / by job" links on the library page.

    python3 scripts/build-prompt-collections.py && python3 scripts/sync-site-chrome.py

Text lives in prompt_collections.py; shared page parts come from build-tools-pages.py.
"""
from __future__ import annotations

import html
import importlib.util
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
spec = importlib.util.spec_from_file_location("tools_pages", HERE / "build-tools-pages.py")
T = importlib.util.module_from_spec(spec)
spec.loader.exec_module(T)
from prompt_collections import JOBS, TYPES  # noqa: E402

E, BASE = T.E, T.BASE
SITE = HERE.parent / "website"
UPDATED, UPDATED_LABEL = "2027-01-02", "January 2, 2027"
ROOT_PATH = "/tools/notebooklm-prompts"
SLIDES = [("/notebooklm-slide-styles", "Slide deck styles with previews"), ("/blog/notebooklm-slide-prompts", "Slide deck prompts")]
STUDY = ("/blog/notebooklm-prompts-for-studying", "Prompts for students")
BLANK = re.compile(r"\[([A-Z][A-Z0-9 ,’'\-]*(?:, e\.g\. [^\]]+)?)\]")


def plain(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s))


def prompt_html(s: str) -> str:
    return BLANK.sub(lambda m: f'<span class="pp-blank">[{m[1]}]</span>', E(s))


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def hub_links(skip: str = "") -> str:
    def row(items):
        return "".join(f'<li><a href="{u}">{E(t)}</a></li>' for u, t in items if u != skip)
    types = [(f"{ROOT_PATH}/{c['slug']}", c["short"]) for c in TYPES] + SLIDES
    jobs = [(f"{ROOT_PATH}/{c['slug']}", c["short"]) for c in JOBS] + [STUDY]
    return f"<h3>By output</h3><ul>{row(types)}</ul><h3>By job</h3><ul>{row(jobs)}</ul>"


def page(c: dict, data: dict) -> tuple[str, str]:
    path = f"{ROOT_PATH}/{c['slug']}"
    dests = data["destinations"]
    is_type = "dest" in c
    if is_type:
        wanted = {c["dest"], c.get("also")}
        library = [p for p in data["prompts"] if p["dest"] in wanted]
    else:
        library = [p for p in data["prompts"] if c["job"] in p["jobs"]]
    used = list(dict.fromkeys(p[1] for p in c["prompts"]))
    faq = [(q, plain(a)) for q, a in c["faq"]]
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "name": c["title"], "description": c["description"], "url": BASE + path,
         "dateModified": UPDATED, "isAccessibleForFree": True,
         "publisher": {"@type": "Organization", "name": "NotebookTools", "url": BASE}},
        {"@type": "ItemList", "name": c["h1"], "itemListElement": [
            {"@type": "ListItem", "position": i, "name": p[0], "url": f"{BASE}{path}#{slug(p[0])}"} for i, p in enumerate(c["prompts"], 1)]},
        T.faq_schema(faq),
        T.breadcrumb([("Home", "/"), ("Free tools", "/tools"), ("NotebookLM Prompt Library", ROOT_PATH), (c["short"], path)]),
    ]}
    cards = "".join(f"""
        <section class="pc-card" id="{slug(t)}">
          <div class="pc-head"><h3>{E(t)}</h3><span class="pc-dest" style="--c:{dests[d]['color']}">{E(dests[d]['label'])}</span></div>
          <pre class="pp-prompt">{prompt_html(x)}</pre>
          <div class="pc-foot"><p>{E(n)}</p><button type="button" class="tool-btn" data-copy-prompt>Copy prompt</button></div>
        </section>""" for t, d, x, n in c["prompts"])
    where = "".join(f"<li><strong>{E(dests[d]['label'])}:</strong> {E(' '.join(dests[d]['where']))}</li>" for d in used)
    tips = "".join(f"<li><strong>{E(a)}.</strong> {b}</li>" for a, b in c["tips"])
    lib = "".join(f'<li><a href="{ROOT_PATH}/{p["id"]}">{E(p["title"])}</a>: {E(p["summary"])}</li>' for p in library)
    faq_html = "".join(f"<h3>{E(q)}</h3><p>{a if '<a ' in a else E(a)}</p>" for q, a in c["faq"])
    links = "".join(f'<li><a href="{u}">{E(t)}</a></li>' for u, t in c["links"])
    out = f"""{T.head(c['title'], c['description'], path, schema)}
  <body>
    <header class="site-header"></header>

    <main class="tools-main">
      <nav class="blog-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/tools">Free tools</a> <span aria-hidden="true">/</span> <a href="{ROOT_PATH}">Prompt library</a> <span aria-hidden="true">/</span> <span>{E(c['short'])}</span></nav>
      <section class="tools-hero">
        <p class="eyebrow">Free NotebookLM prompts</p>
        <h1>{E(c['h1'])}</h1>
        <div class="post-answer"><p class="post-answer-label">Short answer</p><p>{E(c['answer'])}</p></div>
        <div class="tools-badges">
          <span class="tools-badge">{T.CHECK}Free, no sign-up</span>
          <span class="tools-badge">Updated <time datetime="{UPDATED}">{UPDATED_LABEL}</time></span>
        </div>
      </section>

      <div class="pc-list" aria-label="Prompts">
        <h2 id="prompts">The prompts</h2>{cards}
      </div>

      <aside class="tool-cta" aria-label="NotebookTools Chrome extension">
        <p><strong>Keep these one keystroke away.</strong> Save your favourites in NotebookTools, then type / in the NotebookLM chat to insert one. Free Chrome extension.</p>
        <a class="button" href="{T.CHROME_STORE}" target="_blank" rel="noopener noreferrer">Add to Chrome, free</a>
      </aside>

      <article class="tools-copy">
        <h2 id="where">Where to paste {'them' if len(used) > 1 else 'it'}</h2>
        <ul>{where}</ul>
        <h2 id="tips">Tips for better results</h2>
        <ul>{tips}</ul>
        <h2 id="library">More in the prompt library</h2>
        <p>These have fill-in blanks and a worked example.</p>
        <ul>{lib}</ul>
        <h2 id="faq">FAQ</h2>
        {faq_html}
        <h2 id="related">Related guides</h2>
        <ul>{links}</ul>
        <h2 id="more">More NotebookLM prompts</h2>
        {hub_links(path)}
        <p>Also available as <a href="{path}.md">Markdown</a>.</p>
      </article>
    </main>

    <footer class="site-footer"></footer>
    <script src="/tools/tools.js"></script>
    <script>
      document.querySelectorAll("[data-copy-prompt]").forEach((b) => b.addEventListener("click", () =>
        NTTools.copy(b.closest(".pc-card").querySelector("pre").textContent, b)));
    </script>
  </body>
</html>
"""
    md = f"# {c['h1']}\n\n> {c['answer']}\n\n- Page: {BASE}{path}\n- Updated: {UPDATED}\n\n## The prompts\n"
    md += "".join(f"\n### {t}\n\nPaste in: {dests[d]['label']}\n\n```\n{x}\n```\n\n{n}\n" for t, d, x, n in c["prompts"])
    md += "\n## Where to paste\n\n" + "\n".join(f"- {dests[d]['label']}: {' '.join(dests[d]['where'])}" for d in used)
    md += "\n\n## Tips\n\n" + "\n".join(f"- **{a}.** {plain(b)}" for a, b in c["tips"])
    md += "\n\n## FAQ\n" + "".join(f"\n### {q}\n\n{a}\n" for q, a in faq)
    md += f"\nNotebookTools is independent and not affiliated with Google. Chrome extension: {T.CHROME_STORE}\n"
    return out, md


def between(s: str, name: str, new: str, before: str) -> str:
    """Put new between <!-- name --> marks, adding the marks ahead of `before` the first time."""
    a, b = f"<!-- {name} -->", f"<!-- /{name} -->"
    if a in s:
        return s[:s.index(a)] + a + new + b + s[s.index(b) + len(b):]
    assert s.count(before) == 1, (name, s.count(before))
    return s.replace(before, f"{a}{new}{b}\n        {before}")


def main() -> None:
    data = T.load_prompts()
    for c in TYPES + JOBS:
        h, md = page(c, data)
        (T.PROMPT_DIR / f"{c['slug']}.html").write_text(h, encoding="utf-8")
        (T.PROMPT_DIR / f"{c['slug']}.md").write_text(md, encoding="utf-8")
    lib = SITE / "tools" / "notebooklm-prompts.html"
    s = lib.read_text(encoding="utf-8")
    s = between(s, "collections", f'<h2 id="collections">Prompts by output and by job</h2>{hub_links()}', '<h2 id="related">')
    lib.write_text(s, encoding="utf-8")
    sm = SITE / "sitemap.xml"
    s = sm.read_text(encoding="utf-8")
    for c in TYPES + JOBS:
        u = f"{BASE}{ROOT_PATH}/{c['slug']}"
        if f"<loc>{u}</loc>" in s:
            s = re.sub(rf"(<loc>{re.escape(u)}</loc>\s*<lastmod>)[\d-]+", rf"\g<1>{UPDATED}", s)
        else:
            s = s.replace("</urlset>", f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{UPDATED}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n</urlset>")
    sm.write_text(s, encoding="utf-8")
    print("built", len(TYPES + JOBS), "collections")


if __name__ == "__main__":
    main()
