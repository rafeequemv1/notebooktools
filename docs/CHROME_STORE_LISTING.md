# Chrome Web Store listing: NotebookTools v0.18.2

NotebookTools is live in the store (ID `fhjgbniefbimnklnnomlhkkiekcjddmj`), so this is an
**update**: upload the new package, then update the listing text, images and privacy tab.

## Build the package

```bash
bash scripts/build-extension-zip.sh
```

Upload `dist/notebooktools-extension.zip` (built from `notebooktools-extension/`, v0.18.2).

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
Send videos, webpages and AI chats to NotebookLM (Gemini Notebook) in one click, and keep every notebook organized.
```

This comes from the package (`_locales/<lang>/messages.json`, `extDescription`), translated into all 13 languages. To change it, edit the package, not the dashboard.

## Detailed description

Keep brand names out of lists here and in the short description: v0.18.2 was rejected for "keyword spam" (Yellow Argon) because of lists of AI apps, study apps and sites.

```
THE PROBLEM

You found a great lecture, a useful article or an AI chat answer worth keeping. Getting it into NotebookLM means copying links, switching tabs and losing your flow. Then, as your notebooks pile up, they get hard to keep organized, and what NotebookLM makes for you is hard to take anywhere else.

THE OUTCOME

NotebookTools fixes all three. It's a Chrome extension for Google NotebookLM (now also called Gemini Notebook) that:
→ adds sources from the page you're on in one click
→ keeps every notebook organized in one place
→ exports slides, flashcards and answers to the files you already use

It's free to start, and imports use your existing Google sign-in. Pro is a one-time $49 that removes every limit, with no subscription.


IMPORT IN ONE CLICK

Pain: Adding a video, article or chat to a notebook by hand breaks your focus.

Solution:
• YouTube: a button next to Like and Share sends the video to a notebook. Whole playlists and channels can be added in bulk.
• Webpages: add the current tab, every open tab, or every link on a page from the toolbar icon.
• AI chats: a "Send to NotebookLM" button in popular AI chat apps sends the whole conversation as a clean, readable source.
• Social posts and documents: send threads, posts and shared docs as clean text.
• Highlights: select text, right-click, and choose Add to NotebookLM.

A counter shows how close each notebook is to its source limit, so you never hit it by surprise.


ORGANIZE EVERY NOTEBOOK

Pain: After a few months you have dozens of notebooks and can't find anything.

Solution: A toolbar appears above every notebook, with folders, tags, favorites and saved prompts. The notebooks dashboard shows all your notebooks in one table you can search, sort and filter. With Pro you can also:
• move, tag or delete notebooks in bulk
• find duplicate sources
• refresh Google Drive sources
• merge notebooks


TAKE YOUR WORK ANYWHERE

Pain: The slides, flashcards and answers you make are hard to use outside the notebook.

Solution:
• Slide editor: fix any word in a slide deck, move pictures, change the theme, translate it, and download an editable PowerPoint or PDF.
• Infographic editor: fix text and move cards, then download a PNG.
• Flashcards and quizzes: export them to popular study and quiz apps, a spreadsheet, or a printable sheet.
• Chat export: save answers as PDF, Word or Markdown, with citations.


FREE AND PRO

Free, with no limits: every import, the slide editor, flashcard export and the notebooks dashboard.

Free, with daily limits: folders and tags, chat export, saved prompts, snapshots, and the blog and carousel makers.

Pro is $49 once, for life. It includes:
• no limits on anything
• bulk actions, notebook merge and the source manager
• every future Pro feature

If Pro isn't right for you, you get a full refund within 14 days, no questions asked.


HOW TO START

1. Sign in to NotebookLM in Chrome.
2. Install NotebookTools and pin it to your toolbar.
3. Import your first source: click the button on a video or chat, use the toolbar icon on any page, or right-click highlighted text.
4. Open your notebook and ask questions across all your sources.


WHY NOTEBOOKTOOLS

✓ Made for notebook users, not a generic web clipper
✓ One click from the page you're on
✓ Private: imports go straight from your browser to your notebook, never through our servers
✓ No new login for imports
✓ Fair pricing: free to start, then a one-time payment instead of a subscription
✓ Available in 13 languages
✓ You choose where it appears: turn off the import button on any site in Settings


WHO IT'S FOR

Students, teachers, researchers, writers and professionals who use NotebookLM and want less copy-pasting and more time to think.


PRIVACY

NotebookTools doesn't sell your data. Imports use your own signed-in session, directly from your browser. Slide decks are edited on your device. An account is optional and only needed for Pro; it stores just your email, plan and purchase record.

Privacy: https://www.notebooktools.com/privacy
Terms: https://www.notebooktools.com/terms
Refunds: https://www.notebooktools.com/refunds
Support: https://www.notebooktools.com/support


NotebookTools is an independent product and is not affiliated with, endorsed by or sponsored by Google.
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
