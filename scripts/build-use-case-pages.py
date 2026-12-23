#!/usr/bin/env python3
"""Build the use-case pages (/students, /teachers, /researchers, /creators, /lawyers, /consultants) from the data below.

    python3 scripts/build-use-case-pages.py && python3 scripts/sync-site-chrome.py

Every use case is a real job done with real NotebookTools features, and each
feature chip links to its demo on /features.
"""
from __future__ import annotations

import html
import json
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "website"
BASE = "https://www.notebooktools.com"
CHROME_STORE = "https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj"

F = {  # feature chips → demo pages
    "bulk": ("Bulk import", "/features/bulk-import"),
    "youtube": ("YouTube import", "/features/add-youtube"),
    "web": ("Webpage import", "/features/add-webpage"),
    "x": ("X & social import", "/features/x-twitter"),
    "highlights": ("Highlights", "/features/highlights"),
    "hub": ("Notebooks table", "/features/notebooks-hub"),
    "sources": ("Manage sources", "/features/manage-sources"),
    "drive": ("Drive refresh", "/features/drive-refresh"),
    "studio": ("Studio & podcasts", "/features/studio-podcasts"),
    "flashcards": ("Flashcards export", "/features/flashcards-export"),
    "prompts": ("Prompt library", "/features/prompts"),
    "export": ("Chat export", "/features/chat-export"),
    "blog": ("Slides to blog", "/features/slides-to-blog"),
    "snapshots": ("Snapshots", "/features/snapshots"),
    "chats": ("AI chat import", "/#works-with"),
    "answer": ("Answer to PDF / Word", "/features/chat-export"),
    "slides": ("Slide editor", "/features/slide-editor"),
}

LOGOS = [("chatgpt", "ChatGPT"), ("claude", "Claude"), ("gemini", "Gemini"), ("perplexity", "Perplexity"), ("grok", "Grok"), ("kimi", "Kimi")]

PAGES = {
    "students": {
        "slug": "students",
        "eyebrow": "For students",
        "title": "Gemini Notebook (NotebookLM) for Students: Study Guides, Flashcards & Revision | NotebookTools",
        "description": "Step-by-step ways students use Gemini Notebook (NotebookLM) with NotebookTools: study guides, flashcards, lecture notes from YouTube, practice papers, revision sheets and podcasts, with prompts to copy.",
        "h1": "Turn your notes into <span class=\"grad\">exam-ready revision</span>",
        "lead": "Practical, step-by-step ways students use Gemini Notebook (formerly NotebookLM) with NotebookTools. Study guides, flashcards, practice papers and revision podcasts made from your own lectures and textbooks, with the prompts to copy.",
        "uses_heading": "10 ways to study smarter this week",
        "uses_eyebrow": "Step by step",
        "uses": [
            ("Turn lecture notes into a study guide",
             "Weeks of slides and notes, and the exam is on Friday.",
             ["Make a notebook for the subject and add your lecture slides, notes and textbook chapters.",
              "Paste the prompt below and name the topic.",
              "In the ribbon, click Export, then Last answer only, then PDF, and keep it with your notes."],
             ["bulk", "answer", "prompts"],
             "Study guide · PDF",
             "From my sources, make a study guide for [subject/topic]. Include: the key concepts with one-line definitions, the main ideas in a logical order, two worked examples, common mistakes students make, and 10 practice questions with answers in a separate section at the end."),
            ("Flashcards, quizzes and a mind map",
             "Rereading feels like studying. Testing yourself actually is.",
             ["Open Studio and generate Flashcards and a Quiz from the chapter.",
              "Click Flashcards in the NotebookTools ribbon to send the deck to Anki or Quizlet for spaced repetition.",
              "Make a Mind map to see how the topics connect.",
              "Come back to the quiz a few days later and see what stuck."],
             ["studio", "flashcards"],
             "Flashcards & quiz"),
            ("Turn a lecture playlist into notes",
             "Half your course is on YouTube, and nobody can rewatch 20 hours.",
             ["Open the playlist and import every video in one click.",
              "Paste the prompt to get notes for each lecture.",
              "Export the notes as a PDF to revise from."],
             ["youtube", "bulk", "answer"],
             "Lecture notes · PDF",
             "For each video in my sources, write revision notes: a 5-point summary, the key terms with definitions, and 3 questions I should be able to answer after watching. Title each part with the video's title."),
            ("Practise with past papers",
             "You know the content but not how the exam asks about it.",
             ["Add past papers and the syllabus to the notebook.",
              "Paste the prompt to find the patterns and get new practice questions.",
              "Answer them on paper, then check against the answers section."],
             ["answer", "prompts"],
             "Practice paper · PDF",
             "Using the past papers in my sources, list the topics that come up most often and how they are usually asked. Then write 5 new practice questions per topic in the same style and difficulty, with model answers in a separate section at the end."),
            ("Make a one-page revision sheet",
             "The night before, you need everything on a single page.",
             ["Pick one topic or chapter.",
              "Paste the prompt for a dense, one-page summary.",
              "Export as PDF and print it."],
             ["answer"],
             "Revision sheet · PDF",
             "Summarise [topic] from my sources as a one-page revision sheet: the key definitions or formulas, the 5 facts I must know, 3 common exam traps, and a quick self-test of 5 short questions. Keep it short enough to fit on one page."),
            ("Get unstuck on a hard concept",
             "The textbook explanation just isn't landing.",
             ["Ask about the concept with the prompt below.",
              "Click the citation to read the exact page it comes from.",
              "Ask a follow-up until you could explain it to a friend."],
             ["prompts"],
             "Explanation",
             "Explain [concept] from my sources as if I'm new to it. Start with a simple everyday analogy, then give the proper definition, then one worked example step by step. Tell me which source and page it comes from."),
            ("A revision podcast for your commute",
             "Dead time on the bus could be revision time.",
             ["In Studio, open Audio Overview, choose Customize and paste the focus below.",
              "Download it from Studio files in the ribbon.",
              "Listen on the way to class or the exam."],
             ["studio"],
             "Audio Overview",
             "Explain [chapter or topic] for a student revising for an exam. Focus on [the parts I find hardest]. Use simple examples, and finish by asking three questions I should be able to answer."),
            ("Research an essay with real citations",
             "You need arguments you can back up, not made-up references.",
             ["Add your readings, plus articles and pages from the web.",
              "Paste the prompt for arguments with their sources and an outline.",
              "Write the essay yourself, checking each claim against its citation."],
             ["bulk", "web", "highlights"],
             "Essay outline",
             "From my sources, list the main arguments for and against [thesis], each with the source and page it comes from. Then suggest an outline for a [1,500]-word essay. Do not write the essay."),
            ("Bring your AI study chats in",
             "You worked through a topic in ChatGPT, but it's not in your notes.",
             ["Open the conversation and click Import.",
              "The chat lands in your notebook as a source.",
              "Ask Gemini Notebook to check it against your textbook and flag anything that disagrees."],
             ["chats"]),
            ("One notebook per subject, shared with your group",
             "Notes for six subjects end up in one messy notebook.",
             ["Make one notebook per subject and put them in a folder per semester.",
              "Tag notebooks by exam date so you can filter what's next.",
              "Share a notebook with your study group so everyone works from the same sources."],
             ["hub"]),
        ],
        "workflow_heading": "From lectures to exam day",
        "workflow": [
            ("Add", "Lecture slides, notes, textbook chapters, videos and past papers."),
            ("Ask", "Paste a prompt from this page, or save it and type /."),
            ("Practise", "Flashcards, quizzes and practice papers from your own material."),
            ("Revise", "One-page sheets as PDF and Audio Overviews on the go."),
        ],
        "faq": [
            ("Is NotebookLM good for studying?", "Yes. It answers only from the material you add, such as your lecture slides and textbook, and cites the exact passage, so you can check everything. Its Studio also makes flashcards, quizzes, mind maps and Audio Overviews from the same material."),
            ("Is it free for students?", "Yes. Gemini Notebook (NotebookLM) is free with a Google account, with up to 100 notebooks of 50 sources each. NotebookTools is free for every import option. The notebooks dashboard is free too. Folders, chat export, saved prompts, snapshots and the blog and carousel makers have free limits, and Pro ($49 once, for life) removes them."),
            ("Is using it cheating?", "Using it to understand, practise and revise is studying. Follow your school's rules on AI, and write graded work yourself. The prompts on this page help you learn and plan; the essay prompt deliberately stops at an outline."),
            ("Can I study with friends?", "Yes. Share a notebook with your study group so everyone asks questions of the same sources and uses the same flashcards and quizzes."),
            ("Where can I find more study prompts?", "See our list of the best NotebookLM prompts for studying, and save the ones you like to your prompt library so they're one / away."),
        ],
    },
    "researchers": {
        "slug": "researchers",
        "eyebrow": "For researchers",
        "title": "Gemini Notebook (NotebookLM) for Researchers: 10 Practical Uses | NotebookTools",
        "description": "Practical ways researchers use Gemini Notebook (NotebookLM) with NotebookTools: literature reviews, lecture playlists, quotes, AI chats, source hygiene and exports.",
        "h1": "Do a week of reading <span class=\"grad\">in an afternoon</span>",
        "lead": "Practical ways PhD students, academics and analysts use Gemini Notebook (formerly NotebookLM) with NotebookTools: get every source in fast, keep projects organised, and get answers you can cite.",
        "uses": [
            ("Run a literature review in one sitting",
             "You have 30 papers open in tabs and a deadline.",
             ["Open the Bulk tab and add your open tabs, or paste a list of paper links.", "Import them all into one notebook in a single run.", "Ask cross-paper questions; every answer cites the paper it came from."],
             ["bulk", "prompts"]),
            ("Keep one living notebook per project",
             "Projects sprawl across dozens of notebooks with no structure.",
             ["Put each notebook in a project folder (Thesis, Grant, Lab meeting).", "Tag notebooks by theme, then filter the table to just those.", "Watch the source meter so a notebook never silently hits the 50-source limit."],
             ["hub"]),
            ("Turn lecture and conference playlists into notes",
             "The best explanation of a method is a 90-minute talk on YouTube.",
             ["Open the playlist or channel and import every video in one click.", "Ask for a summary of each talk with the claims it makes.", "Compare what different speakers say about the same method."],
             ["youtube", "bulk"]),
            ("Save quotes with their source while you read",
             "You find the perfect sentence and lose where it came from.",
             ["Highlight text on any page and send it to your notebook from the right-click menu.", "The quote keeps its page title and link as a source.", "Ask Gemini Notebook to group your saved quotes by argument."],
             ["highlights"]),
            ("Bring your AI chats into the evidence",
             "Your best brainstorming happened in ChatGPT or Claude, outside your notebook.",
             ["Open the conversation and click Import.", "The whole chat lands in your notebook as one clean source.", "Check its claims against your papers, with citations."],
             ["chats"]),
            ("Follow the debate, not just the papers",
             "Preprints get discussed on X and Reddit long before journals catch up.",
             ["Import a thread or discussion from X or Reddit as a source.", "Keep it next to the paper it discusses.", "Ask where the community agrees or disagrees with the authors."],
             ["x", "web"]),
            ("Keep sources current and duplicate-free",
             "Shared Google Docs change, and the same PDF sneaks in twice.",
             ["Check Drive sources for updates and refresh the stale ones.", "Scan the notebook for duplicate sources and remove them in bulk.", "Search, sort and export the source list for your bibliography."],
             ["drive", "sources"]),
            ("Reuse prompts that work for your field",
             "You retype the same careful prompt in every notebook.",
             ["Save prompts like \"list every statistic with its source\" to your library.", "Type / in the chat box to insert one.", "Share the same prompts with your lab so everyone asks the same way."],
             ["prompts"]),
            ("Export answers into your notes and drafts",
             "Copying a long, cited answer out of the chat breaks the formatting.",
             ["Use Export in the notebook ribbon.", "Save the last answer as a clean PDF or Word file, or the whole chat as Markdown, HTML or PDF.", "Drop it into Obsidian, Zotero notes or your draft."],
             ["export", "answer"]),
            ("Turn findings into a talk and a write-up",
             "The lab meeting is tomorrow and the slides don't exist yet.",
             ["Generate a slide deck in Studio with a style from the slide prompts.", "Turn the deck into a written report with every slide as a figure.", "Make an Audio Overview to review the material on your commute."],
             ["studio", "blog"]),
        ],
        "workflow": [
            ("Collect", "Import papers, talks, threads and your AI chats in bulk."),
            ("Organise", "One notebook per project, foldered and tagged."),
            ("Ask", "Cross-source questions with citations, using saved prompts."),
            ("Share", "Export cited answers, slides and reports."),
        ],
        "faq": [
            ("Is Gemini Notebook good for literature reviews?", "Yes. It answers only from the sources you add and cites the passage behind each claim. NotebookTools makes it practical at scale: import dozens of papers at once and keep each project in its own organised notebook."),
            ("How many papers can one notebook hold?", "Up to 50 sources per notebook on the standard plan. NotebookTools shows a source meter on every notebook so you can split a project before it fills up."),
            ("Does it work with my PDFs and Google Drive?", "Yes. Add PDFs and Drive files as sources as usual; NotebookTools adds bulk import, Drive refresh checks and duplicate scans on top."),
            ("Is NotebookTools free for students?", "Yes. Every feature works on the free plan. Pro is a one-time lifetime upgrade."),
        ],
    },
    "creators": {
        "slug": "creators",
        "eyebrow": "For content creators",
        "title": "Gemini Notebook (NotebookLM) for Content Creators: 10 Practical Uses | NotebookTools",
        "description": "Practical ways creators use Gemini Notebook (NotebookLM) with NotebookTools: video research, slides to blog posts, how-to guides from screenshots, podcasts, swipe files and newsletters.",
        "h1": "Research once, <span class=\"grad\">publish everywhere</span>",
        "lead": "Practical ways YouTubers, writers, marketers and educators use Gemini Notebook (formerly NotebookLM) with NotebookTools: research faster, turn one source into many formats, and ship tutorials and posts with real visuals.",
        "uses": [
            ("Research a video topic in an hour",
             "You need to know what every other video on the topic already says.",
             ["Import the top videos or a whole playlist in one click.", "Ask what they all cover and what nobody explains well.", "Turn the gaps into your outline."],
             ["youtube", "bulk"]),
            ("Turn a slide deck into a blog post",
             "The talk is done; the article version never gets written.",
             ["Open the notebook with your deck in Studio and click Blog in the ribbon.", "NotebookTools imports the deck, writes the post and embeds every slide as an image.", "Download it as HTML, Word, PDF or Markdown."],
             ["blog"]),
            ("Write how-to guides from screenshots",
             "Tutorials take hours because every step needs a screenshot.",
             ["Do the task once and capture each step with Alt+Shift+S.", "Click Create how-to guide.", "Get a written, step-by-step guide with every screenshot in place."],
             ["snapshots"]),
            ("Repurpose one source into many formats",
             "One great interview should become a podcast, a deck and a carousel.",
             ["Add the source once.", "Generate an Audio Overview, slide deck, infographic and flashcards in Studio.", "Find every audio overview later in the Podcasts hub."],
             ["studio"]),
            ("Build a swipe file of posts that work",
             "Great hooks scroll past and are gone.",
             ["Import standout posts from X, Reddit and LinkedIn as you see them.", "Tag them by format and topic in the notebooks table.", "Ask what the best-performing ones have in common."],
             ["x", "hub"]),
            ("Turn your AI brainstorms into a script",
             "Your ideas are scattered across ChatGPT, Claude and Gemini chats.",
             ["Import each conversation into one notebook.", "Ask for a single outline that merges the best ideas.", "Keep the original chats as sources to check against."],
             ["chats"]),
            ("Write the weekly newsletter from your reading",
             "Friday comes and you can't remember what was worth sharing.",
             ["Save highlights and pages to a newsletter notebook all week.", "Ask for the five strongest ideas, each with its source.", "Export the answer as Markdown for your newsletter tool."],
             ["highlights", "export"]),
            ("Run a content calendar in notebooks",
             "Every series and client needs its own research, kept apart.",
             ["Make one notebook per series or client.", "Use folders for clients and tags for status (idea, drafting, published).", "Filter the table to see what's in progress."],
             ["hub"]),
            ("Keep a consistent visual style",
             "Every deck from AI looks different.",
             ["Pick a slide style from the prompt library (editorial, minimal, bold).", "Insert it with / in the chat or copy it into Studio.", "Get decks that look like one brand."],
             ["prompts", "studio"]),
            ("Fact-check before you publish",
             "One wrong number can sink a post.",
             ["Add your sources to the notebook behind the piece.", "Ask Gemini Notebook to verify each claim and show where it's from.", "Export the cited answer as your fact-check record."],
             ["web", "export"]),
        ],
        "workflow": [
            ("Research", "Import videos, posts, pages and AI chats in bulk."),
            ("Organise", "A notebook per series or client, tagged by status."),
            ("Create", "Studio decks, podcasts, guides and posts."),
            ("Publish", "Export as Markdown, Word, HTML or PDF."),
        ],
        "faq": [
            ("Can Gemini Notebook write a blog post from my slides?", "With NotebookTools, yes: the Blog workflow imports your slide deck, writes the post and embeds every slide as an image, ready to download."),
            ("Can I make a step-by-step tutorial from screenshots?", "Yes. Capture each step with Snapshots (Alt+Shift+S), then click Create how-to guide to get a written guide with the screenshots in place."),
            ("Which AI chats can I import?", "ChatGPT, Claude, Gemini, Perplexity, Grok and Kimi conversations, plus YouTube, X, Reddit, LinkedIn, Google Docs and any webpage."),
            ("Is it free?", "Yes. Every feature works on the free plan. Pro is a one-time lifetime upgrade."),
        ],
    },
    "teachers": {
        "slug": "teachers",
        "eyebrow": "For teachers",
        "title": "Gemini Notebook (NotebookLM) for Teachers: Exam Papers, Worksheets & Lesson Plans | NotebookTools",
        "description": "Step-by-step ways teachers use Gemini Notebook (NotebookLM) with NotebookTools: exam question papers as PDF, answer keys, differentiated worksheets, lesson plans, quizzes, rubrics and revision podcasts, with prompts to copy.",
        "h1": "Exam papers, worksheets and lessons <span class=\"grad\">from your own material</span>",
        "lead": "Practical, case-by-case ways teachers and tutors use Gemini Notebook (formerly NotebookLM) with NotebookTools. Each case gives you the prompt to paste and shows how to save the result as a clean PDF or Word file.",
        "works": False,
        "uses_heading": "12 things to make this week",
        "uses_eyebrow": "Case by case",
        "uses": [
            ("Make an exam question paper as a PDF",
             "An end-of-term paper for your class, built from the chapters you actually taught.",
             ["Make a notebook for the class and add the chapter PDFs, your notes and past papers. Bulk import takes many at once.",
              "Paste the prompt below and fill in the class, chapters, marks and time.",
              "In the ribbon, click Export, then Last answer only, then PDF. You get just the paper, print-ready. Pick Word to add your school's header first."],
             ["bulk", "answer", "prompts"],
             "Question paper · PDF or Word",
             "Using only my sources, write an exam question paper for [class/grade] [subject] covering [chapters or topics].\nTotal marks: [80]. Time: [2 hours].\nStart with a title line, the time and maximum marks, then short general instructions for students.\nSection A: [10] multiple-choice questions, 1 mark each, with four options labelled a) to d).\nSection B: [6] short-answer questions, [3] marks each.\nSection C: [4] long-answer questions, [8] marks each, including one with an internal choice (\"or\").\nShow the marks in brackets after every question and number the questions continuously.\nMix difficulty: about 30% easy, 50% medium, 20% hard. Do not include answers or hints."),
            ("Write the answer key and marking scheme",
             "The paper is done. Now every marker needs the same model answers.",
             ["In the same chat, paste the prompt below.",
              "Check each answer against the page it cites in your material.",
              "Export the last answer as its own PDF or Word file, for markers only."],
             ["answer"],
             "Answer key · PDF or Word",
             "For the exam paper above, write the answer key and marking scheme. For each question give the correct answer, the marks for each step or point, acceptable alternative answers, and one common mistake to watch for. Keep the same question numbers. Cite the source for each answer."),
            ("Make one worksheet at three levels",
             "One class, three levels of reading and skill, one topic.",
             ["Add the lesson's chapter or article to the notebook.",
              "Paste the prompt. You get Support, Core and Stretch versions in one answer.",
              "Export to Word to adjust spacing, then print."],
             ["answer", "prompts"],
             "Worksheets · Word",
             "Using my sources on [topic], create a worksheet for [class/grade] in three versions:\nSupport: simpler language, one worked example, fill-in-the-blanks.\nCore: standard questions.\nStretch: application and reasoning questions.\nEach version needs a title and 8 to 10 numbered questions. Put a short answer key for all three at the end."),
            ("Plan tomorrow's lesson",
             "A 40-minute lesson, planned the evening before.",
             ["Add the chapter, the syllabus outcomes and any resources you like to use.",
              "Paste the prompt with your timing and class.",
              "Export as Word and keep it in your planning folder."],
             ["answer", "prompts"],
             "Lesson plan · Word",
             "Using my sources, write a [40]-minute lesson plan on [topic] for [class/grade]. Include learning objectives, a 5-minute starter, the main teaching sequence with timings, one class activity, questions to check understanding, a plenary, homework, and notes on support and extension for different learners."),
            ("Quizzes and flashcards for revision",
             "Students need to practise, not just reread their notes.",
             ["In Studio, generate Flashcards and a Quiz from the chapter.",
              "Share the notebook with your class, where your school's accounts allow it, so students practise on their own.",
              "For a printed quiz, paste the prompt and export the answer as a PDF.",
              "To run it in class, click Flashcards in the NotebookTools ribbon and send the quiz to Kahoot, Wayground or Moodle, or print it with an answer key."],
             ["studio", "flashcards", "answer"],
             "Quiz · on screen or PDF",
             "Make a 15-question quiz on [topic] from my sources for [class/grade]: 10 multiple-choice questions with four options labelled a) to d), and 5 true/false questions. Put the answers in a separate section at the end titled Answers."),
            ("A revision podcast for each chapter",
             "Students who won't reread the chapter will listen to it on the bus.",
             ["In Studio, open Audio Overview, choose Customize and paste the focus below.",
              "Download the audio from Studio files in the ribbon.",
              "Post it in your class group or learning platform."],
             ["studio"],
             "Audio Overview · audio file",
             "Explain [chapter] for [class/grade] students revising for a test. Focus on [key ideas]. Use simple, everyday examples and finish with three questions students should be able to answer."),
            ("Slides and a handout from the same lesson",
             "The slides exist; students want notes they can keep.",
             ["Generate a slide deck in Studio. A clean style from the slide prompts keeps it readable.",
              "Click Blog in the ribbon to turn the deck into a written handout with every slide as an image.",
              "Download the handout as Word or PDF and share it after class."],
             ["studio", "prompts", "blog"],
             "Slides + handout"),
            ("Notes and questions from YouTube lessons",
             "The clearest explanation of a topic is often a video your students already watch.",
             ["Import a lesson video or a whole playlist in one click.",
              "Paste the prompt for notes and questions per video.",
              "Export the answer as a PDF to hand out alongside the videos."],
             ["youtube", "bulk", "answer"],
             "Video notes · PDF",
             "For each video in my sources, write a 5-point summary, 3 key terms with definitions, and 5 comprehension questions in the order the ideas appear. Title each part with the video's title."),
            ("Reading comprehension from any article",
             "You want a current, real-world text at the right reading level.",
             ["Add a news article or web page as a source from the side panel.",
              "Paste the prompt to adapt it and add questions.",
              "Export the passage and questions as one PDF."],
             ["web", "answer"],
             "Passage + questions · PDF",
             "Rewrite the article in my sources as a reading passage for [class/grade], about [400] words, keeping every fact accurate. Then add 5 vocabulary words with meanings, 6 comprehension questions (literal, inference and opinion), and an answer key at the end."),
            ("A rubric for a project or essay",
             "Students keep asking what a good answer looks like.",
             ["Add the assignment brief and the syllabus outcomes.",
              "Paste the prompt. The rubric comes back as a table.",
              "Export to Word, adjust the marks, and share it with the assignment."],
             ["answer", "prompts"],
             "Rubric · Word",
             "Create a marking rubric for [assignment] for [class/grade] based on the requirements in my sources. Use a table with 4 to 5 criteria as rows and four levels as columns (Excellent, Good, Developing, Beginning), with marks for each. Describe each level in student-friendly language."),
            ("Step-by-step guides for class technology",
             "Every term you explain again how to submit work on the class platform.",
             ["Do the task once and capture each step with Alt+Shift+S.",
              "Click Create how-to guide.",
              "Get a written guide with every screenshot in place, ready for students and parents."],
             ["snapshots"],
             "How-to guide · DOC"),
            ("One notebook per class and unit",
             "Six classes, three terms, and materials everywhere.",
             ["Make a notebook per class and unit, and put them in a folder per class.",
              "Tag notebooks by term or status: planned, taught, assessed.",
              "Save your best prompts (exam paper, rubric) and insert them with / in any notebook."],
             ["hub", "prompts"]),
        ],
        "workflow_heading": "From your material to a printed page",
        "workflow": [
            ("Add", "Chapters, notes, past papers, articles and videos."),
            ("Ask", "Paste a prompt from this page, or save it and type /."),
            ("Check", "Every answer cites your own material. Read before you print."),
            ("Export", "The last answer as a clean PDF or Word file."),
        ],
        "faq": [
            ("Can Gemini Notebook make an exam question paper as a PDF?", "Yes. Add your chapters and notes, ask for the paper with the prompt on this page, then use Export, Last answer only, PDF in the NotebookTools ribbon. You get just the paper, with headings, numbered questions and tables, and none of the chat around it. Choose Word if you want to add your school's header first."),
            ("Will the questions stay within my syllabus?", "Gemini Notebook answers from the sources you add and cites them, so add the chapters you actually taught. Always read the paper before printing: AI can still word a question badly or get a fact wrong."),
            ("Can my students use it too?", "Where your school's Google accounts allow it, share a notebook with your class so students can ask questions, practise with flashcards and quizzes, and listen to Audio Overviews of the material you chose."),
            ("Is it safe with student information?", "Keep student names, marks and personal details out of your notebooks, and follow your school's policy. NotebookTools works in your browser with your own Google account."),
            ("Is it free for teachers?", "Yes. Every feature works on the free plan. Pro is a one-time lifetime upgrade."),
        ],
    },
    "lawyers": {
        "slug": "lawyers",
        "eyebrow": "For lawyers",
        "title": "NotebookLM for Lawyers: Case Files, Contracts & Legal Research",
        "description": "How lawyers use NotebookLM (Gemini Notebook) for case files, contract review, discovery documents, legal research and client briefings, with prompts to copy.",
        "h1": "Know the file <span class=\"grad\">down to the page</span>",
        "lead": "Practical ways lawyers, paralegals and in-house teams use Gemini Notebook (formerly NotebookLM) with NotebookTools: chronologies from the case file, contract reviews against your playbook, research notes and client briefings, each answer cited back to the document and page.",
        "uses_heading": "10 ways to use it on your next matter",
        "uses_eyebrow": "Matter by matter",
        "uses": [
            ("Build a chronology from the case file",
             "Hundreds of pages of pleadings, letters and emails, and you need the story in date order.",
             ["Make one notebook for the matter and upload the pleadings, orders, correspondence and key emails as PDFs.",
              "Paste the prompt below.",
              "Click any citation to check the entry against the page it came from.",
              "In the ribbon, click Export, then Last answer only, then Word, and keep working on it in your own template."],
             ["answer", "prompts"],
             "Chronology · Word",
             "Using only my sources, build a chronology of [matter] as a table with these columns: date, event, people involved, source document and page. Put the entries in date order. Where sources give different dates for the same event, list both and say which source says what. Do not add anything that is not in the sources."),
            ("Review a contract against your playbook",
             "A counterparty draft lands and you need to know where it departs from your standard terms.",
             ["Add the draft contract and your playbook or standard terms to the same notebook.",
              "Paste the prompt below.",
              "Check every flagged clause in the contract itself before you mark it up.",
              "Export the answer to Word as the start of your issues list."],
             ["answer", "prompts"],
             "Issues list · Word",
             "Compare the draft contract in my sources with my playbook / standard terms. As a table, list each clause in the draft that differs from the playbook: clause number, what the draft says, what the playbook says, and why the difference matters. Then list any playbook positions the draft does not address at all. Quote the exact wording and cite the clause."),
            ("Work through a document production",
             "A batch of produced documents, and you need every one that mentions a person, a date or a term.",
             ["Split the production across notebooks by custodian or date range; each notebook takes a limited number of sources (50 on the standard plan).",
              "Scan each notebook for duplicate sources and remove them in bulk.",
              "Paste the prompt in each notebook and compare the results.",
              "Treat the answer as a lead list for human review, not as the review itself."],
             ["sources", "hub", "prompts"],
             "Document list",
             "List every document in my sources that mentions [person / term / event]. For each one give the document title, date, author and recipients where shown, and quote the passage that mentions it. Mark any document that seems to contradict another, and say which one."),
            ("Research a point of law",
             "Judgments, the statute and commentary are open in a dozen tabs.",
             ["Open the Bulk tab and add your open tabs, or paste a list of links to judgments and articles.",
              "Highlight key passages as you read and send them to the notebook from the right-click menu.",
              "Paste the prompt below, then check every authority against the official report before you rely on it."],
             ["bulk", "web", "highlights", "prompts"],
             "Research note",
             "From my sources, summarise how each case treats [legal issue]. For each case give the name, court and year as stated in the source, the facts in one sentence, the holding, and the passage that supports it. Then say where the cases agree, where they conflict, and which points my sources do not answer."),
            ("Compare witness statements and transcripts",
             "Three witnesses, two depositions, and the accounts do not quite line up.",
             ["Add each statement and transcript as its own source.",
              "Paste the prompt below.",
              "Follow each citation to the exact line before you use it in cross-examination notes."],
             ["answer", "prompts"],
             "Inconsistencies · PDF",
             "Compare the witness statements and transcripts in my sources about [event or topic]. As a table, list each point where the accounts differ: the topic, what each witness says, and the source and page or line for each. Then list the points on which all the accounts agree."),
            ("Brief the client in plain English",
             "The client wants to know where things stand without reading the file.",
             ["Ask for a draft briefing with the prompt below.",
              "Edit it yourself: the advice and the judgement calls are yours.",
              "Export the last answer to Word and put it on your letterhead."],
             ["answer", "prompts"],
             "Client briefing · Word",
             "Using my sources, draft a short briefing on [matter] for a client who is not a lawyer. Cover: what has happened so far, the key documents and what they show, the open questions, and the upcoming dates. Use plain English and short paragraphs, and cite the source for each fact. Do not give legal advice or predict the outcome."),
            ("Keep live drafts current",
             "The agreement is being negotiated in a shared Google Doc and the notebook copy is out of date.",
             ["Add the working drafts from Google Drive as sources.",
              "Check which Drive sources have changed and refresh them in bulk.",
              "Ask what changed between the last two rounds and where it shows up in the draft."],
             ["drive", "sources"]),
            ("Prepare for a hearing on the move",
             "The bundle is long and the hearing is in the morning.",
             ["In Studio, open Audio Overview, choose Customize and ask it to focus on the issues for the hearing.",
              "Make a Mind map to see how the documents and issues connect.",
              "Download the audio from Studio files in the ribbon and listen on the way in."],
             ["studio"]),
            ("Turn the matter summary into slides",
             "Partners or the client want a short deck, and Studio's slides come out as flat images.",
             ["Generate a slide deck in Studio from the matter notebook.",
              "Open it in the slide editor to fix wording, names and dates as real text.",
              "Download PowerPoint and finish it in your firm's template."],
             ["studio", "slides"]),
            ("One notebook per matter, filed by client",
             "Matters pile up and the right notebook is hard to find.",
             ["Make one notebook per matter and put them in a folder per client.",
              "Tag notebooks by status (open, on hold, closed) and filter the table.",
              "Save your best prompts (chronology, issues list) and insert them with / in any notebook."],
             ["hub", "prompts"]),
        ],
        "workflow_heading": "From the file to a cited work product",
        "workflow": [
            ("Add", "Pleadings, contracts, correspondence, transcripts and authorities."),
            ("Ask", "Paste a prompt from this page, or save it and type /."),
            ("Check", "Follow every citation to the page. You sign off, not the AI."),
            ("Export", "The last answer as a clean Word or PDF file."),
        ],
        "note": {
            "eyebrow": "Before you upload",
            "heading": "Client confidentiality",
            "paras": [
                "Google says NotebookLM does not use your sources, questions or notebook content to train its AI models in normal use. On a personal Google account, feedback is the exception: if you click thumbs up or down, the related content may be reviewed by people. Google Workspace accounts get stricter terms. Read <a href=\"/blog/notebooklm-privacy\">what NotebookLM does with your data</a> before you decide.",
                "Check your firm's AI policy, your engagement terms and your professional rules before adding client material. Use your firm's Workspace account where you have one, and remove or anonymise details a task does not need.",
                "NotebookTools runs in your browser with your own Google sign-in, so your notebooks stay in your Google account. See our <a href=\"/privacy\">privacy policy</a>. Nothing on this page is legal advice, and AI answers can be wrong: check every citation before you rely on it.",
            ],
        },
        "faq": [
            ("Is NotebookLM good for legal research?", "It is good for working with documents you already have. It answers only from the sources you add, such as judgments, statutes, contracts and the case file, and cites the passage behind each point. It does not search case law databases for you, so add the authorities yourself and check each one against the official report."),
            ("Can NotebookLM review contracts?", "It can compare a draft against your playbook or standard terms and list the differences with the clause wording quoted, which gives you a fast first pass. A lawyer still has to read the contract and decide what matters."),
            ("Is it safe to upload client documents?", "Google says NotebookLM does not train its models on your notebook content in normal use, and Workspace accounts get stricter protections than personal ones. Whether you may upload a client's documents depends on your firm's policy, the engagement terms and your professional rules, so check those first."),
            ("Will it make up cases?", "It answers from your sources and cites them, which makes errors easier to catch, but AI can still misread or misstate a source. Follow every citation to the page, and never cite an authority you have not read."),
            ("How many documents can one notebook hold?", "Up to 50 sources per notebook on the standard plan, with higher limits on paid Google plans. NotebookTools shows a source meter on every notebook, so you can split a large file by custodian, date or issue before it fills up."),
            ("Is NotebookTools free?", "Yes. Every import and the slide editor are free with no limits. Folders, tags, exports and saved prompts are free every day with limits; Pro removes the limits for a single $49 payment."),
        ],
    },
    "consultants": {
        "slug": "consultants",
        "eyebrow": "For consultants",
        "title": "NotebookLM for Consultants: Client Research, Interviews & Decks",
        "description": "How consultants use NotebookLM (Gemini Notebook) for client research, interview synthesis, market reports, proposals and slide decks, with prompts to copy.",
        "h1": "From client research <span class=\"grad\">to the final deck</span>",
        "lead": "Practical ways strategy, management and independent consultants use Gemini Notebook (formerly NotebookLM) with NotebookTools: get up to speed on a client fast, synthesise interviews, check market figures, and turn findings into a deck you can edit.",
        "uses_heading": "10 ways to use it on your next engagement",
        "uses_eyebrow": "Engagement by engagement",
        "uses": [
            ("Get up to speed on a new client",
             "Kick-off is on Monday and you have not read the annual report yet.",
             ["Make a notebook for the engagement and upload the annual report, investor presentation and any briefing pack.",
              "Open the Bulk tab and add the client's web pages and recent news from your open tabs.",
              "Paste the prompt below and export the answer as a PDF to read before the meeting."],
             ["bulk", "web", "answer", "prompts"],
             "Client one-pager · PDF",
             "From my sources, write a one-page brief on [client]: what the business does and how it makes money, its main segments and markets, the strategic priorities management states, the main risks and challenges, and 5 key figures with the year and source for each. End with 5 questions I should ask at kick-off."),
            ("Synthesise stakeholder interviews",
             "Twelve interviews, a page of notes each, and the steering committee wants the themes.",
             ["Add each set of interview notes or transcripts as its own source, labelled by role rather than name.",
              "Paste the prompt below.",
              "Click the citations to check each quote, then export the answer to Word."],
             ["answer", "prompts"],
             "Interview themes · Word",
             "From the interview notes in my sources, identify the main themes. For each theme give: a one-line summary, how many interviews raise it, one or two short quotes with the source, and any interviews that disagree. Then list points raised by only one interviewee that may still matter. Do not name individuals; refer to them by role."),
            ("Check market figures across reports",
             "Three industry reports, three different market sizes.",
             ["Add the reports and the relevant web pages to one notebook.",
              "Paste the prompt below.",
              "Use the table to decide which figure to put in the deck, and footnote its source."],
             ["bulk", "answer", "prompts"],
             "Market figures · table",
             "From my sources, list every figure for [market size / growth rate / share] as a table: the figure, the year it refers to, the definition or scope used, and the source and page. Then explain why the figures differ, and say which definitions are comparable."),
            ("Tear down the competition",
             "You need to know how five competitors talk about their strategy.",
             ["Import earnings call or conference videos from YouTube (public videos with captions) and the competitors' own pages.",
              "Paste the prompt for a side-by-side comparison.",
              "Export the table and keep the notebook for follow-up questions."],
             ["youtube", "web", "answer"],
             "Competitor table",
             "Compare the companies in my sources as a table with one row per company and these columns: stated strategy, target customers, products or services, recent moves, and stated priorities for the next year. Cite the source for each cell, and leave a cell empty if my sources do not say."),
            ("Answer an RFP with a compliance matrix",
             "The RFP runs to 40 pages and the proposal is due Friday.",
             ["Add the RFP, your past proposals and your case studies to a proposal notebook.",
              "Paste the prompt below for a requirements matrix.",
              "Write the proposal yourself, using the matrix as a checklist."],
             ["answer", "prompts"],
             "Requirements matrix · Word",
             "From the RFP in my sources, list every requirement and deliverable as a table: requirement, section and page, whether it is mandatory, and which of our past proposals or case studies (if any) shows relevant experience. Then list the evaluation criteria and any deadlines or format rules."),
            ("Build the deck, then edit it properly",
             "Studio makes a good first deck, but every slide is a flat image.",
             ["Generate a slide deck in Studio, with a style from the slide prompts.",
              "Open it in the slide editor: fix the text, add the client's logo and your own figures.",
              "Download PowerPoint and move it into your firm's template.",
              "Click Blog in the ribbon to turn the deck into a written leave-behind report."],
             ["studio", "slides", "prompts", "blog"],
             "Slide deck · PowerPoint"),
            ("Write the weekly status update",
             "Every Friday you rebuild the same update from the shared tracker.",
             ["Add the workstream tracker and meeting notes from Google Drive as sources.",
              "Refresh the Drive sources that have changed since last week.",
              "Paste the prompt and export the update to Word."],
             ["drive", "answer", "prompts"],
             "Status update · Word",
             "Using my sources, write this week's status update for [engagement]: progress by workstream, decisions needed from the client, risks and issues with an owner for each, and next week's priorities. Keep it under one page and cite the source for each point."),
            ("Check your AI desk research",
             "You did early research in ChatGPT or Perplexity and are not sure what holds up.",
             ["Open the conversation and click Import.",
              "The chat lands in your notebook next to the reports.",
              "Ask which claims in the chat your reports support, contradict or do not mention."],
             ["chats"]),
            ("Collect evidence as you read",
             "Useful quotes and posts turn up between meetings and get lost.",
             ["Highlight a passage on any page and send it to the engagement notebook from the right-click menu.",
              "Import LinkedIn posts or X threads from industry voices as sources.",
              "Ask for the strongest evidence for and against your hypothesis, with sources."],
             ["highlights", "x"]),
            ("One notebook per engagement and workstream",
             "Clients, workstreams and proposals all blur together.",
             ["Make a notebook per workstream and put them in a folder per client.",
              "Tag notebooks by phase: proposal, diagnostic, delivery, closed.",
              "Save your best prompts (interview themes, client one-pager) and insert them with / in any notebook."],
             ["hub", "prompts"]),
        ],
        "workflow_heading": "From kick-off to the final deck",
        "workflow": [
            ("Collect", "Client documents, reports, interviews, videos and web pages."),
            ("Synthesise", "Themes, figures and comparisons, each one cited."),
            ("Build", "Studio decks you can edit, then download as PowerPoint."),
            ("Report", "Briefs, updates and leave-behinds as Word or PDF."),
        ],
        "note": {
            "eyebrow": "Before you upload",
            "heading": "Client data and confidentiality",
            "paras": [
                "Google says NotebookLM does not use your sources, questions or notebook content to train its AI models in normal use. On a personal Google account, feedback is the exception, and Google Workspace accounts get stricter terms. Read <a href=\"/blog/notebooklm-privacy\">what NotebookLM does with your data</a>.",
                "Check your firm's AI policy and the client's contract or NDA before adding client material, use your firm's Workspace account where you have one, and anonymise interview notes. NotebookTools runs in your browser with your own Google sign-in; the <a href=\"/tools/edit-notebooklm-slides\">slide editor</a> reads decks on your computer and never uploads them.",
            ],
        },
        "faq": [
            ("Is NotebookLM useful for consultants?", "Yes, for the reading-heavy parts of the work: getting up to speed on a client, synthesising interviews, comparing reports and drafting briefs. It answers only from the sources you add and cites them, so you can check every point before it reaches a client."),
            ("Can NotebookLM make a PowerPoint deck?", "Studio makes slide decks, but each slide is a flat image. The NotebookTools slide editor turns them into real text boxes and pictures you can edit, then downloads a PowerPoint file. It is free and runs in your browser."),
            ("Can it analyse interview notes?", "Yes. Add each set of notes as a source and ask for themes with quotes and counts. Every quote links back to its source, so you can check it. Anonymise notes before you upload them."),
            ("Is it safe to use with client data?", "Google says NotebookLM does not train its models on your notebook content in normal use, and Workspace accounts get stricter protections. Whether you may upload a client's data depends on your contract, NDA and firm policy, so check those first."),
            ("How many reports can one notebook hold?", "Up to 50 sources per notebook on the standard plan, with higher limits on paid Google plans. Use one notebook per workstream, and the NotebookTools source meter shows when a notebook is filling up."),
            ("Is NotebookTools free?", "Yes. Every import and the slide editor are free with no limits. Folders, tags, exports and saved prompts are free every day with limits; Pro removes the limits for a single $49 payment."),
        ],
    },
}

PAGE_LINKS = {
    "students": ("For students", "Turn your notes into exam-ready revision."),
    "teachers": ("For teachers", "Exam papers and worksheets from your own material."),
    "researchers": ("For researchers", "Do a week of reading in an afternoon."),
    "creators": ("For content creators", "Research once, publish everywhere."),
    "lawyers": ("For lawyers", "Case files, contracts and research, with citations."),
    "consultants": ("For consultants", "From client research to the final deck."),
}
OTHER = {slug: [(o, *PAGE_LINKS[o]) for o in PAGE_LINKS if o != slug] for slug in PAGE_LINKS}

CHROME_ICON = (
    '<svg class="chrome-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">'
    '<circle cx="12" cy="12" r="11" fill="#fff"/>'
    '<path d="M12 1a11 11 0 0 1 9.53 5.5H12a5.5 5.5 0 0 0-4.76 2.75L3.47 4.5A11 11 0 0 1 12 1Z" fill="#EA4335"/>'
    '<path d="M21.53 6.5A11 11 0 0 1 12 23l4.76-8.25A5.5 5.5 0 0 0 16.76 9.25 5.5 5.5 0 0 0 12 6.5h9.53Z" fill="#FBBC04"/>'
    '<path d="M12 23A11 11 0 0 1 3.47 4.5l4.77 8.25A5.5 5.5 0 0 0 16.76 14.75L12 23Z" fill="#34A853"/>'
    '<circle cx="12" cy="12" r="4.4" fill="#4285F4" stroke="#fff" stroke-width="1.6"/></svg>'
)


def e(s: str) -> str:
    return html.escape(s, quote=True)


def logos_html() -> str:
    return "".join(
        f'<li><img src="/assets/logos/{k}.svg" alt="" width="20" height="20" loading="lazy">{n}</li>' for k, n in LOGOS
    )


def page(p: dict) -> str:
    url = f"{BASE}/{p['slug']}"
    cards = []
    has_prompts = False
    for i, use in enumerate(p["uses"], 1):
        title, job, steps, feats = use[:4]
        makes = use[4] if len(use) > 4 else ""
        prompt = use[5] if len(use) > 5 else ""
        chips = "".join(f'<a class="uc-chip" href="{F[f][1]}">{e(F[f][0])}</a>' for f in feats)
        lis = "".join(f"<li>{e(s)}</li>" for s in steps)
        makes_html = f'<span class="uc-makes">{e(makes)}</span>' if makes else ""
        prompt_html = ""
        if prompt:
            has_prompts = True
            prompt_html = f"""
            <div class="uc-prompt">
              <div class="uc-prompt-head"><span>Prompt to paste</span><button type="button" class="uc-copy" data-copy>Copy</button></div>
              <pre>{e(prompt)}</pre>
            </div>"""
        cards.append(f"""
          <article class="uc-card{' has-prompt' if prompt else ''}">
            <div class="uc-card-top"><span class="uc-num">{i:02d}</span>{makes_html}</div>
            <h3>{e(title)}</h3>
            <p class="uc-job"><b>The job:</b> {e(job)}</p>
            <ol class="uc-steps">{lis}</ol>{prompt_html}
            <div class="uc-chips">{chips}</div>
          </article>""")
    flow = "".join(
        f'<li><span class="uc-flow-n">{i}</span><b>{e(t)}</b><span>{e(d)}</span></li>' for i, (t, d) in enumerate(p["workflow"], 1)
    )
    note = ""
    if p.get("note"):
        n = p["note"]
        paras = "".join(f"<p>{x}</p>" for x in n["paras"])
        note = f"""
      <section class="uc-section uc-faq">
        <div class="section-head center">
          <p class="eyebrow">{e(n['eyebrow'])}</p>
          <h2>{e(n['heading'])}</h2>
        </div>
        <div class="uc-faq-item">{paras}</div>
      </section>
"""
    faq = "".join(f"<details class=\"uc-faq-item\"><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in p["faq"])
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "WebPage", "@id": url, "url": url, "name": p["title"], "description": p["description"],
             "isPartOf": {"@type": "WebSite", "name": "NotebookTools", "url": BASE}},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
                {"@type": "ListItem", "position": 2, "name": p["eyebrow"], "item": url}]},
            {"@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]},
        ],
    }
    others = "".join(f'<a class="uc-other" href="/{slug}"><span>{e(label)}</span>{e(line)} →</a>' for slug, label, line in OTHER[p["slug"]])
    works = f'\n        <div class="uc-works"><span>Works with your AI chats</span><ul>{logos_html()}</ul></div>' if p.get("works", True) else ""
    copy_js = """
    <script>
      document.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-copy]");
        if (!button) return;
        const text = button.closest(".uc-prompt").querySelector("pre").textContent;
        try { await navigator.clipboard.writeText(text); button.textContent = "Copied"; }
        catch (_) { button.textContent = "Select and copy"; }
        setTimeout(() => { button.textContent = "Copy"; }, 1600);
      });
    </script>""" if has_prompts else ""
    return f"""<!doctype html>
<html lang="en">
  <head>
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-K2BJP0Q9LL"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){{dataLayer.push(arguments);}}
      gtag('js', new Date());

      gtag('config', 'G-K2BJP0Q9LL');
    </script>
    <script defer data-site="bqtzsbfj" data-domain="notebooktools.com" src="https://piqo.app/piqo.js"></script>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{e(p['title'])}</title>
    <meta name="description" content="{e(p['description'])}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="{url}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="NotebookTools">
    <meta property="og:title" content="{e(p['title'])}">
    <meta property="og:description" content="{e(p['description'])}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{BASE}/assets/og-image.png">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/assets/favicon.png" type="image/png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
    <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
  </head>
  <body>
    <header class="site-header"></header>

    <main class="uc-page">
      <section class="uc-hero">
        <p class="eyebrow">{e(p['eyebrow'])}</p>
        <h1>{p['h1']}</h1>
        <p class="uc-lead">{e(p['lead'])}</p>
        <div class="uc-actions">
          <a class="button button-primary button-lg" href="{CHROME_STORE}" target="_blank" rel="noopener noreferrer">{CHROME_ICON}Add to Chrome — free</a>
          <a class="button button-ghost button-lg" href="/features">See the features</a>
        </div>{works}
      </section>

      <section class="uc-section">
        <div class="section-head center">
          <p class="eyebrow">{e(p.get('uses_eyebrow', 'Practical uses'))}</p>
          <h2>{e(p.get('uses_heading', f"{len(p['uses'])} ways to use it this week"))}</h2>
        </div>
        <div class="uc-grid">{''.join(cards)}
        </div>
      </section>

      <section class="uc-section">
        <div class="section-head center">
          <p class="eyebrow">The workflow</p>
          <h2>{e(p.get('workflow_heading', 'From scattered sources to finished work'))}</h2>
        </div>
        <ol class="uc-flow">{flow}</ol>
      </section>
{note}
      <section class="uc-section uc-faq">
        <div class="section-head center"><h2>Questions</h2></div>
        {faq}
      </section>

      <section class="uc-section">
        <div class="uc-cta">
          <div>
            <h2>Try it on your next project</h2>
            <p>Free Chrome extension for Gemini Notebook. Free imports, Pro $49 lifetime.</p>
          </div>
          <a class="button button-primary button-lg" href="{CHROME_STORE}" target="_blank" rel="noopener noreferrer">{CHROME_ICON}Add to Chrome — free</a>
        </div>
        <div class="uc-others">{others}</div>
      </section>
    </main>{copy_js}
  </body>
</html>
"""


def main() -> None:
    for p in PAGES.values():
        out = SITE / f"{p['slug']}.html"
        out.write_text(page(p), encoding="utf-8")
        print("wrote", out.relative_to(SITE.parent))


if __name__ == "__main__":
    main()
