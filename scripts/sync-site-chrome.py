#!/usr/bin/env python3
"""Apply the shared site chrome (header, footer, fonts, theme) to every page.

The website is plain static HTML with no build step, so the header and footer
are copied into each page. Run this after adding or editing a page so every
page keeps the same navigation:

    python3 scripts/sync-site-chrome.py

It is idempotent: running it twice gives the same result.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "website"

CHROME_STORE = (
    "https://chromewebstore.google.com/detail/"
    "notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj"
)
# The pricing page is English only: translated pages link to their homepage's pricing section.
def pricing_url(lang: str) -> str:
    return "/#pricing" if lang else "/pricing"

FONTS = (
    '<link href="https://fonts.googleapis.com/css2?'
    "family=Google+Sans:wght@400;500;600;700"
    "&amp;family=Google+Sans+Text:wght@400;500;700"
    "&amp;family=Roboto:wght@400;500"
    '&amp;display=swap" rel="stylesheet">'
)
THEME = '<link rel="stylesheet" href="/theme.css">'
SITE_JS = '<script src="/site.js" defer></script>'

CHROME_ICON = (
    '<svg class="chrome-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">'
    '<circle cx="12" cy="12" r="11" fill="#fff"/>'
    '<path d="M12 1a11 11 0 0 1 9.53 5.5H12a5.5 5.5 0 0 0-4.76 2.75L3.47 4.5A11 11 0 0 1 12 1Z" fill="#EA4335"/>'
    '<path d="M21.53 6.5A11 11 0 0 1 12 23l4.76-8.25A5.5 5.5 0 0 0 16.76 9.25 5.5 5.5 0 0 0 12 6.5h9.53Z" fill="#FBBC04"/>'
    '<path d="M12 23A11 11 0 0 1 3.47 4.5l4.77 8.25A5.5 5.5 0 0 0 16.76 14.75L12 23Z" fill="#34A853"/>'
    '<circle cx="12" cy="12" r="4.4" fill="#4285F4" stroke="#fff" stroke-width="1.6"/>'
    "</svg>"
)

# Header and footer text. English here; translations in scripts/i18n-chrome.json.
EN = {
    "features": "Features", "editors": "Editors", "whofor": "Who it's for", "pricing": "Pricing", "blog": "Blog",
    "tools": "Free tools", "support": "Support",
    "students": "Students", "students_d": "Study guides, flashcards and revision podcasts",
    "teachers": "Teachers", "teachers_d": "Lesson plans, quizzes and class materials",
    "researchers": "Researchers", "researchers_d": "Literature reviews and well-managed sources",
    "creators": "Content creators", "creators_d": "Research, scripts, posts and carousels",
    "lawyers": "Lawyers", "lawyers_d": "Case files, contracts and legal research",
    "consultants": "Consultants", "consultants_d": "Client research, interviews and decks",
    "slide_editor": "Slide editor", "slide_editor_d": "Slide deck PDF to editable PowerPoint",
    "ig_editor": "Infographic editor", "ig_editor_d": "Fix text, move cards and icons, download PNG",
    "add_chrome_free": "Add to Chrome — free", "get_pro": "Get Pro — $49", "add_chrome": "Add to Chrome",
    "home_aria": "NotebookTools home", "open_menu": "Open menu", "language": "Language", "main_nav": "Main",
    "footer_blurb": "The Chrome extension for NotebookLM. Import faster, organize every notebook, and get more from your research. Free to start, Pro for life.",
    "product": "Product", "f_students": "For students", "f_teachers": "For teachers", "f_researchers": "For researchers",
    "f_creators": "For content creators", "how": "How it works", "install": "Install", "resources": "Resources",
    "what_is": "What is NotebookLM?", "prompts": "NotebookLM prompts", "styles": "Slide deck styles",
    "tutorial": "Beginner tutorial", "t_edit": "Edit NotebookLM slides (PPTX)", "t_split": "Split PDF for NotebookLM",
    "t_merge": "Merge PDFs", "t_pdftext": "PDF to text", "t_ocr": "Image to text (OCR)",
    "t_prompts": "NotebookLM prompt library", "t_all": "All 19 free tools →", "company": "Company",
    "privacy": "Privacy policy", "terms": "Terms of service", "refunds": "Refund policy", "independent": "An independent tool for NotebookLM. Not affiliated with Google.",
}
_I18N_FILE = Path(__file__).resolve().parent / "i18n-chrome.json"
I18N = json.loads(_I18N_FILE.read_text(encoding="utf-8")) if _I18N_FILE.exists() else {}


def T(lang: str, key: str) -> str:
    return I18N.get(lang, {}).get(key) or EN[key]


AUDIENCES = [
    ("/students", "students", "students", '<path d="M3 9l9-5 9 5-9 5-9-5Z"/><path d="M7 11.5V16c0 1.4 2.2 3 5 3s5-1.6 5-3v-4.5"/>'),
    ("/teachers", "teachers", "teachers", '<rect x="3.5" y="4.5" width="17" height="11" rx="1.5"/><path d="M8 20h8M12 15.5V20"/>'),
    ("/researchers", "researchers", "researchers", '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>'),
    ("/creators", "creators", "creators", '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    ("/lawyers", "lawyers", "lawyers", '<path d="M12 3v18M5 21h14"/><path d="M4 7h16"/><path d="m6 7-3 7a3 3 0 0 0 6 0Z"/><path d="m18 7-3 7a3 3 0 0 0 6 0Z"/>'),
    ("/consultants", "consultants", "consultants", '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>'),
]

EDITORS = [
    ("/tools/edit-notebooklm-slides", "slide_editor", "editor", '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8 20h8M12 16.5V20"/><path d="M7 9h6M7 12h4"/>'),
    ("/tools/edit-notebooklm-infographic", "ig_editor", "infographic", '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 10.5h5"/><rect x="8" y="13.5" width="3" height="4" rx="0.5"/><rect x="13" y="13.5" width="3" height="4" rx="0.5"/>'),
]

# Languages (website/<dir>/), for the language menu
LANGS = [
    ("", "en", "English"), ("es", "es", "Español"), ("pt", "pt-BR", "Português"), ("zh", "zh-Hans", "简体中文"),
    ("zh-tw", "zh-Hant", "繁體中文"), ("vi", "vi", "Tiếng Việt"), ("id", "id", "Bahasa Indonesia"), ("de", "de", "Deutsch"),
    ("fr", "fr", "Français"), ("ja", "ja", "日本語"), ("it", "it", "Italiano"), ("tr", "tr", "Türkçe"), ("ko", "ko", "한국어"),
]
LANG_DIRS = [d for d, _c, _n in LANGS if d]
SHORT = {"zh-tw": "TW"}
# Pages translated under the same path in each language folder (es/students.html ...)
MIRRORED = ["index.html", "features/index.html", "students.html", "teachers.html", "researchers.html", "creators.html",
            "privacy.html", "support.html", "account.html", "notebooklm-slide-styles.html"]
# The slide editor has its own translated slugs (scripts/editor_locales.py, built by build-tools-pages.py)
sys.path.insert(0, str(Path(__file__).resolve().parent))
from editor_locales import EDITOR_LOCALES  # noqa: E402
EDIT_GROUP = {"": "tools/edit-notebooklm-slides.html"}
for _loc in EDITOR_LOCALES:
    _rel = _loc["path"].lstrip("/") + ".html"
    EDIT_GROUP[_rel.split("/")[0]] = _rel
# "Is NotebookLM free?": in these languages the older dedicated page is the one that ranks,
# so the translated blog copy was merged into it (redirects in vercel.json).
FREE_GROUP = {d: (f"{d}/" if d else "") + "blog/is-notebooklm-free.html" for d, _c, _n in LANGS}
FREE_GROUP.update({
    "es": "es/es-notebooklm-gratis.html", "de": "de/ist-notebooklm-kostenlos.html", "fr": "fr/notebooklm-gratuit.html",
    "it": "it/notebooklm-gratis.html", "pt": "pt/notebooklm-gratis.html",
})
FREE_NL = "nl/notebooklm-gratis.html"  # Dutch has no other pages, so it is not in LANGS
BASE = "https://www.notebooktools.com"
# Translated pages still being reviewed: they keep the site chrome, but no other page
# links to them (no hreflang, language menu or localized links) until they are
# removed from this list.
_UNPUB_FILE = Path(__file__).resolve().parent / "i18n-unpublished.txt"
UNPUBLISHED = set(_UNPUB_FILE.read_text().split()) if _UNPUB_FILE.exists() else set()


def url_of(rel: str) -> str:
    """website-relative file -> public path: es/index.html -> /es/, features/index.html -> /features."""
    p = rel[:-5] if rel.endswith(".html") else rel
    if p == "index":
        return "/"
    if p.endswith("/index"):
        p = p[:-6]
        return f"/{p}/" if p in LANG_DIRS else f"/{p}"
    return f"/{p}"


def split_lang(rel: str) -> tuple[str, str]:
    first = rel.split("/")[0] if "/" in rel else ""
    return (first, rel[len(first) + 1:]) if first in LANG_DIRS else ("", rel)


def is_legacy(rel: str) -> bool:
    """Older hand-translated pages (es/es-notebooklm-gratis.html ...) keep their own header and have no English twin."""
    lang, base = split_lang(rel)
    return bool(lang) and rel.startswith(LOCALIZED_DIRS) and "/" not in base and base not in MIRRORED and rel not in EDIT_GROUP.values()


def has_twin(rel: str) -> bool:
    """A page that exists in English under the same path (e.g. es/blog/x.html <-> blog/x.html)."""
    lang, base = split_lang(rel)
    return rel not in EDIT_GROUP.values() and not is_legacy(rel) and (SITE / base).exists()


def equivalents(rel: str) -> dict[str, str]:
    """The same page in every language that has it: {dir: rel}."""
    if rel in EDIT_GROUP.values():
        group = dict(EDIT_GROUP)
    elif rel in FREE_GROUP.values() or rel == FREE_NL:
        group = dict(FREE_GROUP)
    elif has_twin(rel):
        base = split_lang(rel)[1]
        group = {d: (f"{d}/" if d else "") + base for d, _c, _n in LANGS}
    else:
        return {}
    return {d: r for d, r in group.items() if (SITE / r).exists() and r not in UNPUBLISHED}


_URLMAP: dict[str, dict[str, str]] = {}


def url_map(lang: str) -> dict[str, str]:
    """English path -> this language's path, for every page translated into it."""
    if lang not in _URLMAP:
        m = {}
        if lang and (SITE / lang).is_dir():
            for f in (SITE / lang).rglob("*.html"):
                rel = f.relative_to(SITE).as_posix()
                if has_twin(rel) and rel not in UNPUBLISHED:
                    m[url_of(split_lang(rel)[1])] = url_of(rel)
        if lang in EDIT_GROUP and (SITE / EDIT_GROUP[lang]).exists():
            m[url_of(EDIT_GROUP[""])] = url_of(EDIT_GROUP[lang])
        if lang in FREE_GROUP and (SITE / FREE_GROUP[lang]).exists():
            m[url_of(FREE_GROUP[""])] = url_of(FREE_GROUP[lang])
        _URLMAP[lang] = m
    return _URLMAP[lang]


A_TAG_RE = re.compile(r"<a\b[^>]*>")
HREF_RE = re.compile(r'href="(/[^"#?]*)([#?][^"]*)?"')


def localize_links(html: str, lang: str) -> str:
    """On a page in another language, point links at that language's version where one exists."""
    m = dict(url_map(lang)) if lang else {}
    # Links that point at an unpublished translation go back to the English page
    for rel in UNPUBLISHED:
        if split_lang(rel)[0] == lang:
            m[url_of(rel)] = url_of(split_lang(rel)[1])
    if not lang or not m:
        return html

    def fix_tag(tag: re.Match) -> str:
        t = tag.group(0)
        if "hreflang=" in t:
            return t
        def fix(h: re.Match) -> str:
            path, rest = h.group(1), h.group(2) or ""
            return f'href="{m[path]}{rest}"' if path in m else h.group(0)
        return HREF_RE.sub(fix, t, count=1)

    return A_TAG_RE.sub(fix_tag, html)


HREFLANG_LINE_RE = re.compile(r'[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n')


def set_hreflang(html: str, rel: str) -> str:
    """Translated pages list every language version (and English as x-default)."""
    eq = equivalents(rel)
    in_free = rel in FREE_GROUP.values() or rel == FREE_NL
    if not eq or not (has_twin(rel) or in_free):
        return html
    lines = [f'    <link rel="alternate" hreflang="{c}" href="{BASE}{url_of(eq[d])}">' for d, c, _n in LANGS if d in eq]
    lines.append(f'    <link rel="alternate" hreflang="x-default" href="{BASE}{url_of(eq[""])}">' if "" in eq else "")
    block = "\n".join(x for x in lines if x) + "\n"
    out = HREFLANG_LINE_RE.sub("", html)
    m = re.search(r'[ \t]*<link rel="canonical"[^>]*>\n', out)
    if not m:
        return html
    return out[:m.end()] + block + out[m.end():]


GLOBE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/></svg>'


def lang_of(rel: str) -> str:
    return split_lang(rel)[0]


def lang_menu(rel: str) -> str:
    cur = lang_of(rel)
    eq = equivalents(rel)
    code = SHORT.get(cur) or next(c for d, c, _n in LANGS if d == cur).split("-")[0].upper()
    items = "\n".join(
        f'              <a class="nav-menu-item nav-lang-item" href="{url_of(eq[d]) if d in eq else (f"/{d}/" if d else "/")}" hreflang="{c}" lang="{c}"{" aria-current=\"true\"" if d == cur else ""}>'
        f'<span class="nav-menu-text"><strong>{n}</strong></span></a>'
        for d, c, n in LANGS)
    return f"""          <div class="nav-menu nav-lang">
            <button type="button" class="nav-menu-btn nav-lang-btn" aria-expanded="false" aria-haspopup="true" aria-label="{T(cur, "language")}">{GLOBE}<span>{code}</span><svg class="nav-menu-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
            <div class="nav-menu-panel nav-lang-panel">
{items}
            </div>
          </div>"""


NAV = [
    ("/features", "features", "features"),
    ("@editors", "editors", None),
    ("@audiences", "whofor", None),
    ("/pricing", "pricing", "pricing"),
    ("/blog", "blog", "blog"),
    ("/tools", "tools", "tools"),
    ("/support", "support", "support"),
]


def section_of(rel: str) -> str | None:
    lang, base = split_lang(rel)
    if lang and (has_twin(rel) or rel in EDIT_GROUP.values()):
        rel = EDIT_GROUP[""] if rel in EDIT_GROUP.values() else base
    if rel == "tools/edit-notebooklm-infographic.html":
        return "infographic"
    if rel == "tools/edit-notebooklm-slides.html" or rel.startswith(("es/editar-", "pt/editar-", "zh-tw/edit-")):
        return "editor"
    if rel.startswith("features/"):
        return "features"
    if rel.startswith("blog/"):
        return "blog"
    if rel.startswith("tools/"):
        return "tools"
    if rel == "support.html":
        return "support"
    if rel == "pricing.html":
        return "pricing"
    if rel in ("researchers.html", "creators.html", "teachers.html", "students.html", "lawyers.html", "consultants.html"):
        return rel[:-5]
    return None


def header_html(rel: str) -> str:
    current = section_of(rel)
    lang = lang_of(rel)
    links = []
    for href, label, key in NAV:
        if href in ("@audiences", "@editors"):
            group = AUDIENCES if href == "@audiences" else EDITORS
            on = current in [k for _h, _l, k, _i in group]
            items = "\n".join(
                f'              <a class="nav-menu-item" href="{h}"{" aria-current=\"page\"" if k == current else ""}>'
                f'<span class="nav-menu-ico" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ico}</svg></span>'
                f'<span class="nav-menu-text"><strong>{l}</strong><small>{d}</small></span></a>'
                for h, l, k, ico in group for d in [T(lang, l + "_d")] for l in [T(lang, l)])
            links.append(f"""          <div class="nav-menu">
            <button type="button" class="nav-menu-btn{" is-current" if on else ""}" aria-expanded="false" aria-haspopup="true">{T(lang, label)}<svg class="nav-menu-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
            <div class="nav-menu-panel">
{items}
            </div>
          </div>""")
            continue
        attr = ' aria-current="page"' if key and key == current else ""
        if href == "/pricing":
            href = pricing_url(lang)
        links.append(f'          <a href="{href}"{attr}>{T(lang, label)}</a>')
    links.append(lang_menu(rel))
    nav = "\n".join(links)
    return f"""<header class="site-header">
      <div class="site-header-inner">
        <a class="logo" href="/" aria-label="{T(lang, "home_aria")}">
          <img class="logo-img logo-mark-header" src="/assets/logo-mark-32.png" alt="" width="32" height="32">
          <span class="logo-text">NotebookTools</span>
        </a>
        <nav class="site-nav" id="site-nav" aria-label="{T(lang, "main_nav")}">
{nav}
          <div class="site-nav-actions">
            <a class="button button-primary" href="{CHROME_STORE}" target="_blank" rel="noopener noreferrer">{CHROME_ICON}{T(lang, "add_chrome_free")}</a>
            <a class="button button-ghost" href="{pricing_url(lang)}">{T(lang, "get_pro")}</a>
          </div>
        </nav>
        <div class="header-actions">
          <a class="button button-primary button-sm header-cta" href="{CHROME_STORE}" target="_blank" rel="noopener noreferrer">{CHROME_ICON}<span>{T(lang, "add_chrome")}</span></a>
          <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="{T(lang, "open_menu")}">
            <span></span><span></span>
          </button>
        </div>
      </div>
    </header>"""


def footer_html(lang: str) -> str:
    t = lambda k: T(lang, k)  # noqa: E731
    return f"""<footer class="site-footer">
      <div class="site-footer-inner">
        <div class="footer-top">
          <div class="footer-brand">
            <a class="logo" href="/" aria-label="{t('home_aria')}">
              <img class="logo-img logo-mark-header" src="/assets/logo-mark-32.png" alt="" width="32" height="32">
              <span class="logo-text">NotebookTools</span>
            </a>
            <p>{t('footer_blurb')}</p>
            <a class="header-chrome footer-chrome" href="{CHROME_STORE}" target="_blank" rel="noopener noreferrer">{CHROME_ICON}<span>{t('add_chrome')}</span></a>
          </div>
          <nav class="footer-col" aria-label="Product">
            <h2>{t('product')}</h2>
            <a href="/features">{t('features')}</a>
            <a href="/students">{t('f_students')}</a>
            <a href="/teachers">{t('f_teachers')}</a>
            <a href="/researchers">{t('f_researchers')}</a>
            <a href="/creators">{t('f_creators')}</a>
            <a href="/#how-it-works">{t('how')}</a>
            <a href="{pricing_url(lang)}">{t('pricing')}</a>
            <a href="/#install">{t('install')}</a>
          </nav>
          <nav class="footer-col" aria-label="Resources">
            <h2>{t('resources')}</h2>
            <a href="/blog">{t('blog')}</a>
            <a href="/blog/what-is-notebooklm">{t('what_is')}</a>
            <a href="/blog/best-notebooklm-prompts">{t('prompts')}</a>
            <a href="/notebooklm-slide-styles">{t('styles')}</a>
            <a href="/blog/notebooklm-tutorial-beginners">{t('tutorial')}</a>
          </nav>
          <nav class="footer-col" aria-label="Free tools">
            <h2>{t('tools')}</h2>
            <a href="/tools/edit-notebooklm-slides">{t('t_edit')}</a>
            <a href="/tools/split-pdf-for-notebooklm">{t('t_split')}</a>
            <a href="/tools/merge-pdf">{t('t_merge')}</a>
            <a href="/tools/pdf-to-text">{t('t_pdftext')}</a>
            <a href="/tools/image-to-text-ocr">{t('t_ocr')}</a>
            <a href="/tools/notebooklm-prompts">{t('t_prompts')}</a>
            <a href="/tools">{t('t_all')}</a>
          </nav>
          <nav class="footer-col" aria-label="Company">
            <h2>{t('company')}</h2>
            <a href="/support">{t('support')}</a>
            <a href="/privacy">{t('privacy')}</a>
            <a href="/terms">{t('terms')}</a>
            <a href="/refunds">{t('refunds')}</a>
            <a href="https://github.com/rafeequemv1/notebooktools" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://notebooklm.google.com/" target="_blank" rel="noreferrer">NotebookLM ↗</a>
          </nav>
        </div>
        <div class="footer-bottom">
          <p>© 2026 NotebookTools</p>
          <p>{t('independent')}</p>
        </div>
      </div>
    </footer>"""


HEADER_RE = re.compile(r'<header class="site-header">.*?</header>', re.S)
FOOTER_RE = re.compile(r'<footer class="site-footer">.*?</footer>', re.S)
# Only the text fonts (Google Sans) are shared. Other font links, such as the
# Material Symbols icon font on the feature pages, are left alone.
FONT_RE = re.compile(r'<link href="https://fonts\.googleapis\.com/css2\?family=Google\+Sans[^"]*" rel="stylesheet">')
STYLESHEET_RE = re.compile(r'<link rel="stylesheet" href="[^"]*(styles|features)\.css">')


# Translated pages carry their own translated header and footer; never
# overwrite them with the English chrome.
LOCALIZED_DIRS = ("de/", "es/", "fr/", "it/", "nl/", "pt/")


LANG_BLOCK_RE = re.compile(r'\n\s*<div class="nav-menu nav-lang">.*?\n          </div>(?=\n)', re.S)


def add_lang_menu(path: Path, rel: str) -> bool:
    """A translated page keeps its own header; only the language menu is put in (or refreshed)."""
    src = path.read_text(encoding="utf-8")
    out = LANG_BLOCK_RE.sub("", src)
    m = re.search(r'\n\s*<div class="site-nav-actions">', out)
    if not m or 'class="site-header"' not in out:
        return False
    out = out[:m.start()] + "\n" + lang_menu(rel) + out[m.start():]
    if out != src:
        path.write_text(out, encoding="utf-8")
        return True
    return False

UI_SCRIPT_RE = re.compile(r'[ \t]*<script src="/i18n/[\w-]+\.js"></script>\n')


def ui_scripts(html: str, lang: str) -> str:
    """Translated pages whose scripts build English text get the UI translation table
    (/i18n/<lang>.js) and the translator (/i18n/ui.js) just before site.js."""
    out = UI_SCRIPT_RE.sub("", html)
    if not lang or not re.search(r'src="/(?:script\.js|tools/)', out):
        return out
    # the infographic editor shares the slide editor's interface translations
    if 'src="/tools/slide-editor.js"' in out and 'src="/tools/editor-i18n.js"' not in out:
        out = out.replace('<script src="/tools/slide-editor.js">', '<script src="/tools/editor-i18n.js"></script>\n    <script src="/tools/slide-editor.js">', 1)
    m = re.search(r'([ \t]*)<script src="/site\.js"', out)
    if not m or not (SITE / "i18n" / f"{lang}.js").exists():
        return out
    ind = m.group(1)
    tags = f'{ind}<script src="/i18n/{lang}.js"></script>\n{ind}<script src="/i18n/ui.js"></script>\n'
    return out[:m.start()] + tags + out[m.start():]


def sync(path: Path) -> bool:
    rel = path.relative_to(SITE).as_posix()
    lang, base = split_lang(rel)
    if is_legacy(rel):
        changed = add_lang_menu(path, rel)
        src = path.read_text(encoding="utf-8")
        out = ui_scripts(localize_links(set_hreflang(src, rel), lang), lang)
        if out != src:
            path.write_text(out, encoding="utf-8")
            return True
        return changed
    src = path.read_text(encoding="utf-8")
    out = src

    if not HEADER_RE.search(out):
        print(f"  skip (no site header): {rel}")
        return False
    out = HEADER_RE.sub(lambda _: header_html(rel), out, count=1)

    if FOOTER_RE.search(out):
        out = FOOTER_RE.sub(lambda _: footer_html(lang), out, count=1)
    else:
        # Put the footer after </main> (or before the closing body tag).
        anchor = "</main>" if "</main>" in out else "</body>"
        i = out.rfind(anchor)
        if anchor == "</main>":
            i += len(anchor)
        out = out[:i] + "\n\n    " + footer_html(lang) + "\n" + out[i:]

    # Normalise stylesheet paths to absolute so every page shares one cache entry.
    out = re.sub(r'href="(?:\.\./)*styles\.css"', 'href="/styles.css"', out)

    first_font = FONT_RE.search(out)
    if first_font:
        # Replace every Google Fonts link with the single shared one.
        start = first_font.start()
        out = FONT_RE.sub("", out)
        out = out[:start] + FONTS + out[start:]
    if THEME not in out:
        last = None
        for m in STYLESHEET_RE.finditer(out):
            last = m
        if last is None:
            print(f"  warn (no stylesheet link): {rel}")
        else:
            out = out[: last.end()] + "\n    " + THEME + out[last.end():]

    out = set_hreflang(out, rel)
    out = localize_links(out, lang)

    if SITE_JS not in out:
        i = out.rfind("</body>")
        out = out[:i] + "  " + SITE_JS + "\n  " + out[i:]
    out = ui_scripts(out, lang)

    if out != src:
        path.write_text(out, encoding="utf-8")
        return True
    return False


def main() -> int:
    pages = sorted(SITE.rglob("*.html"))
    changed = sum(sync(p) for p in pages)
    print(f"Synced site chrome: {changed} of {len(pages)} pages changed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
