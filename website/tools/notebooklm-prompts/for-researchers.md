# NotebookLM prompts for researchers

> For research, ask NotebookLM for tables with one row per paper, ask it to quote before it interprets, and tell it to write “not reported” when a detail is missing. The prompts below cover screening, extraction, synthesis and review. Replace the [CAPITALS], and check every citation before you use it.

- Page: https://www.notebooktools.com/tools/notebooklm-prompts/for-researchers
- Updated: 2027-01-02

## The prompts

### Data extraction table

Paste in: Chat

```
For each paper, one row: author and year, design, sample size, population, measure of [OUTCOME], main result with its effect size and confidence interval, and funding. Copy the numbers exactly. Write “not reported” if a value is missing; never estimate.
```

Check a sample of rows against the papers by hand.

### Screen against criteria

Paste in: Chat

```
My inclusion criteria are: [CRITERIA]. For each source say include, exclude or unsure, name the criterion that decided it and quote the sentence you relied on. When in doubt choose unsure.
```

A first pass only. You make the final decision.

### Where papers disagree

Paste in: Chat

```
Find the points about [QUESTION] where my sources disagree. For each: who says what, with quotes, and whether the disagreement could come from different methods, samples, definitions or dates. Do not decide who is right.
```

Often the best starting point for a discussion section.

### Trace a claim

Paste in: Chat

```
Which sources make the claim that [CLAIM]? For each, quote it, say whether it is their own finding or cited from someone else, and name who they cite. List any source that gives evidence against it.
```

Stops you citing a paper for something it only repeats.

### Definitions compared

Paste in: Chat

```
How does each source define and measure [CONCEPT]? Table: source, definition quoted, measure used, and what that measure leaves out. Then group the definitions into families and say which are not comparable.
```

Useful before combining results.

### Related work draft

Paste in: Chat

```
Draft a related work section of about [WORDS] words on [TOPIC], organised by idea rather than by paper. Each paragraph: what is known, how it was shown, what is still open. Cite the source for each sentence, and end by leading to this gap: [YOUR GAP].
```

Treat it as an outline and rewrite it in your own words.

### Tough reviewer

Paste in: Chat

```
Read [YOUR DRAFT] as a strict but fair reviewer. List the main concerns in order of seriousness: claims without support, alternative explanations, missing comparisons and unclear methods. Quote the passage each time and say what would fix it.
```

Check your journal's rules on AI tools first.

### Conference talk

Paste in: Slide deck

```
A [MINUTES]-minute talk on [PAPER] for [AUDIENCE]. Slides: the question, why it matters, the method in one picture, two or three results each with one figure idea, the limits, and the takeaway. Headlines state the finding. Under 25 words per slide.
```

Redraw your charts from real data: the editor has real PowerPoint charts.

### Listen to the literature

Paste in: Audio Overview

```
Discuss what these papers together say about [QUESTION] for a researcher in the field. Skip basic definitions. Spend the time on where the results conflict, how strong each design is and what study should come next.
```

Good for reading on the move.

## Where to paste

- Chat: Open your notebook. Tick the sources the prompt should use. Paste the prompt into the chat box at the bottom and send.
- Slide deck: Open Studio on the right. Click the pencil on Slide deck (Customise). Paste the prompt into "Describe the slide deck" and generate.
- Audio Overview: Open Studio on the right. Click the pencil on Audio Overview (Customise). Paste the prompt into the focus box and generate.

## Tips

- **One question per notebook.** Mixed topics give mixed answers.
- **Ask for the quote first.** An answer with the exact sentence is quick to verify.
- **Scanned PDFs need text.** If a paper is a scan, run free OCR first.
- **Mind confidential work.** Don't upload papers you are reviewing or data you are not allowed to share.

## FAQ

### Is NotebookLM good for literature reviews?

It is good at comparing and summarising papers you have already chosen, with citations to each one. It doesn't replace a systematic search or your own judgement of quality.

### Can NotebookLM make up citations?

Its answers link to passages in your sources, so made-up references are less likely than in a general chatbot. It can still misread a passage, so click through to every citation you plan to use.

### How many papers can I add?

The free plan allows 50 sources per notebook, and paid plans allow more. Ticking a smaller set for each question usually gives better answers.

### Can I use NotebookLM for my thesis?

Check your university's policy. Most treat organising and summarising differently from generating text you submit.

NotebookTools is independent and not affiliated with Google. Chrome extension: https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj
