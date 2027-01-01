#!/usr/bin/env python3
"""Comparison pages (/compare/*) and /organize-notebooklm-notebooks.

    python3 scripts/build-commercial-pages.py
    python3 scripts/sync-site-chrome.py

Competitor facts come from each product's own page or store listing on the
CHECKED date. Re-check them before changing that date.
"""
from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from converter_pages import table  # noqa: E402


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, HERE / file)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


B = load("tools_pages", "build-tools-pages.py")
MD = load("page_markdown", "build-page-markdown.py")
CHECKED = "December 21, 2026"
STORE = f'<a href="{B.CHROME_STORE}" target="_blank" rel="noopener noreferrer">'
NOTE = (f'<p><strong>Disclosure:</strong> we make NotebookTools. Facts about other products come from their own websites and store listings, checked on {CHECKED}. '
        'We did not test them side by side, and prices change, so check the current page before you buy. None of these products is made or endorsed by Google.</p>')
PLAN = table(["NotebookTools", "Free", "Pro, $49 once"], [
    ["Imports (YouTube, playlists, web pages, tabs, links)", "Unlimited", "Unlimited"],
    ["Slide editor with PowerPoint download", "Unlimited", "Unlimited"],
    ["Flashcards and quizzes to Anki, Quizlet, Kahoot, Moodle", "Unlimited", "Unlimited"],
    ["Folders and tags", "3 folders, 5 tags", "Unlimited"],
    ["Chat export to PDF, Word, Markdown", "5 a day", "Unlimited"],
    ["Source manager and Drive refresh", "Duplicate scan, 3 refreshes a day", "Bulk delete and refresh"],
    ["Bulk notebook actions, compare and merge", "Not included", "Included"]])


def versus(slug, other, title, desc, answer, rows, ours, theirs, extra, price, faq, links, card):
    body = NOTE + f"""
<h2 id="table">NotebookTools vs {other} at a glance</h2>""" + table(["", "NotebookTools", other], rows) + f"""
<p>"Not listed" means the product's own page doesn't mention it. It may still exist.</p>
<h2 id="choose-them">Choose {other} if</h2><ul>{''.join(f'<li>{x}</li>' for x in theirs)}</ul>
<h2 id="choose-us">Choose NotebookTools if</h2><ul>{''.join(f'<li>{x}</li>' for x in ours)}</ul>
{extra}
<h2 id="price">What you pay</h2>{price}{PLAN}
<p>Pro has a <a href="/refunds">14-day money-back guarantee</a>. <a href="/#pricing">See the full plan table</a>.</p>
<h2 id="try">How to test both in ten minutes</h2>
<ol>
<li>Make a scratch notebook so your real ones stay untouched.</li>
<li>Import the same YouTube playlist and five web links with each extension.</li>
<li>Do the job you need most, such as exporting a deck, filing notebooks or saving a chat.</li>
<li>Note where each free plan stops, then remove the one you don't keep. Two extensions changing the same NotebookLM page can get in each other's way.</li>
</ol>"""
    return dict(path=f"/compare/{slug}", crumb=f"NotebookTools vs {other}", h1=f"NotebookTools vs {other}", title=title, desc=desc,
                answer=answer, body=body, faq=faq, links=links, card=card)


PAGES = [
    dict(
        path="/compare/notebooklm-vs-gamma", crumb="NotebookLM slides vs Gamma",
        h1="NotebookLM Slides vs Gamma",
        title="NotebookLM Slides vs Gamma: Which AI Deck Maker? (2026)",
        desc="NotebookLM builds slides from your sources as images. Gamma builds editable decks. Compare accuracy, editing, PowerPoint export and price, and see how to use both.",
        answer="Use NotebookLM when the deck must stay close to documents you already have. Use Gamma when you want to design and edit the deck itself. The main trade-off is editing: NotebookLM's slides are pictures you revise with instructions, while Gamma's are editable from the start. If you like NotebookLM's content but need to change the words, convert its deck to editable PowerPoint free.",
        body=f"""<p><strong>Disclosure:</strong> we make NotebookTools, including the free slide converter mentioned here. We don't make NotebookLM or Gamma. Facts come from Google's and Gamma's help pages, checked on {CHECKED}.</p>
<h2 id="table">Side by side</h2>""" + table(["", "NotebookLM Slide Deck", "Gamma"], [
            ["Starts from", "The sources in your notebook", "A prompt, pasted text or an imported file"],
            ["Can import", "PDFs, web pages, YouTube, Docs, audio and more, as sources", "PowerPoint, Word, PDF, Excel, CSV, web pages, Google Slides, public Notion pages"],
            ["Change a word", "Write an instruction with Revise, which makes a new deck", "Click and type"],
            ["Download", "PDF or PowerPoint", "PDF, PNG, PowerPoint or Google Slides"],
            ["Text in the PowerPoint", "Part of a picture", "Editable, with some effects simplified"],
            ["Badge on free exports", "Not covered in Google's help page", "\"Made by Gamma\" on free PDF and PPTX exports"],
            ["Slide master in the export", "No", "No"],
            ["Best at", "Summarising documents faithfully", "Designing and reworking a presentation"]]) + """
<h2 id="accuracy">Accuracy: where the content comes from</h2>
<p>A NotebookLM deck is generated from the sources you select, so you can go back to the notebook, ask where a claim came from and open the cited passage. That matters for a research summary, a lecture or a client report. Gamma can also work from a file you import, but it is a presentation tool first and doesn't give you a research notebook to question afterwards.</p>
<p>Either tool can get a figure wrong. Check every number on a slide before you present it.</p>
<h2 id="editing">Editing: the biggest difference</h2>
<p>In NotebookLM you open the deck, choose <strong>Revise</strong> and describe the change for each slide. Google's help says every revision creates an entirely new deck, and that there is a quota on how many decks you can revise. That is a slow way to fix a typo.</p>
<p>In Gamma you edit the slide directly. Gamma's help does list some changes on export: gradient headings may turn into one colour, some effects use a fallback style, and charts from Google Sheets become static images.</p>
<h2 id="third">The third option: NotebookLM content, editable slides</h2>
<ol>
<li>Generate the deck in NotebookLM from your sources.</li>
<li>Download it as PDF or PowerPoint.</li>
<li>Open it in the <a href="/tools/notebooklm-to-powerpoint">NotebookLM to PowerPoint converter</a>. The text becomes real text boxes, free and without uploading the file.</li>
<li>Finish in PowerPoint or <a href="/tools/notebooklm-to-google-slides">Google Slides</a>, or import the .pptx into Gamma, which accepts PowerPoint files.</li>
</ol>
<figure><img src="/assets/app/slide-editor.webp" width="1440" height="900" loading="lazy" decoding="async" alt="A NotebookLM-style slide deck open in the free NotebookTools slide editor"><figcaption>A deck in the free converter: the heading is now a text box, not part of a picture.</figcaption></figure>
<h2 id="which">Which one for your job?</h2>""" + table(["Job", "Start with", "Why"], [
            ["Lecture from a textbook chapter", "NotebookLM", "It stays with the chapter, and you can make a quiz from the same notebook"],
            ["Literature review summary", "NotebookLM", "Claims can be traced back to the papers"],
            ["Sales or investor pitch", "Gamma", "You will rework layout and wording many times"],
            ["Client report from interviews", "NotebookLM, then convert", "Source-based content, with names and figures you can correct"],
            ["Company-branded deck", "Your PowerPoint template", "Neither tool exports a slide master"]]) + """
<h2 id="price">Price</h2>
<p>NotebookLM is free to use with a Google account, and paid Google AI plans raise the limits. See <a href="/blog/notebooklm-pricing-plans">NotebookLM plans and prices</a>. Gamma has a free plan and paid Plus, Pro and Ultra plans. Its help page says any paid plan removes the "Made by Gamma" badge from future exports. Check gamma.app/pricing for current prices and credits.</p>""",
        faq=[
            ("Is NotebookLM better than Gamma for presentations?", "For turning your own documents into a first draft, yes. For designing, editing and polishing a deck, Gamma gives you more control."),
            ("Can I edit NotebookLM slides like Gamma slides?", "Not inside NotebookLM, where changes are made through written instructions. Convert the deck to editable PowerPoint first, then edit it in PowerPoint, Google Slides or Gamma."),
            ("Can Gamma import a NotebookLM deck?", "Gamma imports PDF and .pptx files. NotebookLM's own PowerPoint file has one picture per slide, so convert it first if you want the text to come across as text."),
            ("Does Gamma put a watermark on exports?", "Gamma's help page says a \"Made by Gamma\" badge appears on PDF and PPTX exports from free workspaces, and that paid plans remove it from future exports."),
        ],
        links=[("/tools/notebooklm-to-powerpoint", "Convert NotebookLM slides to PowerPoint"), ("/blog/notebooklm-slide-deck-guide", "NotebookLM slide deck guide"), ("/notebooklm-slide-styles", "NotebookLM slide styles"), ("/blog/best-notebooklm-alternatives", "NotebookLM alternatives")],
        cta="<strong>Keep NotebookLM's content and edit the words.</strong> The free NotebookTools extension adds an Edit deck button to every slide deck.",
        card="Source-based slides or an editable deck builder? How they differ on accuracy, editing and export."),
    dict(
        path="/compare/notebooklm-powerpoint-converters", crumb="NotebookLM PowerPoint converters",
        h1="NotebookLM PowerPoint Converters Compared",
        title="Best NotebookLM to PowerPoint Converters (2027), Compared",
        desc="Compare tools that turn NotebookLM slides into editable PowerPoint: NotebookTools, 2pptx, Codia NoteSlide, CopySlides and Adobe. Free limits, uploads and prices.",
        answer="For a free converter that keeps the deck on your computer, use NotebookTools (ours). 2pptx has a free standard mode on its server and charges per page for cleaner results. Codia NoteSlide and CopySlides are subscription products with more AI features. NotebookLM's own PowerPoint download is fine for presenting, but its slides are pictures.",
        body=NOTE + """<h2 id="table">Comparison table</h2>""" + table(["Tool", "Opens", "Free allowance", "Paid price", "Where files go"], [
            ["<a href=\"/tools/notebooklm-to-powerpoint\">NotebookTools</a> (ours)", "PDF, PPTX, images, ZIP", "Unlimited conversions, up to 150 slides a file", "None for the converter", "Stay in your browser"],
            ["2pptx", "PDF, image-based PPTX, images", "Standard mode free, with file-size and daily limits; 35 MB a file", "$0.08 a page (Premium clean) or $0.40 a page (Full-element)", "Uploaded; free files kept 24 hours, paid 7 days"],
            ["Codia NoteSlide", "PDF, PPTX, images", "5 pages a month, 50 MB a file", "From $20 a month, or $168 a year", "Uploaded through its website"],
            ["CopySlides", "NotebookLM decks, PDF, images, video", "Free start; amount not stated", "From $9 a month; lifetime shown at $149", "Website uploads them, deleted after 24 hours; the desktop app's Basic mode works locally"],
            ["Adobe Acrobat online", "PDF", "Not stated", "Acrobat plans", "Uploaded; deleted unless you sign in to save"],
            ["NotebookLM's own download", "Not needed", "Included", "Included", "Stays with Google"]]) + f"""
<p>All figures are from each product's own page on {CHECKED}.</p>
<h2 id="pick">Which converter fits you?</h2>
<h3>You want to fix some words, free</h3>
<p>Use <a href="/tools/notebooklm-to-powerpoint">NotebookTools</a>. You see the original beside the result and can correct a word before downloading. It also reads and moves pictures on plain backgrounds, translates decks in Chrome, and saves PDF or PNG. Its limits: fonts are matched to the nearest common one, busy photo backgrounds can show faint marks, and charts usually stay pictures.</p>
<h3>You have many decks and will pay for less clean-up</h3>
<p>Compare 2pptx's paid modes and Codia NoteSlide on one difficult deck. Per-page pricing suits an occasional big job. A subscription suits steady work. Codia also lists Word, HTML and video export, and AI redesign, which ours doesn't have.</p>
<h3>You want to work inside NotebookLM</h3>
<p>CopySlides and NotebookTools both have a Chrome extension that works on the NotebookLM page. NotebookTools adds an <strong>Edit deck</strong> button for free.</p>
<h3>The deck is confidential</h3>
<p>Choose a tool that converts on your own computer. NotebookTools does this in the browser, and CopySlides says its desktop version runs locally. For any upload-based service, read its retention terms first.</p>
<h3>You already pay for Acrobat</h3>
<p>Try it, but check the result. It is a general PDF converter, and its page doesn't say whether text inside a picture becomes editable. A NotebookLM PDF page is a picture.</p>
<h2 id="test">A fair test: use your hardest slide</h2>
<p>Every converter does well on a white slide with a big title. Pick one slide with small text, one with a chart and one with a dark or photo background, then check:</p>
<ol>
<li><strong>Wording:</strong> are names, decimals and percentages right?</li>
<li><strong>Grouping:</strong> is a paragraph one text box, or one box per line?</li>
<li><strong>Clean-up:</strong> can you see traces of the old text behind the new?</li>
<li><strong>Objects:</strong> can you move an icon without moving the background?</li>
<li><strong>Fonts:</strong> does the text still fit after opening in PowerPoint?</li>
</ol>
<h2 id="skip">When you don't need a converter</h2>
<p>If you only want to present, use NotebookLM's PowerPoint or PDF as it is. If a slide needs a new layout or message, NotebookLM's <strong>Revise</strong> is a better tool than editing text boxes.</p>""",
        faq=[
            ("What is the best free NotebookLM to PowerPoint converter?", "We recommend ours, NotebookTools: unlimited conversions, no sign-up, and files stay in your browser. 2pptx's free standard mode is a good second option if you don't mind uploading the file."),
            ("Can any converter recreate the slide perfectly?", "No. NotebookLM slides are images, so every tool has to recognise the text and rebuild the background. Expect to check the wording and adjust some fonts."),
            ("Do I need the PDF or the PPTX from NotebookLM?", "NotebookTools, 2pptx and Codia NoteSlide open both. Adobe's converter page takes PDFs."),
            ("Is it safe to upload a NotebookLM deck?", "That depends on the content and on the service's retention terms. For confidential decks, use a converter that works on your own computer."),
        ],
        links=[("/compare/codia-noteslide-alternative", "Codia NoteSlide alternative"), ("/compare/copyslides-alternative", "CopySlides alternative"), ("/tools/notebooklm-to-powerpoint", "NotebookLM to PowerPoint converter"), ("/tools/notebooklm-to-google-slides", "NotebookLM to Google Slides"), ("/compare/notebooklm-vs-gamma", "NotebookLM slides vs Gamma"), ("/blog/notebooklm-slide-deck-guide", "NotebookLM slide deck guide")],
        cta="<strong>Convert decks without leaving NotebookLM.</strong> Free Edit deck button, with your edits saved.",
        card="Free limits, prices and where your files go, for five converters and NotebookLM's own download."),
    versus(
        "notebooktools-vs-kortex", "Kortex",
        "NotebookTools vs Kortex for NotebookLM: Honest Comparison (2026)",
        "NotebookTools vs Kortex: compare free limits, imports, folders, slide editing, flashcard export, chat export and lifetime price before you choose a NotebookLM extension.",
        "Both extensions import into NotebookLM, organise notebooks and export chats. NotebookTools has unlimited free imports, an editable slide converter and flashcard export to Anki, Quizlet and Kahoot, and costs $49 once for Pro. Kortex is more widely used, imports from more places such as RSS, CSV and site crawls, and has a team plan. Its free plan allows 10 imports and 10 exports a day.",
        [["Free imports", "Unlimited", "10 a day"],
         ["Import sources", "YouTube videos, playlists, channels, web pages, tabs, links, X, Reddit, AI chats", "Web pages, YouTube, social posts, Google Docs, tabs, links, RSS, CSV, crawl"],
         ["Folders for notebooks", "Yes: 3 free, unlimited with Pro", "Yes: 5 collections, folders or views free"],
         ["Folders for sources and Studio files", "Not offered", "Yes"],
         ["Free chat exports", "5 a day", "10 exports a day"],
         ["Edit slide decks as real text", "Yes, free", "Not listed (exports decks as PDF)"],
         ["Flashcards to Anki, Quizlet, Kahoot", "Yes, free", "Not listed"],
         ["Prompt library", "10 saved prompts free", "10 saved prompts free"],
         ["Team plan", "No", "Yes, 3 seats or more"],
         ["Browsers", "Chrome", "Chrome, Edge, Brave and other Chromium browsers"],
         ["Chrome Web Store", "Newer, smaller extension", "About 100,000 users, 4.9 from 464 ratings"]],
        ["you import a lot and don't want a daily cap;", "you need to <a href=\"/tools/notebooklm-to-powerpoint\">change the text in NotebookLM slides</a>;", "you study or teach with <a href=\"/tools/notebooklm-to-anki\">Anki</a>, Quizlet, Kahoot or Moodle;", "you want a lower one-time price than Kortex's current $69."],
        ["you want folders for sources inside a notebook;", "you import from RSS feeds, CSV files or whole sites;", "you need seats for a team;", "a large user base and long review history matter to you."],
        """<h2 id="difference">The practical difference</h2><p>Kortex goes further at arranging what is inside a notebook. NotebookTools goes further at getting finished work out: slides become editable PowerPoint, and flashcards and quizzes go to study apps. If your problem is a messy notebook with 200 sources, look at Kortex first. If it is a deck you can't edit or an import limit you keep hitting, look at NotebookTools first.</p>""",
        f"<p>On {CHECKED}, Kortex's site showed Pro at $39 a year (list price $108) or $69 for lifetime access (list price $199), and Teams at $12 a seat each month, billed yearly. NotebookTools has no subscription.</p>",
        [("Is Kortex free?", "It has a free plan. Its site lists 10 imports a day, 10 exports a day, 10 saved prompts and 5 collections, folders or views."),
         ("Is NotebookTools cheaper than Kortex?", "For lifetime access, yes at the prices shown on December 21, 2026: $49 for NotebookTools Pro and $69 for Kortex Lifetime. Kortex also has a yearly plan at $39, which costs less in the first year."),
         ("Can Kortex edit NotebookLM slides?", "Its listing mentions exporting slide decks as PDF. It doesn't mention editing the text in them."),
         ("Can I move folders from one extension to the other?", "Don't count on it. Folders are saved by each extension, not by NotebookLM, so plan to set them up again. Your notebooks and sources aren't affected.")],
        [("/compare/notebooktools-vs-extendlm", "NotebookTools vs ExtendLM"), ("/compare/notebooktools-vs-notebooklm-web-importer", "NotebookTools vs NotebookLM Web Importer"), ("/blog/notebooklm-chrome-extensions", "Best NotebookLM Chrome extensions"), ("/organize-notebooklm-notebooks", "How to organise NotebookLM notebooks")],
        "Free limits, slide editing, folders, exports and lifetime price."),
    versus(
        "notebooktools-vs-extendlm", "ExtendLM",
        "NotebookTools vs ExtendLM: NotebookLM Extensions Compared",
        "NotebookTools vs ExtendLM: compare imports, folders, search, Obsidian and Word export, slide editing and price for these two NotebookLM Chrome extensions.",
        "ExtendLM is the better free organiser: it lists nested folders, tags for sources and notes, and export to Obsidian, and its store listing calls it a free extension. NotebookTools is the better choice for finished work: it turns slide decks into editable PowerPoint and sends flashcards and quizzes to Anki, Quizlet, Kahoot and Moodle, all free.",
        [["Price", "Free, with limits on some tools; Pro is $49 once", "Listing calls it free; no paid plan listed"],
         ["Imports", "YouTube videos, playlists, channels, web pages, tabs, links, X, Reddit, AI chats", "Web pages, YouTube channels and playlists, social threads, ZIP and folder upload, tabs, RSS"],
         ["Folders", "Notebook folders: 3 free, unlimited with Pro", "Nested folders with colours and emojis"],
         ["Tags", "Notebook tags: 5 free, unlimited with Pro", "Notebooks, sources, notes and Studio files"],
         ["Search across notebooks", "Yes", "Yes"],
         ["Edit slide decks as real text", "Yes, free", "Not listed"],
         ["Chat and note export", "PDF, Word, Markdown and more; 5 chat exports a day free", "PDF, Word, Markdown"],
         ["Obsidian export", "Markdown files only", "Yes"],
         ["Flashcards to Anki, Quizlet, Kahoot", "Yes, free", "Not listed (quiz export is listed)"],
         ["Backup of folders and settings", "Not offered", "Yes"],
         ["Chrome Web Store", "Newer, smaller extension", "About 40,000 users, 5.0 from 154 ratings"]],
        ["you need to <a href=\"/tools/notebooklm-to-powerpoint\">edit NotebookLM slides</a> or move them to PowerPoint;", "you want cards in <a href=\"/tools/notebooklm-to-anki\">Anki</a> or <a href=\"/tools/notebooklm-to-quizlet\">Quizlet</a>, or quizzes in Kahoot or Moodle;", "you turn decks into blog posts or LinkedIn carousels;", "you want to merge notebooks or refresh changed sources in bulk (Pro)."],
        ["folders inside folders are important to you;", "you keep your notes in Obsidian;", "you want to tag individual sources and notes;", "you would rather not pay for unlimited folders."],
        """<h2 id="difference">Do you need to pay?</h2><p>Perhaps not. If you want folders and exports and nothing else, try ExtendLM first. NotebookTools is worth installing for its free slide editor and study exports. Its Pro plan makes sense when you want bulk clean-up, merging, unlimited exports or the content makers in one place.</p>""",
        "<p>ExtendLM's listing shows no price, and we found no pricing page. Free products can add paid plans later, so check the listing.</p>",
        [("Is ExtendLM really free?", "Its Chrome Web Store listing calls it a free extension and lists no price, as of December 21, 2026."),
         ("Which one exports to Word?", "Both. ExtendLM lists PDF, Word and Markdown export. NotebookTools saves an answer as Word, with 5 chat exports a day on the free plan. You can also use our free NotebookLM to Word page without installing anything."),
         ("Which is better for students?", "For flashcards in Anki or Quizlet, NotebookTools. For arranging many course notebooks in nested folders without paying, ExtendLM."),
         ("Can I install both?", "Yes, but both add controls to the NotebookLM page, so they can overlap. Test them together, and turn one off if a button stops working.")],
        [("/compare/notebooktools-vs-kortex", "NotebookTools vs Kortex"), ("/compare/notebooktools-vs-notebooklm-web-importer", "NotebookTools vs NotebookLM Web Importer"), ("/blog/notebooklm-chrome-extensions", "Best NotebookLM Chrome extensions"), ("/tools/notebooklm-to-word", "NotebookLM to Word")],
        "A free organiser with nested folders, or slide editing and study exports?"),
    versus(
        "notebooktools-vs-notebooklm-web-importer", "NotebookLM Web Importer",
        "NotebookTools vs NotebookLM Web Importer (2026 Comparison)",
        "NotebookTools vs NotebookLM Web Importer: compare free import limits, YouTube playlists, RSS, notebook tools and lifetime price before you install one.",
        "NotebookLM Web Importer is a simple, widely used importer with RSS support. Its free plan covers 20 page imports a day, and playlists, open tabs and RSS need Premium. NotebookTools includes unlimited page, playlist, channel and tab imports free, and adds slide editing, flashcard export, chat export and folders. It doesn't import RSS feeds.",
        [["Import the page you're on", "Unlimited, free", "20 a day free"],
         ["Bulk links", "Free", "Free"],
         ["YouTube playlists", "Free", "Premium"],
         ["Open browser tabs", "Free", "Premium"],
         ["RSS and podcast feeds", "Not offered", "Premium"],
         ["Edit slide decks as real text", "Yes, free", "Not listed"],
         ["Flashcards to Anki, Quizlet, Kahoot", "Yes, free", "Not listed"],
         ["Folders, tags, search across notebooks", "Yes, with free limits on folders and tags", "Not listed"],
         ["Chat export", "5 a day free, unlimited with Pro", "Not listed"],
         ["Lifetime price", "$49", "$39, marked as a limited-time offer"],
         ["Chrome Web Store", "Newer, smaller extension", "About 300,000 users, 4.4 from 259 ratings"]],
        ["you import YouTube playlists, channels or open tabs and don't want to pay for it;", "you also want to edit slides, export answers or file notebooks;", "you want X posts, Reddit threads and AI chats as sources."],
        ["you follow RSS or podcast feeds and want them in NotebookLM;", "you only save a few pages a day and want one simple button;", "you prefer the extension with the larger user base."],
        """<h2 id="playlist">Example: a 40-video course</h2><p>NotebookLM adds one YouTube video per link. With NotebookTools you open the playlist, choose a notebook and queue all 40 free. With NotebookLM Web Importer, playlist import is listed under Premium. Either way the notebook's source limit still applies: 50 sources on NotebookLM's free plan. Here is <a href="/blog/youtube-to-notebooklm">how YouTube import works</a>.</p>""",
        f"<p>On {CHECKED}, NotebookLM Web Importer's pricing page showed Premium at $19 a year or $39 for lifetime access, with a 7-day money-back guarantee. If importing is all you will ever pay for, that is cheaper than our Pro plan. But every NotebookTools import is already free.</p>",
        [("Is NotebookLM Web Importer free?", "It has a free plan with 20 current-page imports a day and bulk import from links. Its pricing page puts playlists, browser tabs, RSS feeds and unlimited imports in Premium."),
         ("Which one imports YouTube playlists free?", "NotebookTools. Playlist import is listed as a Premium feature in NotebookLM Web Importer."),
         ("Does either one raise NotebookLM's source limit?", "No. Extensions add sources faster, but Google's limit per notebook stays the same."),
         ("Does NotebookTools import RSS feeds?", "No. If RSS is important to you, NotebookLM Web Importer lists it in Premium, and Kortex lists it too.")],
        [("/compare/notebooktools-vs-kortex", "NotebookTools vs Kortex"), ("/features/bulk-import", "Bulk import into NotebookLM"), ("/features/add-youtube", "Import YouTube into NotebookLM"), ("/blog/best-ways-import-content-notebooklm", "Every way to import into NotebookLM")],
        "What each free plan imports, and what costs extra."),
    dict(
        path="/organize-notebooklm-notebooks", crumb="Organize NotebookLM notebooks",
        h1="Organize NotebookLM Notebooks",
        title="How to Organize NotebookLM Notebooks: Folders, Tags, Search",
        desc="Too many NotebookLM notebooks? Use folders, tags and search across notebooks, delete old ones in bulk and refresh changed sources. A 20-minute clean-up plan.",
        answer="The free NotebookTools extension opens all your NotebookLM notebooks in one table, where you can put them in folders, tag them, pin the active ones and search inside them. The free plan includes 3 folders and 5 tags. Pro ($49 once) removes those limits and adds bulk move, tag and delete, merging, and bulk source refresh.",
        body="""<figure><img src="/assets/app/notebooks.webp" width="1600" height="1032" loading="lazy" decoding="async" alt="NotebookTools table listing NotebookLM notebooks with folders, tags and source counts"><figcaption>All your notebooks in one table, with folders, tags and source counts.</figcaption></figure>
<h2 id="signs">Signs you need a system</h2>
<ul>
<li>You make a new notebook because you can't find the old one.</li>
<li>Several notebooks are called "Untitled notebook".</li>
<li>You remember a source, but not which notebook it's in.</li>
<li>You're close to the free plan's limit of 100 notebooks.</li>
</ul>
<h2 id="plan">A 20-minute clean-up</h2>
<ol>
<li><strong>Open the table.</strong> Click <strong>All notebooks</strong> in the NotebookTools popup or the ribbon.</li>
<li><strong>Sort by number of sources.</strong> Notebooks with none or one are usually tests. Delete them one at a time on the free plan, or tick and delete them together with Pro. Deleting removes them from NotebookLM too, so read the list first.</li>
<li><strong>Rename the rest</strong> with a pattern: client or course, then topic, then date. For example, "BIO101 – Cell respiration – 2026".</li>
<li><strong>Make three folders:</strong> Active, Reference and Archive. That is enough for most people, and fits the free plan.</li>
<li><strong>Tag by type of work,</strong> such as exam, client or writing. Folders say where a notebook lives, and tags say what it's for.</li>
<li><strong>Pin what you use this week,</strong> and nothing else.</li>
</ol>
<h2 id="examples">Folder systems that work</h2>""" + table(["If you are a", "Folders", "Tags"], [
            ["Student", "This term, Past terms, Personal", "exam, essay, reading"],
            ["Consultant", "One per client, plus Methods and Archive", "proposal, interviews, final"],
            ["Researcher", "One per project, plus Literature", "to-read, methods, cited"],
            ["Teacher", "One per class", "quiz, handout, unit-1"],
            ["Content creator", "Ideas, In production, Published", "video, newsletter, sponsor"]]) + """
<h2 id="find">Find a source when you've forgotten the notebook</h2>
<p>Type in the search box and click <strong>Search inside notebooks</strong> once. It then looks through source titles and links, notes and Studio files in every notebook, and a click opens the right one. The index stays on your computer. Click <strong>Update index</strong> after adding a lot of material.</p>
<h2 id="sources">Keep sources clean as well</h2>
<figure><img src="/assets/app/drive-updates.webp" width="1600" height="1032" loading="lazy" decoding="async" alt="Source list in NotebookTools marking sources that have an update available"><figcaption>Sources that have changed since you added them are marked.</figcaption></figure>
<ul>
<li><strong>Duplicates</strong> take up source slots. The <a href="/features/manage-sources">source manager</a> finds them.</li>
<li><strong>Changed files</strong> give old answers. <a href="/features/drive-refresh">Refresh</a> lists what has changed. The free plan includes 3 refreshes a day, and Pro does all of them at once.</li>
<li><strong>Overlapping notebooks</strong> can be compared and merged with Pro.</li>
</ul>
<h2 id="free">Is free enough, or do you need Pro?</h2>""" + PLAN + """
<p><strong>Stay on free</strong> if you have fewer than about 20 notebooks. <strong>Pro is worth it</strong> if you run many clients, courses or projects, clean up in bulk, or export chats every day. It's one payment, with a <a href="/refunds">14-day money-back guarantee</a>. <a href="/#pricing">See plans</a>.</p>
<h2 id="without">Without an extension</h2>
<p>You can get some of the way with names alone. Put a short code at the start, such as "A1 –" for active work, so related notebooks sort together and can be found by title. If you pay for more notebooks only because the list is messy, clean up first: <a href="/blog/notebooklm-pricing-plans">compare NotebookLM's plan limits</a>.</p>""",
        faq=[
            ("Can I put NotebookLM notebooks in folders?", "Yes, with an extension such as NotebookTools. The folders are saved by the extension in your Chrome profile and don't change the notebooks in NotebookLM."),
            ("How many folders are free?", "3 folders and 5 tags. NotebookTools Pro, $49 once, makes both unlimited."),
            ("Can I search across all NotebookLM notebooks?", "Yes. The NotebookTools table searches source titles and links, notes and Studio files in every notebook, and it's free."),
            ("Can I recover a deleted notebook?", "Treat deleting as permanent. NotebookTools deletes the notebook from NotebookLM itself, so export or check anything you may need first."),
            ("Will other people see my folders?", "No. Folders and tags are yours, even when the notebook is shared."),
        ],
        links=[("/features/notebooks-hub", "The notebooks table in detail"), ("/features/manage-sources", "Manage and de-duplicate sources"), ("/blog/notebooklm-source-limits", "NotebookLM source and notebook limits"), ("/compare/notebooktools-vs-kortex", "NotebookTools vs Kortex")],
        cta="<strong>See every notebook in one table.</strong> Search, pins, 3 folders and 5 tags are free.",
        card="Folders, tags and search for people with too many notebooks."),
]


# ---------- "Alternative to" pages ----------
ALT_CHECKED = "January 1, 2027"
ALT_UPDATED = ("2027-01-01", "January 1, 2027")
CONVERT = '<p style="margin-bottom:24px"><a class="button button-primary" href="/tools/notebooklm-to-powerpoint">Convert a deck free, no sign-up</a></p>'
OURS_LIMITS = ("<li><strong>Layout:</strong> fonts are matched to the nearest common one, and a busy photo background can show faint marks where text was.</li>"
               "<li><strong>Charts:</strong> they usually stay pictures.</li>"
               "<li><strong>File size:</strong> up to 150 slides in one file.</li>"
               "<li><strong>Checking:</strong> text is recognised from a picture, so read names and numbers before you share the deck.</li>")


def alternative(slug, other, title, desc, answer, rows, us, them, body, faq, links, card, cta=None, lead=CONVERT, h1=None):
    note = NOTE.replace(CHECKED, ALT_CHECKED)
    return dict(path=f"/compare/{slug}", crumb=f"{other} alternative", h1=h1 or f"A free {other} alternative for NotebookLM slides", title=title, desc=desc, answer=answer,
                body=lead + note + f"""
<h2 id="table">{other} and NotebookTools at a glance</h2>""" + table(["", "NotebookTools", other], rows) + f"""
<p>"Not listed" means we didn't find it on the product's own pages. It may still exist.</p>
<h2 id="switch">Switch to NotebookTools if</h2><ul>{''.join(f'<li>{x}</li>' for x in us)}</ul>
<h2 id="stay">Stay with {other} if</h2><ul>{''.join(f'<li>{x}</li>' for x in them)}</ul>
{body}""", faq=faq, links=links, card=card, cta=cta, updated=ALT_UPDATED)


PAGES += [
    alternative(
        "codia-noteslide-alternative", "Codia NoteSlide",
        "Codia NoteSlide Alternative: Free, No Page Credits",
        "A free Codia NoteSlide alternative for NotebookLM slides: editable PowerPoint with no page credits, no upload and no sign-up. Prices and limits compared.",
        "If you only need to change the words on NotebookLM slides, NotebookTools does it free, with no page credits, and the deck stays in your browser. Codia NoteSlide is the better pick for AI redesign, new slides from a topic, or export to video. Its paid plans start at $20 a month, or $168 a year.",
        [["Free use", "Unlimited decks, up to 150 slides a file", "5 credits; 1 credit is 1 page"],
         ["Paid price", "None for converting. Pro is $49 once", "From $20 a month for 200 pages, or $168 a year"],
         ["Opens", "PDF, PPTX, images, ZIP of images", "PDF, PPTX, images"],
         ["Editable text boxes", "Yes", "Yes"],
         ["Saves as", "PowerPoint, PDF, PNG", "PowerPoint, Word, HTML, video"],
         ["Where files go", "Stay in your browser", "Uploaded"],
         ["Account", "Not needed", "Start Free opens a sign-in page"],
         ["AI redesign and new slides", "No", "Yes"],
         ["Translate slides", "Yes, free in Chrome on a computer", "Yes, uses credits"],
         ["Edit button inside NotebookLM", "Yes, with the free Chrome extension", "Not listed"],
         ["Google Slides add-on", "No; import the .pptx", "Yes"],
         ["Refunds", "Full refund within 14 days", "Purchases are final, with some exceptions and legal rights"]],
        ["you convert more than a few pages a month and don't want to count credits;", "the deck is confidential and shouldn't be uploaded;", "you want to fix words, move pictures and download;", "you prefer one payment to a subscription."],
        ["you want AI to redesign the deck or write new slides;", "you need the deck as a video, Word file or web page;", "you work mostly in Google Slides and want an add-on there;", "your company needs single sign-on or invoices by seat."],
        f"""<h2 id="cost">What a year costs</h2>
<p>Say you make one 15-slide deck a week. That is about 65 pages a month.</p>""" + table(["", "NotebookTools", "Codia NoteSlide"], [
            ["Pages a month", "No limit", "65 credits"], ["Plan needed", "Free", "Starter"], ["Cost for a year", "$0", "$168 paid yearly, or $240 paid monthly"]]) + f"""
<p>Codia's Starter plan also includes things we don't offer, so the price isn't only for conversion.</p>
<h2 id="limits">What our converter doesn't do well</h2><ul>{OURS_LIMITS}</ul>
<h2 id="pro">When is Pro worth it?</h2>
<p>You don't need Pro to convert slides. It is for people who make decks often: save your logo, colors and fonts as a brand kit and apply it to any deck. It also removes the limits on folders, chat exports and prompts. <a href="/pricing">Pro is $49 once</a>, with a full refund within 14 days.</p>
<h2 id="move">How to switch</h2>
<ol><li>Download the deck from NotebookLM as PDF or PowerPoint.</li><li>Open it in the <a href="/tools/notebooklm-to-powerpoint">free converter</a> and check the wording against the original.</li><li>Download the PowerPoint. Decks you already converted with Codia stay as they are and open in PowerPoint.</li></ol>""",
        [("Is there a free alternative to Codia NoteSlide?", "Yes. NotebookTools converts NotebookLM slides to PowerPoint with editable text, free and without page credits. It doesn't redesign slides with AI."),
         ("How much does Codia NoteSlide cost?", "On January 1, 2027 its pricing page showed Starter at $20 a month or $168 a year for 200 credits a month, Pro at $49 a month and Ultra at $200 a month. One credit converts one page."),
         ("Do I have to upload my deck?", "Not with NotebookTools: reading and saving happen in your browser. Codia NoteSlide uploads the file to its service."),
         ("Which one is more accurate?", "We haven't tested them side by side. Try your hardest slide in both before you pay for anything.")],
        [("/compare/notebooklm-powerpoint-converters", "All NotebookLM PowerPoint converters compared"), ("/compare/copyslides-alternative", "CopySlides alternative"), ("/tools/notebooklm-to-google-slides", "NotebookLM to Google Slides"), ("/pricing", "NotebookTools pricing")],
        "Free conversion without page credits, and when Codia's AI redesign is worth paying for.",
        "<strong>Edit decks without leaving NotebookLM.</strong> The free extension adds an Edit deck button to every slide deck."),
    alternative(
        "copyslides-alternative", "CopySlides",
        "CopySlides Alternative: Free NotebookLM to PowerPoint",
        "A free CopySlides alternative: turn NotebookLM slides into editable PowerPoint in your browser, with no monthly slide limit. Price, privacy and limits compared.",
        "NotebookTools is a free alternative to CopySlides for turning NotebookLM slides into editable PowerPoint. There is no monthly slide limit and nothing is uploaded. Choose CopySlides if you need to turn videos into slides or recover formulas. Its plans start at $9 a month for 200 slides.",
        [["Free use", "Unlimited decks, up to 150 slides a file", "Free start; the amount isn't stated"],
         ["Monthly price", "None", "$9 for 200 slides, $19 for 600"],
         ["One-time price", "$49 for Pro. Converting is free without it", "$149 shown for Lifetime"],
         ["Opens", "PDF, PPTX, images, ZIP of images", "NotebookLM decks, PDF, images, video"],
         ["Editable text boxes", "Yes", "Yes"],
         ["Formulas", "Not rebuilt as formulas", "Listed"],
         ["Where files go", "Stay in your browser", "Website uploads them; deleted 24 hours later. The desktop app's Basic mode works locally"],
         ["Account", "Not needed", "Needed for some features"],
         ["Saved brand kit", "Yes, with Pro", "Not listed"],
         ["Chrome extension", "Yes, free", "Yes"],
         ["Refunds", "Full refund within 14 days", "Generally final; requests reviewed"]],
        ["you want to convert decks free, every month;", "you can't upload the deck to another service;", "you want to put your logo and colors on each deck;", "you also want tools for imports, folders and flashcards in the same extension."],
        ["you turn recorded talks or videos into slides;", "your slides are full of formulas;", "you prefer a desktop app;", "you already have its Lifetime plan and it does the job."],
        f"""<h2 id="privacy">Where your deck goes</h2>
<p>This is the biggest difference. NotebookTools reads and rebuilds the deck on your own computer. CopySlides' privacy policy says conversion on its website is not purely local: files go to cloud storage and outside services for text recognition, and uploads are scheduled for deletion after 24 hours. Finished PowerPoint files stay in your history until you delete them. Only the Basic mode of its desktop app runs entirely on your computer.</p>
<h2 id="cost">What you pay</h2>
<p>CopySlides' Lifetime plan was shown at $149 on {ALT_CHECKED}. It covers unlimited slides in the desktop app, 10,000 slides on the web and extension, and up to 3 devices. With NotebookTools you can convert as many decks as you like without paying. <a href="/pricing">Pro is $49 once</a> and adds the brand kit and unlimited folders, chat exports and prompts.</p>
<h2 id="limits">What our converter doesn't do well</h2><ul>{OURS_LIMITS}</ul>
<h2 id="move">How to switch</h2>
<ol><li>Open your NotebookLM PDF or PowerPoint in the <a href="/tools/notebooklm-to-powerpoint">free converter</a>.</li><li>Compare one hard slide with the CopySlides version you already have.</li><li>If ours is good enough, cancel the subscription before it renews. CopySlides says you keep access for the period you paid for.</li></ol>""",
        [("Is there a free alternative to CopySlides?", "Yes. NotebookTools turns NotebookLM slides into PowerPoint with editable text, free, with no monthly slide limit and no sign-up."),
         ("How much does CopySlides cost?", "On January 1, 2027 its website showed $9 a month for up to 200 slides, $19 a month for up to 600, and a one-time Lifetime plan at $149."),
         ("Does CopySlides work offline?", "Its privacy policy says only the Basic mode of the desktop app runs entirely on your computer. Conversions on its website are uploaded."),
         ("Can NotebookTools turn a video into slides?", "No. It opens PDF, PowerPoint and image files. CopySlides lists video to slides.")],
        [("/compare/notebooklm-powerpoint-converters", "All NotebookLM PowerPoint converters compared"), ("/compare/codia-noteslide-alternative", "Codia NoteSlide alternative"), ("/tools/edit-notebooklm-slides", "Every feature of the slide editor"), ("/pricing", "NotebookTools pricing")],
        "No monthly slide limit and no upload, and the jobs CopySlides does that we don't.",
        "<strong>Edit decks without leaving NotebookLM.</strong> The free extension adds an Edit deck button to every slide deck."),
    alternative(
        "notebooklm-ultra-exporter-alternative", "NotebookLM Ultra Exporter",
        "NotebookLM Ultra Exporter Alternative: Free Slide Editing",
        "NotebookLM Ultra Exporter vs NotebookTools: free editable PowerPoint, flashcards, chat export, limits and one-time prices, with the cases where each one wins.",
        "NotebookTools is the better choice if slides matter most: it turns NotebookLM decks into editable PowerPoint free, with no monthly limit. NotebookLM Ultra Exporter covers more file formats and costs less for lifetime access, $29.99 against our $49, but editable PowerPoint needs its Pro plan and stops at 500 slides a month.",
        [["Editable PowerPoint from slides", "Free, unlimited", "Pro only, up to 500 slides a month"],
         ["Where that conversion happens", "In your browser", "Slide images are sent to its service, then the file is built in Chrome"],
         ["Change the slide before downloading", "Yes, full slide editor", "Not listed"],
         ["One-time price", "$49", "$29.99"],
         ["Yearly price", "None", "$19.99"],
         ["Imports", "Unlimited, free", "20 sources a day free"],
         ["Word and PDF exports, free", "5 chat exports a day", "5 a day"],
         ["Markdown and text exports, free", "Counted in the 5 a day", "No daily limit"],
         ["Flashcards to Anki and Quizlet", "Free", "Yes"],
         ["Mind maps, transcripts, LaTeX, EPUB", "No", "Yes"],
         ["Obsidian sync", "No; Markdown files only", "Yes, with Pro"],
         ["Saved brand kit for slides", "Yes, with Pro", "Yes, with Pro"],
         ["Chrome Web Store", "Newer; no ratings yet", "About 60,000 users, 4.1 from 67 ratings"],
         ["Refunds", "Full refund within 14 days", "Terms shown before you pay; no extra guarantee promised"]],
        ["you need to change the text in NotebookLM slides, often or in long decks;", "you don't want slide images sent to a server;", "you import a lot and don't want a daily cap;", "you want to merge notebooks and clean up sources in bulk (Pro)."],
        ["you export mind maps, transcripts, LaTeX or EPUB;", "you keep your notes in Obsidian;", "you export Markdown many times a day without paying;", "you want the lowest one-time price."],
        """<h2 id="difference">The practical difference</h2>
<p>Ultra Exporter gets nearly everything out of a notebook in nearly every format. NotebookTools is built around finishing the work: fix the slides, put your brand on them, send the flashcards to your study app and keep your notebooks in order. If you can't name a format on its list that you need, start with the free slide editor.</p>
<h2 id="slides">Slides: the main reason to switch</h2>
<p>On Ultra Exporter's free plan, the PowerPoint file contains pictures of the slides. Its Pro plan rebuilds the words as text boxes over a locked background. NotebookTools rebuilds the text on the free plan too, and lets you edit it, move pictures, translate the deck and restyle it before you download.</p>
<h2 id="cost">What you pay</h2>
<p>Ultra Exporter's pricing page showed $19.99 a year or $29.99 once on """ + ALT_CHECKED + """. That is less than our <a href="/pricing">$49 Pro plan</a>. Compare what you would pay for: if it is only editable slides, flashcards or imports, NotebookTools gives you those free.</p>""" + PLAN + """
<h2 id="both">Can you use both?</h2>
<p>Yes. You can also leave Ultra Exporter installed and use our <a href="/tools/notebooklm-to-powerpoint">slide converter on the web</a>, with no second extension.</p>""",
        [("Is there a free alternative to NotebookLM Ultra Exporter?", "For editable slides, imports and flashcards, yes: NotebookTools does those free. For Obsidian sync, mind maps or transcripts, Ultra Exporter covers formats we don't."),
         ("How much is NotebookLM Ultra Exporter Pro?", "On January 1, 2027 its pricing page showed $19.99 a year or $29.99 as a one-time payment."),
         ("Can Ultra Exporter make editable PowerPoint files?", "Yes, with Pro, for up to 500 slides a month. The free plan saves each slide as a picture."),
         ("Which is cheaper?", "Ultra Exporter, if you need a paid plan: $29.99 once against $49. If you mainly need editable slides, NotebookTools costs nothing.")],
        [("/blog/notebooklm-chrome-extensions", "Best NotebookLM extensions and add-ons"), ("/compare/notebooktools-vs-kortex", "NotebookTools vs Kortex"), ("/tools/notebooklm-to-anki", "NotebookLM to Anki"), ("/pricing", "NotebookTools pricing")],
        "Free editable slides against more export formats and a lower lifetime price.",
        "<strong>Edit decks without leaving NotebookLM.</strong> The free extension adds an Edit deck button to every slide deck.",
        h1="A NotebookLM Ultra Exporter alternative with free slide editing"),
]


def page(p):
    iso, label = p.get("updated", (B.UPDATED, B.UPDATED_LABEL))
    crumbs = [("Home", "/")] + ([("Compare", "/compare")] if p["path"].startswith("/compare/") else []) + [(p["crumb"], p["path"])]
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "headline": p["h1"], "description": p["desc"], "url": B.BASE + p["path"], "mainEntityOfPage": B.BASE + p["path"],
         "image": B.BASE + "/assets/og-image.png", "datePublished": iso if "updated" in p else "2026-12-21", "dateModified": iso,
         "author": {"@type": "Organization", "name": "NotebookTools", "url": B.BASE},
         "publisher": {"@type": "Organization", "name": "NotebookTools", "url": B.BASE, "logo": {"@type": "ImageObject", "url": B.BASE + "/assets/favicon.png"}}},
        B.faq_schema(p["faq"]), B.breadcrumb(crumbs)]}
    nav = ' <span aria-hidden="true">/</span> '.join(f'<a href="{h}">{B.E(n)}</a>' if h != p["path"] else f"<span>{B.E(n)}</span>" for n, h in crumbs)
    faq = "".join(f"<h3>{B.E(q)}</h3><p>{B.E(a)}</p>" for q, a in p["faq"])
    links = "".join(f'<li><a href="{h}">{B.E(l)}</a></li>' for h, l in p["links"])
    cta = p.get("cta") or "<strong>Try NotebookTools first, free.</strong> Unlimited imports, the slide editor and flashcard export need no payment."
    return f"""{B.head(p['title'], p['desc'], p['path'], schema)}
  <body>
    <header class="site-header"></header>

    <main class="tools-main">
      <nav class="blog-breadcrumb" aria-label="Breadcrumb">{nav}</nav>
      <section class="tools-hero">
        <p class="eyebrow">{'Comparison' if p['path'].startswith('/compare/') else 'Guide'}</p>
        <h1>{B.E(p['h1'])}</h1>
        <div class="post-answer"><p class="post-answer-label">Short answer</p><p>{B.E(p['answer'])}</p></div>
        <div class="tools-badges"><span class="tools-badge">Updated <time datetime="{iso}">{label}</time></span></div>
      </section>

      {B.cta(cta)}

      <article class="tools-copy">
        {p['body']}
        <h2 id="faq">FAQ</h2>
        {faq}
        <h2 id="related">Related pages</h2>
        <ul>{links}</ul>
      </article>
    </main>

    <footer class="site-footer"></footer>
  </body>
</html>
"""


def hub(pages):
    path = "/compare"
    desc = "Honest comparisons for NotebookLM users: NotebookLM slides vs Gamma, PowerPoint converters, and alternatives to Codia NoteSlide, CopySlides and Ultra Exporter."
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "name": "NotebookLM comparisons", "url": B.BASE + path, "description": desc, "dateModified": B.UPDATED},
        {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": B.BASE + p["path"], "name": p["h1"]} for i, p in enumerate(pages)]},
        B.breadcrumb([("Home", "/"), ("Compare", path)])]}
    cards = "".join(f'<a class="tool-card" href="{p["path"]}"><h2>{B.E(p["h1"])}</h2><p>{B.E(p["card"])}</p></a>' for p in pages)
    return f"""{B.head("NotebookLM Comparisons: Slides, Converters and Extensions", desc, path, schema, md="/compare/index.md")}
  <body>
    <header class="site-header"></header>

    <main class="tools-main">
      <nav class="blog-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>Compare</span></nav>
      <section class="tools-hero">
        <p class="eyebrow">Compare</p>
        <h1>NotebookLM comparisons</h1>
        <p>We make NotebookTools, so we have an interest here. Each page says so, uses facts from the other product's own site, and names the cases where the other one is the better choice.</p>
      </section>
      <section class="tools-more"><div class="tools-grid">{cards}</div></section>
      <article class="tools-copy"><p>Also see the <a href="/blog/notebooklm-chrome-extensions">best NotebookLM Chrome extensions</a>, <a href="/blog/best-notebooklm-alternatives">NotebookLM alternatives</a> and <a href="/blog/notebooklm-vs-chatgpt">NotebookLM vs ChatGPT</a>.</p></article>
    </main>

    <footer class="site-footer"></footer>
  </body>
</html>
"""


def write(rel, html):
    f = B.SITE / rel
    f.parent.mkdir(exist_ok=True)
    f.write_text(html, encoding="utf-8")
    f.with_suffix(".md").write_text(MD.convert(html, Path(rel)), encoding="utf-8")


def main():
    for p in PAGES:
        write(p["path"].lstrip("/") + ".html", page(p))
    write("compare/index.html", hub([p for p in PAGES if p["path"].startswith("/compare/")]))
    print(f"Built {len(PAGES)} pages and /compare")


if __name__ == "__main__":
    main()
