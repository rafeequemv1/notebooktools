#!/usr/bin/env python3
"""Set search titles and descriptions for pages that are hand-written HTML.

    python3 scripts/seo-meta.py

Rewrites <title>, meta description and the og:/twitter: title and description
tags in place, so the text Google shows matches what people search for.
Safe to run again.
"""
from __future__ import annotations

import html
import sys
import re
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "website"

META = {
    "index.html": (
        "NotebookTools: Free NotebookLM Tools, Slide Editor & YouTube Import",
        "Free NotebookLM tools in one Chrome extension (now Gemini Notebook): edit NotebookLM slides as PowerPoint, bulk import YouTube, webpages and AI chats, organise notebooks in a table and export answers.",
    ),
    "features/index.html": (
        "NotebookTools Features: Import, Organise & Export for NotebookLM",
        "Every NotebookTools feature with live demos: one-click import from YouTube, AI chats and webpages, bulk import, notebooks table, slide editor, Drive refresh, Studio files, prompts, exports, slides to blog, carousels and snapshots.",
    ),
    "features/ai-chats.html": (
        "Send ChatGPT, Gemini & Claude Chats to NotebookLM | NotebookTools",
        "Save ChatGPT, Gemini, Claude, Perplexity, Grok and Kimi conversations, Reddit threads, LinkedIn posts and Google Docs to NotebookLM (Gemini Notebook) in one click. Free Chrome extension.",
    ),
    "features/slide-editor.html": (
        "Edit NotebookLM Slides: Real Text, Download PowerPoint | NotebookTools",
        "NotebookLM slide decks are flat images. The NotebookTools slide editor turns them into real text boxes and separate pictures you can edit, then saves PowerPoint, PDF or images. Free, runs in your browser.",
    ),
    "features/flashcards-export.html": (
        "Export NotebookLM Flashcards & Quizzes to Anki, Quizlet, Kahoot | NotebookTools",
        "Send NotebookLM flashcards and quizzes to Anki, Quizlet, Kahoot, Wayground (Quizizz) or Moodle, or save them as CSV, Markdown or a printable worksheet with an answer key. Free Chrome extension.",
    ),
    "features/prompt-queue.html": (
        "NotebookLM Prompt Queue: Run Prompts One After Another | NotebookTools",
        "Line up several NotebookLM prompts and NotebookTools sends each one when the last answer is done, with a pause you choose. Pause or stop any time, then copy or download all the answers.",
    ),
    "features/notebook-tools.html": (
        "NotebookLM Tools Inside Every Notebook | NotebookTools",
        "One slim ribbon inside every NotebookLM notebook: manage and filter sources and Studio files, copy the chat as Markdown, insert and save prompts, create, export, and file notebooks in folders and tags.",
    ),
    "features/carousel.html": (
        "NotebookLM Slide Deck to LinkedIn & Instagram Carousel | NotebookTools",
        "Turn a NotebookLM slide deck into a LinkedIn PDF carousel or Instagram images, 4:5 or square, with your handle and page numbers on every page.",
    ),
    "features/add-webpage.html": (
        "Add Any Webpage to NotebookLM in One Click | NotebookTools",
        "Send the page you're reading to NotebookLM (Gemini Notebook) as a clean source in one click, or add just the text you highlight. Free Chrome extension.",
    ),
    "features/add-youtube.html": (
        "YouTube to NotebookLM: Add Videos & Whole Playlists in 1 Click",
        "Add a YouTube video, a whole playlist or a channel to NotebookLM (Gemini Notebook) straight from the watch page, no copying links. Free Chrome extension; works with public videos that have captions.",
    ),
    "features/bulk-import.html": (
        "Bulk Import Links, Tabs & Playlists into NotebookLM | NotebookTools",
        "Add all your open tabs in one click, tick the videos in a YouTube playlist, or queue every link on a page, and import them into NotebookLM (Gemini Notebook) in one run, with the source limit tracked for you.",
    ),
    "features/chat-export.html": (
        "Export NotebookLM Answers to PDF, Word or Markdown | NotebookTools",
        "Save the last NotebookLM (Gemini Notebook) answer as a clean, print-ready PDF or Word file, or export the whole chat as Markdown, HTML, CSV or PDF.",
    ),
    "features/drive-refresh.html": (
        "Refresh Google Drive Sources in NotebookLM | NotebookTools",
        "See which Google Docs, Sheets and Slides sources in NotebookLM (Gemini Notebook) are out of date and refresh them in bulk, so answers use the latest version.",
    ),
    "features/highlights.html": (
        "Send Highlighted Text to NotebookLM from Any Page | NotebookTools",
        "Highlight a passage on any webpage and send it to a NotebookLM (Gemini Notebook) notebook from the right-click menu, with the page title and link kept as the source.",
    ),
    "features/manage-sources.html": (
        "Manage NotebookLM Sources in Bulk | NotebookTools",
        "Search, sort, select and delete NotebookLM (Gemini Notebook) sources in bulk, find duplicate sources and organise them into folders. Free Chrome extension.",
    ),
    "features/notebooks-hub.html": (
        "Notebooks Table for NotebookLM: Folders, Tags & Search | NotebookTools",
        "See every NotebookLM (Gemini Notebook) notebook in one sortable table or card view, with folders, tags, favourites, source counts and search.",
    ),
    "features/prompts.html": (
        "NotebookLM Prompt Library & Slide Deck Styles | NotebookTools",
        "Ready-made NotebookLM (Gemini Notebook) prompts and slide deck styles you can insert with / in the chat, plus your own saved prompts. Free Chrome extension.",
    ),
    "features/slides-to-blog.html": (
        "NotebookLM Slide Deck to Blog Post with Images | NotebookTools",
        "Turn a NotebookLM (Gemini Notebook) slide deck into a full blog post or handout with every slide embedded as an image. Download as HTML, Word, PDF or Markdown.",
    ),
    "features/snapshots.html": (
        "Screenshot to How-To Guide for NotebookLM | NotebookTools Snapshots",
        "Capture each step of a task with Alt+Shift+S, then turn the screenshots into a written how-to guide with every image in place, using NotebookLM (Gemini Notebook).",
    ),
    "features/studio-podcasts.html": (
        "NotebookLM Studio Files & Podcasts in One Place | NotebookTools",
        "Browse, play, rename and download every NotebookLM (Gemini Notebook) Audio Overview, slide deck and Studio file across all your notebooks.",
    ),
    "features/x-twitter.html": (
        "Import X (Twitter) Posts and Threads into NotebookLM | NotebookTools",
        "Add an X (Twitter) post or a whole thread to NotebookLM (Gemini Notebook) as a clean source in one click. Free Chrome extension.",
    ),
    "blog/is-notebooklm-free.html": (
        "NotebookLM Free: What You Get & How to Start (2026 Guide)",
        "NotebookLM (now Gemini Notebook) is free with any Google account: 100 notebooks, 50 sources each, Audio Overviews included. Free vs paid limits, how to start in 2 minutes, and student tips.",
    ),
    "blog/what-is-notebooklm.html": (
        "What Is NotebookLM (“Notebook LLM”)? Google's AI Notebook Explained",
        "NotebookLM, often searched as “Notebook LLM” and now called Gemini Notebook, is Google's free AI notebook: add PDFs, links and videos, then get cited answers, study guides and Audio Overviews.",
    ),
    "blog/notebooklm-source-limits.html": (
        "NotebookLM Source Limit Reached? Limits by Plan + 4 Fixes (2026)",
        "Free NotebookLM allows 50 sources per notebook and 100 notebooks; Plus 100, Pro 300, Ultra 500+. What to do when a notebook hits its source limit, file size caps and what counts as a source.",
    ),
    "blog/youtube-to-notebooklm.html": (
        'How to Add YouTube Videos to NotebookLM (+ Playlists, 2026)',
        "Paste a public YouTube link with captions as a source and NotebookLM reads its transcript, so you can summarize and quiz yourself on it. How to add whole playlists and fix videos that won't import.",
    ),
    "es/es-notebooklm-gratis.html": (
        "NotebookLM gratis: qué incluye y cómo usarlo paso a paso (2026)",
        "NotebookLM (ahora Gemini Notebook) es gratis con tu cuenta de Google: 100 cuadernos y 50 fuentes en cada uno. Cómo usarlo paso a paso, límites gratis vs de pago y consejos para estudiantes.",
    ),
}


def set_tag(text: str, pattern: str, replacement: str) -> str:
    new, count = re.subn(pattern, lambda _m: replacement, text, count=1, flags=re.S)
    return new if count else text


def apply(path: Path, title: str, desc: str) -> bool:
    text = path.read_text(encoding="utf-8")
    before = text
    t, d = html.escape(title, quote=False).replace('"', '&quot;'), html.escape(desc, quote=False).replace('"', '&quot;')
    text = set_tag(text, r"<title>.*?</title>", f"<title>{t}</title>")
    text = set_tag(text, r'<meta\s+name="description"\s+content="[^"]*"\s*>', f'<meta name="description" content="{d}">')
    text = set_tag(text, r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t}">')
    text = set_tag(text, r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{d}">')
    text = set_tag(text, r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{t}">')
    text = set_tag(text, r'<meta name="twitter:description" content="[^"]*">', f'<meta name="twitter:description" content="{d}">')
    if text != before:
        path.write_text(text, encoding="utf-8")
        return True
    return False


def main() -> None:
    changed = 0
    only = set(sys.argv[1:])
    for rel, (title, desc) in META.items():
        if only and rel not in only:
            continue
        path = SITE / rel
        if not path.exists():
            print("missing", rel)
            continue
        if len(title) > 70 or len(desc) > 200:
            print(f"note: long meta on {rel} ({len(title)}/{len(desc)})")
        changed += apply(path, title, desc)
    print(f"seo-meta: {changed} of {len(META)} pages updated")


if __name__ == "__main__":
    main()
