# NotebookLM prompts for lawyers

> In legal work, NotebookLM is most useful for finding and arranging what is already in your documents: clauses, dates and contradictions, each with a citation you can open. Ask for exact quotes and clause numbers. Confirm your firm and client allow the upload first, and check everything against the originals.

- Page: https://www.notebooktools.com/tools/notebooklm-prompts/for-lawyers
- Updated: 2027-01-02

## The prompts

### Contract review table

Paste in: Chat

```
Review [CONTRACT]. Table: clause number, topic, exact wording of the key obligation, who owes it, deadline or trigger, and consequence of breach. Cover term, termination, liability, indemnity, confidentiality, payment, assignment and governing law. Write “no clause found” where there is none.
```

The “no clause found” rows are often the important ones.

### Compare with our standard

Paste in: Chat

```
Compare [THEIR CONTRACT] with [OUR TEMPLATE]. List every point where theirs is less favourable to [CLIENT]. For each: both wordings quoted with clause numbers, the practical effect, and our template wording as a fallback.
```

Add your playbook as a source to include your positions.

### Chronology

Paste in: Chat

```
Build a chronology of [MATTER] from these documents. Table: date, event, people involved, document and page. Use exact dates as written; mark approximate ones. Put conflicting dates for the same event on separate rows and flag them.
```

Flagged conflicts are worth checking first.

### Contradictions in testimony

Paste in: Chat

```
Compare what [WITNESS A] and [WITNESS B] say about [EVENT]. Quote both with page and line, say whether they agree, differ or are silent, and list where either contradicts a document. Do not assess credibility.
```

Works for transcripts with page and line numbers in the text.

### Case brief

Paste in: Chat

```
Brief [CASE] from the judgment in my sources: parties, procedural history, facts that mattered, issue, holding, reasoning in numbered steps, and any dissent. Quote the key passage for the holding. Use only the judgment, not outside knowledge.
```

Check that the case is still good law in a legal database.

### Key dates and notices

Paste in: Chat

```
List every deadline, renewal date, notice period and option in these agreements. Table: agreement, clause, what must be done, by whom, when, and how notice must be given. Sort by date. Separately, list dates that depend on an event.
```

Calculate and diarise deadlines yourself.

### Plain-language client note

Paste in: Chat

```
Explain [DOCUMENT] to a client with no legal training, in under 400 words. Cover what it does, what they must do, the three biggest risks and what they need to decide. Put the clause number after each point. No legal Latin.
```

A draft for a lawyer to review.

### Questions for a deposition

Paste in: Chat

```
From these documents, draft questions for [WITNESS] on [TOPIC]. Group by document, start with facts they can't dispute, and move to the gaps and contradictions. After each question note the exhibit and page behind it.
```

A starting list. Adapt it to your strategy.

### Matter summary

Paste in: Report

```
Write a two-page summary of [MATTER] for a colleague taking it over: parties, current position, key documents, chronology of the main events, open issues, and next steps with dates. Cite a document for each fact and list what is missing from the file.
```

Handy for handovers and holidays.

## Where to paste

- Chat: Open your notebook. Tick the sources the prompt should use. Paste the prompt into the chat box at the bottom and send.
- Report: Open Studio on the right. Choose Reports, then Create your own. Paste the prompt and generate.

## Tips

- **Check permission first.** Confirm that your firm, client terms and local rules allow the documents to be uploaded, and which account type to use.
- **Ask for exact words.** Quotes with clause or page numbers are quick to verify.
- **Don't ask it for the law.** It works from your sources. Use a legal database for authorities and whether they still apply.
- **One matter per notebook.** It keeps files separate and answers relevant.

## FAQ

### Can lawyers use NotebookLM?

Many use it to organise and search their own documents. Whether you may upload client material depends on your firm's policy, your client's terms and your professional rules.

### Is NotebookLM confidential?

It depends on the account. Google publishes different terms for personal and for Workspace accounts, so read the ones that apply to you. Our NotebookLM privacy guide explains the differences.

### Can NotebookLM review a contract?

It can list clauses, compare versions and point out what is missing, with citations. It doesn't give legal advice, and it can miss things, so a lawyer must check the result.

### Will it invent cases?

It answers from the sources you add, which lowers that risk. Ask it to use only the judgment in your sources and check every authority before you rely on it.

NotebookTools is independent and not affiliated with Google. Chrome extension: https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj
