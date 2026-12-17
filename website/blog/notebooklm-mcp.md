# NotebookLM MCP Server and API: Official Preview and Community Options (2026)

> Google now has an official Gemini Notebook API and MCP server in Public Preview for personal accounts. What they can do, community MCP servers and their risks.
> Source: https://www.notebooktools.com/blog/notebooklm-mcp

![NotebookLM MCP server and API: what works in 2026](https://www.notebooktools.com/assets/blog/notebooklm-mcp.webp)

Short answer

**Yes, there is now an official one, but it is limited.** In late 2026 Google opened the **Gemini Notebook API** and a remote **MCP server** (`notebook.googleapis.com/mcp`) as an early access Public Preview for **personal Google accounts**. They can create notebooks and add sources; they **cannot yet answer questions** about your sources or make Audio Overviews. Companies on Google Cloud have a separate **NotebookLM Enterprise** API. The other NotebookLM MCP servers on GitHub are **unofficial community projects** that drive your logged-in browser or reuse your Google session cookies, so they can break without notice and may not fit Google’s terms.

post-cta

A safer way to move NotebookLM answers into Claude

Imports are free. Pro ($49 one-time, lifetime) unlocks the notebooks dashboard, source manager (duplicate scan, Drive refresh), Studio files, blog and carousel makers, snapshots, a prompt library with / commands, and chat export to PDF/Word.

[Add to Chrome, free](https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj) [Export NotebookLM chats to PDF or Word →](https://www.notebooktools.com/features/chat-export)

/post-cta

## What is MCP, in one paragraph

MCP (Model Context Protocol) is an open standard that Anthropic introduced in November 2024. It lets an AI assistant such as Claude call outside tools through small programs called *MCP servers*. A server exposes actions (“search this notebook”, “add this source”) and the assistant decides when to use them. Claude Desktop, Claude Code and a growing list of other clients can connect to MCP servers.

So a “NotebookLM MCP server” is a program that sits between Claude and NotebookLM (now Gemini Notebook). Claude sends it a request, the server talks to NotebookLM, and the answer comes back into your Claude chat. The hard part is the middle step: how the server reaches NotebookLM at all.

## Is there a NotebookLM API?

Yes, and since late 2026 not only for companies. It depends on which NotebookLM you use.

|  | Consumer NotebookLM (Gemini Notebook) | NotebookLM Enterprise |
|---|---|---|
| Who it is for | Personal Google accounts (the API preview does not support Workspace accounts yet) | Organizations on Google Cloud |
| Official API | **Yes**, the Gemini Notebook API (Public Preview, free during the preview) | **Yes**, documented by Google Cloud (Preview) |
| How you sign in | OAuth 2.0 token for your Google account, plus a Google Cloud project | Google Cloud credentials and IAM roles |
| What you need | A personal Google account and a Cloud project with the API enabled | A Cloud project, NotebookLM Enterprise licenses, the right IAM role |
| Official MCP server | **Yes**, at notebook.googleapis.com/mcp (Public Preview) | None from Google that we could confirm |

Google’s Cloud documentation has a page called [“Create and manage notebooks (API)”](https://cloud.google.com/gemini/enterprise/notebooklm-enterprise/docs/api-notebooks) for NotebookLM Enterprise. It covers creating and managing notebooks with REST calls authenticated through Google Cloud. If your company already pays for NotebookLM Enterprise, that API is the supported route, and anything you build on it (including your own MCP server) rests on documented ground.

For everyone else, Google now documents the [Gemini Notebook API](https://developers.google.com/notebook), an early access Public Preview for personal Google accounts. It can create, list and update notebooks and add sources: web pages, YouTube videos, plain text and Markdown, or uploaded files. Google’s roadmap lists asking questions of a notebook, generating Studio outputs, deleting, Drive sources and Workspace support as future work, with no dates. Our [NotebookLM API guide](https://www.notebooktools.com/blog/notebooklm-api) compares it in detail with the Enterprise API, notebooklm-py and CLI tools.

## Google’s official Gemini Notebook MCP server

The same preview includes a remote MCP server at `https://notebook.googleapis.com/mcp`. It speaks Streamable HTTP, and Google lists Claude Code and Cursor as clients, plus any MCP client that supports remote Streamable HTTP servers. It has eight tools:

- **Notebooks:** create_notebook, get_notebook, list_notebooks, update_notebook.
- **Sources:** create_source (a web URL, a YouTube video, or plain text or Markdown), upload_source (a small local file, up to 4 MiB), get_source and list_sources (to check processing status).

**What it cannot do yet:** ask a notebook questions, return cited answers, generate Audio Overviews or other Studio outputs, or delete anything. So today it is a way for an agent to build and fill notebooks; you still open Gemini Notebook to chat with them.

**What it needs:** a personal Google account (Workspace accounts are not supported yet) that has signed in to Gemini Notebook at least once, a Google Cloud project, and an OAuth 2.0 access token with the notebook scope. Tokens from `gcloud` expire after an hour, so plan for refreshing them. It is a preview: Google can change it, and your plan’s normal notebook and source limits still apply.

## Community NotebookLM MCP servers

Several open-source projects on GitHub call themselves NotebookLM MCP servers. None of them are made or endorsed by Google. Unlike the official server, most of them can ask your notebooks questions, which is why people still use them. Two well-known examples, as of December 2026:

- **[PleasePrompto/notebooklm-mcp](https://github.com/PleasePrompto/notebooklm-mcp)** (TypeScript). It drives a real Chrome browser: you log in to Google once in a visible window and it reuses that browser profile to ask your notebooks questions and return cited answers. Its README now says the project is **archived and no longer maintained**, and that it may stop working when NotebookLM changes.
- **[jacob-bd/gemini-notebook-mcp-cli](https://github.com/jacob-bd/gemini-notebook-mcp-cli)** (Python, on PyPI as notebooklm-mcp-cli). It ships a command-line tool and an MCP server. It signs in by extracting your Google session cookies from a browser profile and calls NotebookLM’s internal web endpoints. Its own disclaimer says those endpoints are undocumented, may change without notice, and that the tool may not be aligned with Google’s Terms of Service.

Other forks and smaller projects exist, and new ones appear often. Most follow one of the same two patterns: **browser automation** or **reused session cookies**. We do not list install commands here because they change between versions. If you decide to try one, follow the current README of the exact repository and read its open issues first.

## Risks of unofficial NotebookLM MCP servers

Before you connect Claude to your notebooks this way, weigh these points:

- **It is unofficial.** Google does not support these tools. If something goes wrong, there is no help desk. If you only need to create notebooks and add sources, use Google’s official MCP server instead.
- **It uses your Google session.** A browser profile or a cookie file that is signed in to your Google account can often reach more than NotebookLM. Anyone who gets that file may be able to act as you. Use a separate Google account if you experiment.
- **It can break at any time.** NotebookLM’s web app changes often. A redesign, a new sign-in check or a renamed button can stop a server overnight. One of the best-known projects is already archived.
- **Google’s terms.** Automated access to Google services outside official APIs may conflict with Google’s Terms of Service. Read them yourself, and do not use these tools on a work account without your IT team’s approval.
- **Usage limits still apply.** Since September 2026, NotebookLM chat and Studio use is measured with limits that refresh every 5 hours up to a weekly cap. An agent that fires many questions can use up your allowance quickly.
- **Data flows to two AI services.** Answers from your notebooks pass into Claude’s context. Check that you are allowed to share that material with both providers. Our [NotebookLM privacy guide](https://www.notebooktools.com/blog/notebooklm-privacy) covers the Google side.

## A safer workflow: NotebookLM and Claude without an MCP server

For most people the goal is simple: use NotebookLM’s source-grounded answers inside a Claude conversation. You can do that without handing a third-party tool your Google login.

1. **Build the notebook in NotebookLM.** Add your PDFs, Google Docs, web pages and YouTube videos. Free accounts get 50 sources per notebook; see [NotebookLM source limits](https://www.notebooktools.com/blog/notebooklm-source-limits).
2. **Ask NotebookLM the grounded questions.** Let it do what it is good at: answers with citations to your own sources. Our [NotebookLM prompts guide](https://www.notebooktools.com/blog/best-notebooklm-prompts) has starting points.
3. **Export the answers.** Copy the replies, save them as notes, or use the [NotebookTools chat export to PDF or Word](https://www.notebooktools.com/features/chat-export) to save the whole conversation with its formatting.
4. **Give the export to Claude.** Attach the PDF or Word file to a Claude chat or project. Claude can now rewrite, compare or plan from it, and you control exactly what it sees.
5. **Keep shared sources in Google Drive.** If both tools need the same raw documents, keep them in Drive. Add them to NotebookLM as Drive sources and upload the same files to Claude when needed.
6. **Use an official API for automation.** On a personal account, the Gemini Notebook API and MCP server can create notebooks and add sources. Teams on Google Cloud should ask IT about NotebookLM Enterprise and its documented API rather than cookie-based tools.

This takes a few more clicks than an MCP server, but nothing breaks when NotebookLM updates, and your Google session never leaves your browser.

## When an unofficial MCP server might still make sense

If you are a developer experimenting on a personal, throwaway Google account with non-sensitive sources, a community server can be a useful way to see how agent workflows feel. Treat it as a prototype. Pin a specific version, keep the cookie or profile files private, and expect to fix it when NotebookLM changes. For anything you depend on, use the official Gemini Notebook API or MCP server, the Enterprise API, or the export workflow above.

## FAQ

### Does NotebookLM have an API?

Yes, since late 2026. Google’s Gemini Notebook API is in early access Public Preview for personal Google accounts and is free during the preview. It can create, list and update notebooks and add sources, but cannot yet answer questions or generate Studio outputs. Organizations on Google Cloud have the separate NotebookLM Enterprise API. See our [NotebookLM API guide](https://www.notebooktools.com/blog/notebooklm-api).

### Is there an official NotebookLM MCP server?

Yes. Google runs a remote MCP server at notebook.googleapis.com/mcp as part of the same Public Preview, for personal accounts. Its tools create, read, list and update notebooks and add, upload, read and list sources. It does not answer questions about your sources yet. The other NotebookLM MCP servers on GitHub are unofficial community projects.

### Can Claude use NotebookLM?

Partly. Claude Code and other MCP clients can connect to Google’s official MCP server to create notebooks and add sources. To get answers from your notebooks into Claude, use an unofficial MCP server at your own risk, or export NotebookLM answers to PDF or Word and attach them to a Claude chat.

### Are NotebookLM MCP servers safe?

Google’s official MCP server uses OAuth and Google’s documented API, so it carries the usual preview risks only. Community servers carry real risks: they need access to your signed-in Google session, they can break whenever NotebookLM changes, and their own authors warn they may not fit Google’s terms. Use a separate account and non-sensitive sources if you try one.

### Does the Gemini Notebook rename change API access?

No. Gemini Notebook is the new name for NotebookLM. The new developer API and MCP server use the Gemini Notebook name, and the Enterprise API is still the route for organizations.

![NotebookTools](https://www.notebooktools.com/assets/logo-wordmark-sm.png)

## Import to NotebookLM in one click

Free Chrome extension. Import YouTube, webpages, X posts, and highlights into your notebooks.

- YouTube watch-page button
- Right-click any highlight
- Works with your Google sign-in

[![Available in the Chrome Web Store](https://www.notebooktools.com/assets/chrome-web-store-badge.png)](https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj)

Free · No extra account
