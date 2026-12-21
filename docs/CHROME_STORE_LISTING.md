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
NotebookTools — Import, Organize & Export for NotebookLM & Gemini Notebook
```

## Short description (132 chars max)

```
Import ChatGPT, Claude, YouTube, X, Reddit and webpages into NotebookLM (Gemini Notebook), and organize every notebook in one table.
```

This comes from the package (`_locales/<lang>/messages.json`, `extDescription`), translated into all 13 languages. To change it, edit the package, not the dashboard.

## Detailed description

```
NotebookTools is the toolkit Google NotebookLM (now Gemini Notebook) is missing. Bring in sources from anywhere, keep every notebook organized, and take what NotebookLM makes into PowerPoint, Anki, Kahoot, PDF and Word. Free to start; Pro is a one-time $49.

FREE
• YouTube: a "Send to NotebookLM" button on every video; whole playlists and channels in bulk
• Webpages and open tabs: one page or every tab at once, or every link on a page
• AI chats: ChatGPT, Claude, Gemini, Perplexity, Grok and Kimi conversations as clean sources
• X threads, Reddit, LinkedIn and Google Docs as clean text
• Highlights: right-click selected text → Add to NotebookLM
• Bulk import queue and a source-limit meter on every notebook
• Slide editor: open a NotebookLM slide deck, fix any word, move pictures, translate it into 36 languages, and download an editable PowerPoint or PDF
• Restyle a deck in one click: themes, fonts, colours, your logo on every slide, find and replace (Pro: save your brand kit and reuse it on any deck)
• Infographic editor: an "Edit infographic" button on NotebookLM infographics: fix any word, move cards and icons, download PNG
• Flashcards and quizzes: export to Anki, Quizlet, Kahoot, Wayground (Quizizz), Moodle, CSV or a printable sheet
• Notebooks dashboard: every notebook in one place with search, pins and favorites
• Try the rest free, with limits: 3 folders and 5 tags, 5 chat exports a day, 10 saved prompts and a prompt queue of 3, 5 snapshots a day, 3 blog posts or carousels a month

PRO: $49 ONCE, LIFETIME
• No limits: unlimited folders and tags with bulk move, tag and delete
• Unlimited chat export: answers to PDF, Word or Markdown with citations, whole chats in six formats
• Unlimited saved prompts and a prompt queue of 25
• Source manager: duplicate scan, Google Drive refresh and bulk delete
• Unlimited snapshots, blog posts and carousels, no watermark
• Export whole notebooks, compare and merge notebooks
• Studio outputs created as you import
• Every future Pro feature, no subscription

HOW IT WORKS
1. Sign in to NotebookLM (notebook.google.com; the older notebooklm.google.com also works)
2. Install NotebookTools and pin it
3. Import from any page, the toolbar button or right-click; the NotebookTools toolbar appears inside every notebook
Imports use your existing NotebookLM sign-in. A NotebookTools account (Google or email) is only needed for Pro.

PRIVACY
Imports go from your browser straight to NotebookLM. Slide decks are edited and translated on your device. We do not sell data. The optional account stores only your email, plan and purchase record. Policy: https://www.notebooktools.com/privacy

NOT AFFILIATED WITH GOOGLE
NotebookTools is independent and is not affiliated with, endorsed by, or sponsored by Google.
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
