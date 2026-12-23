# NotebookLM to Anki

> NotebookLM downloads flashcards as a CSV file. Open that CSV here, name the deck, add tags if you like, and download a text file that tells Anki the deck, note type and separator. In Anki, choose File → Import and pick it. Line breaks and commas inside a card are kept.

- Tool: https://www.notebooktools.com/tools/notebooklm-to-anki
- Price: free, no sign-up
- Privacy: runs in your browser; nothing is uploaded
- Updated: 2026-12-21

## How to use it

1. In NotebookLM, open your flashcards in Studio and use Download to save the CSV.
2. Open the CSV above and check the first few cards.
3. Type a deck name. Use two colons for a subdeck, for example Biology 101::Chapter 3.
4. Click Download Anki file.
5. In Anki on a computer, choose File → Import, select the file and click Import.

## What is in the file

Anki can read a plain CSV, but you have to choose the separator, note type and deck yourself each time. This file carries them in its first lines, so the import screen is already filled in:

```
#separator:tab
#html:true
#notetype:Basic
#deck:Biology 101::Chapter 3
#tags:exam1 biology
```

If your copy of Anki isn't in English, the Basic note type may have another name. Pick it on the import screen.

## Edit the cards before you import

AI-written cards are a first draft. Ten minutes of checking saves weeks of reviewing a bad card.

- **Delete duplicates** and cards about things you already know.
- **Split long answers.** A card that asks for five causes is easier to learn as five cards.
- **Check facts** against the source in NotebookLM, especially doses, dates and formulas.
- **Turn cards round** with "Swap front and back" when you want to recall the term from its definition.

## A prompt that makes better Anki cards

Click the pencil on NotebookLM's Flashcards tile and paste this as the topic:

```
Make cards that each test one fact. Write the front as a direct question and keep the back under 15 words. No yes/no questions, no lists. Cover definitions, causes, steps and commonly confused terms from chapter 3 only.
```

## CSV converter or Chrome extension?

|  | This page | NotebookTools extension |
|---|---|---|
| Starts from | The CSV you downloaded | The deck inside NotebookLM |
| Flashcards to Anki | Yes | Yes |
| Quizzes to Anki, with explanations | No, NotebookLM has no quiz download | Yes |
| Quizlet, Kahoot, Wayground, Moodle | [Quizlet](https://www.notebooktools.com/tools/notebooklm-to-quizlet) | All four |
| Price | Free | Free |

## Import problems

| Problem | Fix |
|---|---|
| Anki says cards were skipped or updated | Notes with the same front already exist. Change "Existing notes" on the import screen, or import into a fresh deck. |
| Everything landed on one side | The CSV has only one column. Download it from NotebookLM again rather than copying it out of a spreadsheet cell. |
| No import option on your phone | Import on a computer, then sync to AnkiDroid or AnkiMobile. |

## FAQ

### Can NotebookLM export to Anki?

Not directly. NotebookLM downloads flashcards as a CSV file. This page converts that CSV into a file Anki imports with the deck and fields set.

### Does this make an .apkg file?

No. It makes a text file, which Anki imports through the same File → Import menu. Your existing cards and review history aren't touched.

### Can I add more cards to the same deck later?

Yes. Use the same deck name. Anki compares the front of each note, so repeated cards aren't added twice by default.

### Can I convert NotebookLM quizzes to Anki?

Not on this page, because NotebookLM has no quiz download. The free NotebookTools extension exports quizzes to Anki, with the answer and explanation on the back.

### Are my cards uploaded?

No. The file is read and converted in your browser.

## Related guides

- [Flashcard and quiz export in NotebookLM](https://www.notebooktools.com/features/flashcards-export)
- [NotebookLM flashcards and quizzes guide](https://www.notebooktools.com/blog/notebooklm-flashcards-quizzes)
- [Study prompts for NotebookLM](https://www.notebooktools.com/blog/notebooklm-prompts-for-studying)
- [NotebookLM for students](https://www.notebooktools.com/students)

## Do it inside NotebookLM

**Skip the CSV.** The free NotebookTools extension sends flashcards and quizzes from NotebookLM to Anki, Quizlet, Kahoot or Moodle. Install NotebookTools: https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj

NotebookTools is independent and not affiliated with Google.
