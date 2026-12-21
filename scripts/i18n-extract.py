#!/usr/bin/env python3
"""Collect the extension's translatable strings and write _locales.

Strings are marked in code as T("English"), ntT("English") or
NotebookToolsI18n.tr("English"), and in HTML/templates with data-tr (element
text) or data-tr-title / data-tr-aria-label / data-tr-placeholder. Each gets
the key "x" + FNV-1a hash of the English text, the same key i18n.js computes.

Translations live in scripts/i18n/<locale>.json as {"English": "Translated"}.
Run after changing strings or translations:

    python3 scripts/i18n-extract.py          # write _locales
    python3 scripts/i18n-extract.py --check  # list strings missing a translation
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXT = ROOT / "notebooktools-extension"
TRANSLATIONS = Path(__file__).resolve().parent / "i18n"
LOCALES = ["de", "es", "fr", "id", "it", "ja", "ko", "pt_BR", "tr", "vi", "zh_CN", "zh_TW"]
# Settings ids used by the old in-file MESSAGES table in i18n.js
LEGACY_IDS = {"es": "es", "de": "de", "fr": "fr", "pt_BR": "pt", "ja": "ja", "zh_CN": "zh"}

# Files whose local T() is the translator (others use ntT / NotebookToolsI18n.tr)
LOCAL_T = {"notebooklm-ribbon.js", "sidepanel.js", "platform-button.js", "youtube-inject.js", "platform-import.js", "youtube-import.js"}

# Store listing and manifest strings: fixed keys (manifest uses __MSG_key__)
STORE = {
    "extName": "NotebookTools — Import, Organize & Export for NotebookLM & Gemini Notebook",
    "extDescription": "Import ChatGPT, Claude, YouTube, X, Reddit and webpages into NotebookLM (Gemini Notebook), and organize every notebook in one table.",
    "extActionTitle": "NotebookTools — Import, Organize & Export for NotebookLM & Gemini Notebook",
    "cmdCaptureSnapshot": "Capture snapshot area (drag to select, then annotate)",
}


def key_of(english: str) -> str:
    h = 0x811C9DC5
    data = english.encode("utf-16-le")
    for i in range(0, len(data), 2):
        h ^= data[i] | (data[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    digits = "0123456789abcdefghijklmnopqrstuvwxyz"
    out = ""
    while True:
        h, r = divmod(h, 36)
        out = digits[r] + out
        if not h:
            break
    return "x" + out


def js_unescape(s: str) -> str:
    return re.sub(r"\\(.)", lambda m: {"n": "\n", "t": "\t"}.get(m.group(1), m.group(1)), s)


def collect() -> list[str]:
    found: dict[str, None] = {}
    call = r'(?<![\w.])(?:ntT|L|NotebookToolsI18n\.tr|NotebookToolsI18n\?\.tr){t}\(\s*"((?:[^"\\]|\\.)*)"'
    for path in sorted(EXT.rglob("*")):
        if path.suffix not in (".js", ".html") or "vendor" in path.parts or "_locales" in path.parts:
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        pattern = call.format(t="")
        if path.name in LOCAL_T:
            pattern = r'(?<![\w.])(?:T|escT|ntT|NotebookToolsI18n\.tr)\(\s*"((?:[^"\\]|\\.)*)"'
        for m in re.finditer(pattern, text):
            found[js_unescape(m.group(1))] = None
        for m in re.finditer(r"<(\w+)((?:\s[^<>]*)?)\sdata-tr(?=[\s>])([^<>]*)>([^<>]+)</\1>", text):
            value = m.group(4).strip()
            if value and "${" not in value:
                found[value] = None
        for m in re.finditer(r"<(?!/)[a-zA-Z][^<>]*>", text):
            tag = m.group(0)
            for attr in ("title", "aria-label", "placeholder"):
                if f"data-tr-{attr}" in tag:
                    v = re.search(rf'\s{attr}="([^"$]+)"', tag)
                    if v:
                        found[v.group(1)] = None
    # Strings passed through T() as variables: their tables
    plan = (EXT / "plan-gate.js").read_text(encoding="utf-8")
    block = plan[plan.index("const PRO_FEATURES = {"): plan.index("};", plan.index("const PRO_FEATURES = {"))]
    found.update({v: None for v in re.findall(r':\s*"([^"]+)"', block)})
    block = plan[plan.index("const PRO_LIST = ["): plan.index("];", plan.index("const PRO_LIST = ["))]
    found.update({v: None for v in re.findall(r'"([^"]+)"', block)})
    found.update({v: None for v in re.findall(r'what:\s*"([^"]+)"', plan)})
    found["This feature"] = None
    settings = (EXT / "settings.js").read_text(encoding="utf-8")
    block = settings[settings.index("YOUTUBE_STUDIO_ARTIFACT_TYPES = ["): settings.index("];", settings.index("YOUTUBE_STUDIO_ARTIFACT_TYPES = ["))]
    found.update({v: None for v in re.findall(r'label:\s*"([^"]+)"', block)})
    found["output"] = None
    found["Plain text"] = None  # chat-export.js format label shown in the Export menu
    return list(found)


def legacy_messages() -> dict:
    """The MESSAGES table already in i18n.js (Settings labels), via node."""
    script = (
        "global.chrome={storage:{local:{get:async()=>({})},onChanged:{addListener(){}}},i18n:{getMessage:()=>'',getUILanguage:()=>'en'},runtime:{getURL:x=>x}};"
        "global.location={protocol:'https:'};global.navigator={language:'en'};"
        "const src=require('fs').readFileSync(process.argv[1],'utf8');"
        "const m=src.slice(src.indexOf('const MESSAGES = '), src.indexOf('// Languages the add-on ships in'));"
        "eval(m.replace('const MESSAGES =','global.MESSAGES ='));console.log(JSON.stringify(MESSAGES));"
    )
    out = subprocess.run(["node", "-e", script, str(EXT / "i18n.js")], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def message(text: str) -> dict:
    return {"message": text.replace("$", "$$")}


def main() -> None:
    strings = collect()
    legacy = legacy_messages()
    en_legacy = legacy["en"]

    keys = {}
    for s in strings:
        k = key_of(s)
        if k in keys and keys[k] != s:
            sys.exit(f"Hash collision: {s!r} and {keys[k]!r}")
        keys[k] = s

    if "--check" in sys.argv:
        for loc in LOCALES:
            tr = json.loads((TRANSLATIONS / f"{loc}.json").read_text(encoding="utf-8")) if (TRANSLATIONS / f"{loc}.json").exists() else {}
            needed = set(strings) | set(STORE.values()) | ({v for v in en_legacy.values()} if loc not in LEGACY_IDS else set())
            missing = sorted(s for s in needed if s not in tr)
            print(f"{loc}: {len(missing)} missing")
            for s in missing[:400]:
                print("   ", json.dumps(s, ensure_ascii=False))
        return

    (TRANSLATIONS).mkdir(exist_ok=True)
    (TRANSLATIONS / "strings.json").write_text(json.dumps(sorted(set(strings) | set(STORE.values()) | set(en_legacy.values())), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    def write(loc: str, translate) -> int:
        out = {}
        for k, v in STORE.items():
            t = translate(v)
            if t:
                out[k] = message(t)
        for k, v in en_legacy.items():
            t = legacy.get(LEGACY_IDS.get(loc, ""), {}).get(k) or translate(v)
            if t:
                out[k] = message(t)
        for k, v in keys.items():
            t = translate(v)
            if t:
                out[k] = message(t)
        folder = EXT / "_locales" / loc
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "messages.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        return len(out)

    total = write("en", lambda s: s)
    print(f"en: {total} messages")
    for loc in LOCALES:
        path = TRANSLATIONS / f"{loc}.json"
        tr = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
        n = write(loc, lambda s: tr.get(s))
        print(f"{loc}: {n} of {total}")


if __name__ == "__main__":
    main()
