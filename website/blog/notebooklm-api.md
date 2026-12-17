# NotebookLM API in 2026: Official Preview, notebooklm-py and CLI Tools

> Yes: Google now has a Gemini Notebook API in Public Preview for personal accounts, plus an Enterprise API. How they compare with notebooklm-py and the nlm CLI.
> Source: https://www.notebooktools.com/blog/notebooklm-api

![Is there a NotebookLM API? Official options, notebooklm-py and CLI tools](https://www.notebooktools.com/assets/blog/notebooklm-api.webp)

Short answer

**Yes, but only a small one so far.** In late 2026 Google opened the **Gemini Notebook API** (Gemini Notebook is NotebookLM’s new name) as an early access Public Preview for **personal Google accounts**. It is free during the preview and it can create, list and update notebooks and add sources. It cannot yet ask questions or generate Audio Overviews, slide decks or other Studio outputs. Companies on Google Cloud have a separate **NotebookLM Enterprise API**, also in Preview. Community tools such as **notebooklm-py** and the **nlm** CLI cover far more, but they use undocumented endpoints and your Google session, so they can break and may not fit Google’s terms.

## Every way to automate NotebookLM, compared

There are now five realistic routes. Which one fits depends on your account type and on whether you need to *ask* notebooks things or only fill them with sources.

|  | Gemini Notebook API | NotebookLM Enterprise API | notebooklm-py | nlm CLI / MCP | NotebookTools extension |
|---|---|---|---|---|---|
| Made by | Google | Google Cloud | Community (open source) | Community (open source) | NotebookTools |
| Status | Public Preview | Preview | Unofficial | Unofficial | Chrome Web Store |
| Accounts | Personal Google accounts only | Licensed users in a Cloud project | Your own Google account | Your own Google account | Your own Google account |
| Sign-in | OAuth 2.0 token | Google Cloud credentials and IAM role | Browser login, saved cookies | Browser login, saved cookies | Your normal browser session |
| Create notebooks, add sources | Yes | Yes | Yes | Yes | Yes (bulk import) |
| Ask questions | Not yet (on the roadmap) | Not in the pages we checked | Yes | Yes | Yes (prompt queue) |
| Studio outputs | Not yet (on the roadmap) | Audio Overviews | Generate and download | Generate and download | Browse, play, export |
| Can break when the web app changes | No | No | Yes | Yes | Can; we ship fixes |
| Cost | Free during preview | Enterprise licenses | Free | Free | Free; Pro $49 once |

Checked against Google’s developer and Cloud documentation and each project’s README in December 2026. Preview APIs and unofficial tools change often; check the linked docs before you build on them.

post-cta

Get more out of NotebookLM

NotebookTools is a free Chrome extension for NotebookLM (Gemini Notebook). Import YouTube, webpages and AI chats in one click, keep every notebook in one table, and save answers as clean PDF or Word files.

[Add to Chrome, free](https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj) [See all features →](https://www.notebooktools.com/features)

/post-cta

## The official Gemini Notebook API (personal accounts)

For years the honest answer to “does NotebookLM have an API?” was no, unless you worked for a company on Google Cloud. That changed in late 2026. Google now documents a **Gemini Notebook API** at developers.google.com/notebook, served from `notebook.googleapis.com`. Google calls it an *early access Public Preview*: it works, but it can change and has no support guarantees.

### What it can do today

The v1 API has two resources, notebooks and sources:

| Method | What it does |
|---|---|
| notebooks.create, list, get, patch | Create a notebook, list yours, read one, rename it |
| notebooks.sources.create | Add a public web page, a YouTube video with captions, or plain text and Markdown |
| sources:upload | Upload a file such as a PDF, document, audio file or image (up to 200 MiB) |
| notebooks.sources.list, get | List a notebook’s sources and check whether each has finished processing |

That is the whole list. Google’s roadmap page names what is missing: Workspace accounts, deleting notebooks and sources, adding Drive files, **retrieving information from a notebook** and **generating artifacts**. It gives no dates. So right now the official API is a way to *fill* notebooks automatically. You still open Gemini Notebook in the browser to chat or make an Audio Overview.

### Who can use it and what it needs

- **A personal Google account.** During the preview, Workspace accounts get a permission error.
- **A Google Cloud project** with the Gemini Notebook API enabled. Requests carry an OAuth 2.0 access token with the notebook scope; there are no API keys.
- **One sign-in to Gemini Notebook first.** Google’s quickstart says the account must have opened the product once before the API can create notebooks.
- **Your plan’s limits still apply.** The API uses the same per-plan caps as the app: 100 notebooks and 50 sources per notebook on the free plan, more on Google AI plans. Each source is still capped at 500,000 words. See [NotebookLM source limits](https://www.notebooktools.com/blog/notebooklm-source-limits) for the full table.
- **Rate limits.** Google lists 100 read and 100 write requests per minute per project, and 20 new sources per minute per user. Above that you get HTTP 429 and should retry with backoff.

Google says the API is free to use during the Public Preview. It has not said what happens to pricing afterwards.

### The official MCP server

The same preview includes a remote MCP server at `https://notebook.googleapis.com/mcp`. Google lists Claude Code and Cursor as clients, plus any MCP client that supports remote Streamable HTTP servers. Its eight tools mirror the API: create, get, list and update notebooks; create, upload, get and list sources. Uploads through MCP are limited to small files (4 MiB). Like the API, it adds and organizes sources but does not answer questions yet. Our [NotebookLM MCP guide](https://www.notebooktools.com/blog/notebooklm-mcp) covers the community MCP servers and their risks in more detail.

## The NotebookLM Enterprise API (Google Cloud)

Organizations that buy NotebookLM Enterprise through Google Cloud (the docs now sit under Gemini Enterprise; older links pointed to Agentspace) have a separate API. It is also marked Preview. The pages we checked cover:

- **Notebooks:** create, get, list recently viewed, delete, and share with other users.
- **Sources:** add in batches (Google Docs and Slides, web pages, YouTube videos, raw text), upload a file, get and delete.
- **Audio Overviews:** a separate guide covers creating one for a notebook.

To call it, you need a Google Cloud project, a NotebookLM Enterprise license assigned to your user, and the Cloud NotebookLM User IAM role. Requests go to the regional Discovery Engine endpoint and authenticate with a Google Cloud token. If your company already pays for Enterprise, this is the most complete official route. If it does not, it is not a practical way to get API access as an individual. Plan prices are in our [NotebookLM pricing guide](https://www.notebooktools.com/blog/notebooklm-pricing-plans).

## notebooklm-py: the unofficial Python library and CLI

**notebooklm-py** (github.com/teng-lin/notebooklm-py, on PyPI as `notebooklm-py`, MIT licence) is the best-known community project. It describes itself as an *unofficial* Python API and CLI, not affiliated with Google. It talks to the same internal endpoints the Gemini Notebook website uses, so it can do almost everything the app can:

- Create, copy, rename and delete notebooks; add URLs, YouTube videos, files, Drive files and pasted text.
- Ask questions and get cited answers, save answers as notes, run web and Drive research.
- Generate Audio and Video Overviews, slide decks, infographics, quizzes, flashcards, reports, data tables and mind maps, and download them (MP3, MP4, PDF, PPTX, PNG, JSON, Markdown, CSV).
- An MCP server, a local REST server and a skill for coding agents such as Claude Code and Codex.

Its README gives this quick start for the command line (copied from the project; check the README for the current version before you run it):

```
uv tool install "notebooklm-py[browser]"
notebooklm login
notebooklm create "My Research"
notebooklm use <notebook_id>
notebooklm source add "./paper.pdf"
notebooklm ask "What are the key themes?"
```

`notebooklm login` opens a browser so you sign in to Google, then the tool keeps your session cookies on disk. The library also supports importing cookies from a signed-in Chrome profile and a longer-lived “master token” for servers. In Python, it exposes an async `NotebookLMClient`; the README’s Python API docs show the full set of calls.

Read its own warning before you rely on it. The README says it uses **undocumented Google APIs that can change without notice**, that heavy use may be throttled, and that it is best for prototypes, research and personal projects.

## The nlm CLI and other community tools

**notebooklm-mcp-cli** (by jacob-bd, now at github.com/jacob-bd/gemini-notebook-mcp-cli) installs a command-line tool called `nlm` and an MCP server. It covers notebooks, sources, research, cited chat, sharing, and generating and downloading Studio formats. `nlm login` opens a browser, you sign in, and it extracts the cookies. Its disclaimer says it uses internal APIs that are undocumented, may change without notice, need cookies from your browser, and **may not be aligned with Google’s Terms of Service**.

You will also find ports in other languages (a Go client, for example), browser-driving MCP servers, and paid hosted services that wrap these same techniques behind a REST endpoint. A hosted service adds a third party between you and your Google account, so read its privacy terms closely.

### The risks, in short

- **Your Google session is the key.** A saved cookie file or master token can reach more than NotebookLM. Keep it private, and use a separate Google account if you can.
- **Breakage.** When Google changes the web app, these tools stop working until someone updates them.
- **Terms.** Automated access outside official APIs may conflict with Google’s Terms of Service. Do not use these on a work account without IT approval.
- **Usage limits.** Chat and Studio use counts against your plan’s limits, which refresh every 5 hours up to a weekly cap. A script can use up a day’s allowance quickly.

Our [NotebookLM privacy guide](https://www.notebooktools.com/blog/notebooklm-privacy) covers what Google does with your sources either way.

## Do-it-yourself browser automation

You can also write your own script with Playwright, Puppeteer or Selenium that opens Gemini Notebook in a logged-in browser and clicks through it. This is how some MCP servers work. It needs no reverse-engineered endpoints, but it is the most fragile option: a renamed button or a new layout breaks it, and it is slow because it waits for the page like a person would. The same terms and session risks apply. For most jobs, one of the routes above is less work.

## No-code automation with the NotebookTools extension

Many people who search for a NotebookLM API want three things: add lots of sources at once, run the same set of prompts on every notebook, and get the results out. You can do all three from the browser, inside your normal Google sign-in, with the [NotebookTools Chrome extension](https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj):

| You want to | In the extension | Plan |
|---|---|---|
| Add many sources | [Bulk import](https://www.notebooktools.com/features/bulk-import): all open tabs, the videos in a YouTube playlist, or every link on a page, in one run with the source limit tracked | Free |
| Run a list of prompts | [Prompt queue](https://www.notebooktools.com/features/prompt-queue): up to 25 prompts sent one after another, then all answers copied or downloaded as Markdown | Pro |
| Get answers out | [Chat export](https://www.notebooktools.com/features/chat-export): last answer to PDF, Word or Markdown; whole chat to Markdown, JSON, CSV, HTML or PDF; whole notebook as a ZIP | Pro |
| Get flashcards and quizzes out | [Flashcards export](https://www.notebooktools.com/features/flashcards-export) to Anki, Quizlet, Kahoot, Moodle, CSV or Markdown | Free |
| Edit slide decks | [Slide editor](https://www.notebooktools.com/tools/edit-notebooklm-slides): slide deck PDF to editable PowerPoint, in your browser | Free web tool |

This is not an API. You cannot call it from a server or a cron job. But it needs no Cloud project and no cookie files, and it works with Workspace accounts, which the official preview API does not yet support. Pro is $49 once, not a subscription.

## Which option should you use?

- **You want to fill notebooks from a script, with a personal account:** use the official Gemini Notebook API. It is the only consumer route Google supports.
- **Your company has NotebookLM Enterprise:** use the Enterprise API and ask IT for a license and the IAM role.
- **You need to ask questions or generate Studio outputs from code today:** notebooklm-py or nlm are the only options, with the risks above. Use a separate account and non-sensitive sources, pin a version, and expect breakage.
- **You want Claude or another agent to use your notebooks:** try Google’s official MCP server for adding sources, and read our [MCP guide](https://www.notebooktools.com/blog/notebooklm-mcp) before using a community one.
- **You do not write code:** use the extension for bulk import, prompt queues and exports.

## FAQ

### Is there an official NotebookLM API?

Yes. Google’s Gemini Notebook API is in early access Public Preview for personal Google accounts and is free during the preview. It can create, list and update notebooks and add sources. Organizations on Google Cloud have the separate NotebookLM Enterprise API, also in Preview.

### Can the NotebookLM API answer questions or make Audio Overviews?

Not the consumer Gemini Notebook API, yet. Google lists retrieving information and generating artifacts on its roadmap without dates. The Enterprise API documents creating Audio Overviews. Unofficial libraries such as notebooklm-py can do both today.

### Is notebooklm-py official?

No. It is an open-source community project, not affiliated with Google. It uses undocumented endpoints from the NotebookLM website and your Google session cookies, so it can break without notice and may conflict with Google’s terms.

### Is there a NotebookLM CLI?

Not from Google. The community options are the `notebooklm` command from notebooklm-py and the `nlm` command from notebooklm-mcp-cli. Both sign in through your browser and use unofficial endpoints.

### Does the API work with Google Workspace accounts?

Not during the preview. Workspace accounts get a permission error; Google lists Workspace support on its roadmap. Workspace organizations that need an API today should look at NotebookLM Enterprise.

### Does the API get around NotebookLM’s source limits?

No. The API uses the same plan limits as the app, such as 50 sources per notebook and 100 notebooks on the free plan, and adds its own request rate limits.

### Is there a NotebookLM API key?

No. The official API takes no API keys. It uses an OAuth 2.0 access token for your Google account and a Google Cloud project. Unofficial tools use your browser session instead.

![NotebookTools](https://www.notebooktools.com/assets/logo-wordmark-sm.png)

## Import to NotebookLM in one click

Free Chrome extension. Import YouTube, webpages, X posts, and highlights into your notebooks.

- YouTube watch-page button
- Right-click any highlight
- Works with your Google sign-in

[![Available in the Chrome Web Store](https://www.notebooktools.com/assets/chrome-web-store-badge.png)](https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj)

Free · No extra account
