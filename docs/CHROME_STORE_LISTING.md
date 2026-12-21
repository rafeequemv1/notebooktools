# Chrome Web Store listing: NotebookTools v0.18.1

NotebookTools is live in the store (ID `fhjgbniefbimnklnnomlhkkiekcjddmj`), so this is an
**update**: upload the new package, then update the listing text, images and privacy tab.

## Build the package

```bash
bash scripts/build-extension-zip.sh
```

Upload `dist/notebooktools-extension.zip` (built from `notebooktools-extension/`, v0.18.1).

## Images

Upload from `store-assets/` (regenerate with `node scripts/store-assets/render.js`):
screenshots 1–5 in order, `promo-small-440x280.png` as the small promo tile and
`promo-marquee-1400x560.png` as the marquee.

## Extension name (75 chars max)

```
NotebookTools - Import, Organize & Export for Gemini Notebook (NotebookLM)
```

## Short description (132 chars max)

```
Import ChatGPT, Claude, YouTube, X, Reddit and webpages into NotebookLM (Gemini Notebook), and organize every notebook in one table.
```

This comes from the package (`_locales/<lang>/messages.json`, `extDescription`), translated into all 13 languages. To change it, edit the package, not the dashboard.

## Detailed description

```
THE PROBLEM

You found a great YouTube lecture, a useful article, a ChatGPT answer worth keeping, or a quote on a webpage. Getting it into NotebookLM means copying links, switching tabs and losing your flow. Then, once your notebooks fill up, they're hard to keep organized, and what NotebookLM makes for you is hard to get back out.

THE OUTCOME

NotebookTools fixes all three. It's a Chrome extension for Google NotebookLM (now also called Gemini Notebook) that:
→ adds sources from almost any site in one click,
→ keeps every notebook organized in one place, and
→ exports what NotebookLM makes to PowerPoint, PDF, Word, Anki and more.

Free to start, with no NotebookTools account needed: it uses your existing Google sign-in. Pro is a one-time $49 that removes every limit. No subscription.

WHAT YOU GET

→ YouTube videos, playlists and channels, sent to NotebookLM in one click
→ Webpages: the current tab, every open tab, or every link on a page
→ AI chats: ChatGPT, Claude, Gemini, Perplexity, Grok and Kimi conversations as clean sources
→ X posts, threads and articles, Reddit threads, LinkedIn posts and Google Docs as clean text
→ Highlighted text: right-click any selection → Add to NotebookLM
→ A toolbar inside every notebook: folders, tags, saved prompts, export and Studio tools
→ A notebooks dashboard: every notebook in one table with search, folders and tags
→ Exports: slide decks to editable PowerPoint, flashcards to Anki and Quizlet, chats to PDF and Word

Result: one place for your videos, pages, chats and quotes, ready to summarize, compare and ask follow-up questions, with the results ready to share.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
YOUTUBE → NOTEBOOKLM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pain: You want to summarize a lecture or tutorial, but adding the YouTube link to NotebookLM by hand breaks your focus.

Solution: Open any YouTube video and click the NotebookLM button next to Like and Share. Pick a notebook and you're done: the video is a source you can ask questions about right away. To add a whole playlist or channel at once, use the bulk import in the side panel.

Great for:
• Summarizing long lectures and podcasts
• Turning tutorials into study notes
• Research notebooks built from video sources

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WEBPAGES AND OPEN TABS → NOTEBOOKLM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pain: You're reading an article or report and want it in NotebookLM, but copying links into a doc is tedious, and you have 15 tabs open.

Solution: Click the NotebookTools icon in Chrome, choose a notebook, and add the current page. You can also add every open tab, or every link on a page, at once. A source counter shows how close each notebook is to its limit.

Great for:
• News articles, blog posts and reports
• Documentation and product pages
• Clearing out a browser full of research tabs

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI CHATS → NOTEBOOKLM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pain: Your best thinking happens in ChatGPT or Claude, and then it's stuck there.

Solution: A "Send to NotebookLM" button sits in the header of ChatGPT, Claude, Gemini, Perplexity, Grok and Kimi. One click sends the whole conversation to a notebook as a clean, readable source.

Great for:
• Keeping research chats next to the papers they came from
• Comparing answers from different AI tools in one notebook
• Building a library of your own prompts and results

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
X, REDDIT, LINKEDIN AND GOOGLE DOCS → NOTEBOOKLM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pain: Valuable threads and posts get lost in your timeline or bookmarks.

Solution: NotebookTools adds an import button to X posts and articles, Reddit threads, LinkedIn posts and Google Docs. Click it to send the text to NotebookLM, cleaned up and ready to read.

Great for:
• Saving expert threads to work through later
• Collecting community discussions for research
• Turning your own documents into sources

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HIGHLIGHTS → NOTEBOOKLM (RIGHT-CLICK)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pain: You highlight a great quote but have no fast way to save it.

Solution: Select any text → right-click → Add to NotebookLM. Choose a notebook, and the quote becomes a source straight away.

Great for:
• Academic reading and literature notes
• Saving statistics, definitions and key sentences
• Quote libraries and competitive research

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ORGANIZE EVERY NOTEBOOK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pain: After a few months you have dozens of notebooks and can't find anything.

Solution: The NotebookTools toolbar appears above every notebook, with folders, tags, favorites and saved prompts. The notebooks dashboard shows every notebook in one table that you can search, sort and filter. With Pro you can move, tag or delete notebooks in bulk, find duplicate sources, refresh Google Drive sources, and merge notebooks.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TAKE YOUR WORK OUT OF NOTEBOOKLM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pain: NotebookLM makes great slides, flashcards and answers, but they're hard to use anywhere else.

Solution:
• Slide editor: fix any word in a NotebookLM slide deck, move pictures, change the theme, translate it into 36 languages, and download an editable PowerPoint or PDF
• Infographic editor: fix text and move cards, then download a PNG
• Flashcards and quizzes: export to Anki, Quizlet, Kahoot, Wayground (Quizizz), Moodle, CSV or a printable sheet
• Chat export: save answers as PDF, Word or Markdown, with citations

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FREE AND PRO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Free, with no limits: every import, the slide editor, flashcard export and the notebooks dashboard.

Free, with daily limits: 3 folders and 5 tags, 5 chat exports a day, 10 saved prompts, 5 snapshots a day, and 3 blog posts or carousels a month.

Pro, $49 once, for life:
• No limits on anything
• Bulk actions, notebook merge and the source manager
• Every future Pro feature
You get a full refund within 14 days, no questions asked.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HOW TO START (2 MINUTES)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Sign in to NotebookLM at notebook.google.com (notebooklm.google.com also works)
2. Install NotebookTools and pin it in Chrome
3. Import your first source:
   • YouTube: on a video, click NotebookLM
   • Web: NotebookTools icon → Add page to notebook
   • AI chats, X, Reddit, LinkedIn: click Send to NotebookLM
   • Text: highlight → right-click → Add to NotebookLM
4. Open your notebook and ask questions across all your sources

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WHY NOTEBOOKTOOLS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ Made for NotebookLM users, not a generic web clipper
✓ Fast: one click from the page you're on
✓ Private: imports go straight from your browser to NotebookLM, never through our servers
✓ Uses your Google session, so there's no new login for imports
✓ Fair pricing: free to start, then a one-time $49 instead of a subscription
✓ In your language: English, Deutsch, Español, Français, Bahasa Indonesia, Italiano, 日本語, 한국어, Português, Türkçe, Tiếng Việt, 简体中文 and 繁體中文
✓ You choose where it appears: turn off the import button on any site in Settings

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WHO THIS IS FOR
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• Students building study notebooks, flashcards and revision podcasts
• Teachers turning sources into lessons, quizzes and slides
• Researchers collecting sources for reviews and reports
• Writers, journalists and creators archiving references and drafting posts
• Professionals turning web content into meeting-ready notes
• Anyone who uses NotebookLM or Gemini Notebook and wants less copy-pasting

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PRIVACY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NotebookTools doesn't sell your data. Imports use your signed-in NotebookLM session, directly from your browser. Slide decks are edited on your device. An account is optional and only needed for Pro; it stores just your email, plan and purchase record.

Privacy: https://www.notebooktools.com/privacy
Terms: https://www.notebooktools.com/terms
Refunds: https://www.notebooktools.com/refunds
Support: https://www.notebooktools.com/support
Website: https://www.notebooktools.com/

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DISCLAIMER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NotebookTools is independent and is not affiliated with, endorsed by or sponsored by Google, YouTube, X, OpenAI, Anthropic or NotebookLM. NotebookLM, Gemini and YouTube are trademarks of Google LLC.
```

## Category, language, URLs

- Category: **Productivity**
- Language: **English** (default). The add-on ships in 13 languages: English, German, Spanish, French, Indonesian, Italian, Japanese, Korean, Portuguese (Brazil), Turkish, Vietnamese, Chinese (Simplified) and Chinese (Traditional). The store name and short description come from `notebooktools-extension/_locales/<lang>/messages.json` (`extName`, `extDescription`), so each language's store page shows them translated. In the developer dashboard you can also add a translated long description per language.
- Homepage: `https://www.notebooktools.com/`
- Privacy policy: `https://www.notebooktools.com/privacy`
- Terms of service: `https://www.notebooktools.com/terms`
- Refund policy: `https://www.notebooktools.com/refunds` (full refund within 14 days, no questions asked; also add this URL in the Dodo dashboard's business/store settings)
- Support: `https://www.notebooktools.com/support`

---

## Single purpose description

```
NotebookTools is a productivity toolkit for Google NotebookLM (now Gemini Notebook): it brings content from the web into the user's notebooks and helps them organize those notebooks and export what they make.
```

## Permission justifications

### activeTab
```
Reads the URL and title of the current tab when the user clicks import, so that page can be added to NotebookLM.
```

### storage
```
Stores the user's preferences, import queue, saved prompts, snapshots and sign-in session locally on the device.
```

### unlimitedStorage
```
Saved slide-deck presentations (their slide pictures) and snapshots are kept on the user's device in IndexedDB and can exceed the default storage quota.
```

### downloads (optional, requested when first used)
```
Saves exported files the user asks for (PowerPoint, PDF, Word, flashcard files, notebook ZIPs) and finds NotebookLM files the user downloads so they can be reopened in the slide editor.
```

### contextMenus
```
Adds right-click actions: send highlighted text to NotebookLM, extract the links on a page for bulk import, and capture a snapshot.
```

### tabs
```
Lists open tabs when the user chooses "add open tabs" for bulk import, detects NotebookLM tabs, and opens the notebooks dashboard and checkout pages.
```

### identity
```
Lets the user sign in to their optional NotebookTools account with Google (chrome.identity.launchWebAuthFlow), only when they click "Continue with Google".
```

### scripting
```
Injects the snapshot capture overlay into the page the user wants to capture, and shows the upgrade dialog on pages where a keyboard shortcut was used. Only runs after a user action.
```

### Host permissions (<all_urls>)
```
Users import from any website, so the extension must read the page the user chooses to import (URL, title, selected text and links) and capture snapshots of it. It also adds import buttons on YouTube, X, Reddit and AI chat sites, and talks to NotebookLM (notebook.google.com and the older notebooklm.google.com) with the user's own signed-in session to list notebooks and add sources. Taking a snapshot of a tab (chrome.tabs.captureVisibleTab) requires <all_urls>.
```

### Remote code
```
No. All code is included in the package. The extension only exchanges data (JSON) with NotebookLM and with our account service (Supabase).
```

---

## Privacy practices tab (data usage)

Tick these data types:

| Data type | Why |
|---|---|
| **Personally identifiable information** | Email address, only for users who create an optional account (Pro). |
| **Authentication information** | Password or Google sign-in, and the session token, for the optional account, handled by our auth provider (Supabase). |
| **Website content** | Text, links and URLs of pages the user chooses to import, sent to the user's own NotebookLM. |

Leave everything else unticked (no health, financial/payment, location, web history, user activity or personal communications collected by the extension; payments happen on Dodo Payments' checkout page, not in the extension).

Then certify all three:
- Not sold to third parties
- Not used or transferred for purposes unrelated to the single purpose
- Not used or transferred to determine creditworthiness or for lending

---

## Before you submit

- [ ] Supabase → Authentication → URL Configuration → **Redirect URLs**: `https://www.notebooktools.com/account` (email links and website Google sign-in) and `https://fhjgbniefbimnklnnomlhkkiekcjddmj.chromiumapp.org/**` (extension Google sign-in)
- [x] Supabase Google provider enabled (checked 30 Nov 2026)
- [ ] Supabase → Authentication → Emails → Templates: paste the branded templates from `supabase/templates/`
- [ ] Supabase → Authentication → Attack Protection: turn on **leaked password protection**
- [ ] Dodo dashboard: webhook endpoint points to `https://vgqfjwwnezwhzwfhpmkz.supabase.co/functions/v1/dodo-webhook` for `payment.succeeded` and `refund.succeeded`, live mode
- [ ] End-to-end test with a real purchase (refund it afterwards): buy → Pro unlocks in the extension → "Pro is active" email arrives → refund → plan returns to Free
- [x] Screenshots and promo tiles: `store-assets/`
- [ ] Build the zip, upload, paste the text above, update the privacy tab, submit
