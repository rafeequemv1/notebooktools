"""NotebookLM → another app: pages built by build-tools-pages.py (added to TOOLS).

Each has a working tool, its own steps, and what does and doesn't survive the
move. Keep them distinct: near-copies of the slide editor page would compete
with it in search.
"""


def table(head, rows):
    th = "".join(f"<th>{h}</th>" for h in head)
    tr = "".join("<tr>" + "".join(f"<{'th' if i == 0 else 'td'}>{c}</{'th' if i == 0 else 'td'}>" for i, c in enumerate(r)) + "</tr>" for r in rows)
    return f'<div class="post-table-wrap"><table class="post-table"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'


EDITOR_APP = '<section class="se-app" id="seApp" aria-label="{label}"><p class="tool-empty">Loading the converter…</p></section>'
EDITOR_SHOT = '<figure><img src="/assets/app/slide-editor.webp" width="1440" height="900" loading="lazy" decoding="async" alt="A slide deck open in the NotebookTools slide editor, with a heading selected as an editable text box"><figcaption>{cap}</figcaption></figure>'


def cards_app(target):
    anki = target == "anki"
    fields = """
        <div class="tool-row">
          <div class="tool-field"><label for="fcDeck">Deck name</label><input type="text" id="fcDeck" placeholder="Biology 101::Chapter 3"></div>
          <div class="tool-field"><label for="fcTags">Tags (optional)</label><input type="text" id="fcTags" placeholder="exam1 biology"></div>
        </div>""" if anki else ""
    buttons = ('<button type="button" class="tool-btn is-primary" id="fcAnki" data-needs-cards disabled>Download Anki file</button>' if anki else
               '<button type="button" class="tool-btn is-primary" id="fcQuizlet" data-needs-cards disabled>Copy for Quizlet</button>'
               '<button type="button" class="tool-btn" id="fcQuizletFile" data-needs-cards disabled>Download as text</button>')
    return f"""
      <div class="tool-pane">
        <div class="tool-pane-head"><h2>Your NotebookLM CSV</h2><button type="button" class="tool-btn" id="fcSample">Try a sample</button></div>
        <textarea id="fcInput" placeholder="Open or drop the CSV you downloaded from NotebookLM, or paste it here…" aria-label="Flashcards CSV"></textarea>
        <div class="tool-actions"><button type="button" class="tool-btn" id="fcOpen">Open a CSV file</button><input type="file" id="fcFile" accept=".csv,.tsv,.txt,text/csv" hidden></div>
        <div class="tool-checks"><label><input type="checkbox" id="fcSwap"> Swap front and back</label></div>
      </div>
      <div class="tool-pane" id="fcApp" data-target="{target}">
        <div class="tool-pane-head"><h2>{'Anki deck' if anki else 'Quizlet set'}</h2><span class="tool-stats" id="fcStats" aria-live="polite"></span></div>{fields}
        <div class="fc-preview" id="fcPreview"></div>
        <div class="tool-actions">{buttons}</div>
      </div>"""


CONVERTERS = [
    {
        "slug": "notebooklm-to-powerpoint",
        "group": "convert", "icon": "slides", "wide": True,
        "name": "NotebookLM to PowerPoint Converter",
        "card": "Turn a NotebookLM slide deck into a PowerPoint file with real text boxes, not pictures of slides.",
        "title": "NotebookLM to PowerPoint Converter: Free, Editable Text",
        "description": "Convert a NotebookLM slide deck to an editable PowerPoint. Open the PDF or PPTX you downloaded and get a .pptx with real text boxes. Free, no upload, no sign-up.",
        "h1": "NotebookLM to PowerPoint",
        "answer": "NotebookLM can download a slide deck as PowerPoint, but every slide in that file is one picture, so you can't click a title and change it. Open the PDF or PowerPoint you downloaded above. The converter reads the words, rebuilds them as text boxes in the same places, and saves a .pptx you can edit in PowerPoint. It is free, has no page credits, and the deck stays on your computer.",
        "script": "slide-editor.js", "extra_scripts": ["pdf-kit.js", "slide-engine.js"],
        "raw_app": EDITOR_APP.format(label="NotebookLM to PowerPoint converter"),
        "steps": [
            "In NotebookLM, open the deck in Studio, click the three dots and choose Download PowerPoint (.pptx) or Download PDF Document (.pdf). Either one works here.",
            "Drop the file on this page and leave \"Editable text (OCR)\" ticked.",
            "Wait while each slide is read, usually a few seconds per slide.",
            "Compare names, numbers and dates with the original, and fix any misread word. Double-click text to edit it.",
            "Click Download PowerPoint and open the .pptx in PowerPoint.",
        ],
        "body": EDITOR_SHOT.format(cap="Each heading and paragraph becomes its own text box. Check the wording here, or finish the edit in PowerPoint.") + """
<h2 id="native">NotebookLM's own PPTX vs this converter</h2>
<p>If you only need to present the deck as it is, NotebookLM's download is enough. Convert it when the words have to change.</p>""" + table(
            ["In PowerPoint", "NotebookLM's PPTX", "Converted here"],
            [["Slide text", "Part of the picture", "Text boxes you can edit"],
             ["Icons and illustrations", "Part of the picture", "Separate pictures on plain backgrounds"],
             ["Lines, bars and cards", "Part of the picture", "Shapes where they can be detected"],
             ["Find and Replace, spell check", "Doesn't see the text", "Works on the text boxes"],
             ["Slide master and theme", "Not included", "Not included: each slide keeps its own background"],
             ["Visual match to NotebookLM", "Exact", "Close, with the nearest common font"]]) + """
<h2 id="survives">What converts well, and what to check</h2>
<ul>
<li><strong>Best results:</strong> headings, bullet points and labels on plain or gently shaded backgrounds.</li>
<li><strong>Check carefully:</strong> small print, accented names, and figures such as 8.5% or $1.2M. OCR can misread a character.</li>
<li><strong>Stays a picture:</strong> text inside number-heavy charts, and backgrounds that are one full photo. Add a text box on top, or rebuild the chart in PowerPoint from the original numbers.</li>
<li><strong>Speaker notes:</strong> notes in the PowerPoint you open are kept. A PDF doesn't carry any.</li>
</ul>
<h2 id="uses">When people convert instead of regenerating</h2>
<p>NotebookLM's <strong>Revise</strong> button changes a slide from a written instruction and makes a whole new deck each time. That suits a new layout or a different angle. For a wrong date, a client's name or a price, editing the text is quicker and leaves the other slides exactly as they were.</p>
<ul>
<li><strong>Consultants</strong> replace a generic title with the client's name before a meeting.</li>
<li><strong>Teachers</strong> shorten the text or translate a deck for one class.</li>
<li><strong>Teams</strong> paste the converted slides into the company template.</li>
</ul>
<h2 id="problems">If something looks wrong in PowerPoint</h2>""" + table(
            ["Problem", "Fix"],
            [["\"This PowerPoint already has real text\"", "The file isn't a picture deck, so you can edit it in PowerPoint already. To use this editor anyway, save it as a PDF first."],
             ["A faint mark shows behind the text", "The old words were painted out over a busy background. Use Original to compare, then cover it with a shape."],
             ["A line wraps differently", "PowerPoint used another font. Widen the box, or change the font for the whole deck."],
             ["The PDF won't open", "If it has a password, type it when asked. If the download stopped early, download it again. For very large files, <a href=\"/tools/split-pdf-for-notebooklm\">split the PDF</a> first."]]),
        "faq": [
            ("Can NotebookLM export to PowerPoint?", "Yes. Open the deck in Studio, click the three dots and choose Download PowerPoint (.pptx). Each slide in that file is a single picture, so the text can't be edited until you convert it."),
            ("Why can't I edit my NotebookLM PowerPoint?", "Because the slides are images. PowerPoint sees one picture per slide and no text. Open the file in this converter to turn the words into text boxes."),
            ("Should I open the PDF or the PowerPoint file?", "Either. Use the PowerPoint file if it has speaker notes you want to keep."),
            ("Is there a page limit?", "Up to 150 slides per file, with no monthly credits. Longer PDFs can be split first."),
            ("Does the deck get uploaded?", "No. Reading, editing and saving all happen in your browser."),
            ("Can I open a PowerPoint I already converted or changed?", "Yes. If each slide is a picture with text boxes, pictures or simple shapes on top, they come in as items you can move and edit. Decks built from tables, charts or grouped objects should be edited in PowerPoint."),
            ("Can I convert several slide images at once?", "Yes. Select the PNG or JPG files together, or drop a ZIP that holds them. They open as one deck, in file-name order."),
        ],
        "links": [("/tools/notebooklm-to-google-slides", "NotebookLM to Google Slides"), ("/tools/edit-notebooklm-slides", "Every feature of the slide editor"), ("/compare/notebooklm-powerpoint-converters", "NotebookLM PowerPoint converters compared"), ("/compare/codia-noteslide-alternative", "Codia NoteSlide alternative"), ("/compare/copyslides-alternative", "CopySlides alternative"), ("/blog/notebooklm-slide-deck-guide", "NotebookLM slide deck guide")],
        "cta": "<strong>Convert without downloading first.</strong> The free NotebookTools extension puts an Edit deck button on every slide deck in NotebookLM.",
    },
    {
        "slug": "notebooklm-to-google-slides",
        "group": "convert", "icon": "slides", "wide": True,
        "name": "NotebookLM to Google Slides",
        "card": "Get a NotebookLM deck into Google Slides with text your whole team can edit.",
        "title": "NotebookLM to Google Slides: Editable Text, Free",
        "description": "Move a NotebookLM slide deck into Google Slides with editable text. Convert the PDF or PPTX here, then import it to Drive. Includes font and sharing tips. Free, no sign-up.",
        "h1": "NotebookLM to Google Slides",
        "answer": "Google's help page for NotebookLM lists PDF and PowerPoint downloads for slide decks, not a Google Slides export. If you put NotebookLM's PowerPoint file in Drive it opens in Google Slides, but each slide is still a picture. To get editable text, convert the deck above, download the .pptx, then use File → Import slides in Google Slides.",
        "script": "slide-editor.js", "extra_scripts": ["pdf-kit.js", "slide-engine.js"],
        "raw_app": EDITOR_APP.format(label="NotebookLM to Google Slides converter"),
        "steps": [
            "Download the deck from NotebookLM's Studio panel as a PDF or PowerPoint.",
            "Drop it on this page, wait for the text to be read, and correct any misread words.",
            "Click Download PowerPoint. Google Slides reads this format.",
            "In Google Slides, open a new or existing presentation and choose File → Import slides → Upload, then pick the .pptx.",
            "Select the slides you want and click Import slides. Untick \"Keep original theme\" only if you want your own theme's look.",
        ],
        "body": """
<h2 id="ways">Three ways into Google Slides</h2>""" + table(
            ["Method", "Best for", "Text editable?"],
            [["Convert here, then <strong>File → Import slides</strong>", "Adding the slides to a deck or template you already have", "Yes"],
             ["Convert here, upload the .pptx to Drive, then <strong>Open with → Google Slides</strong>", "A new, separate presentation", "Yes"],
             ["Upload NotebookLM's own PPTX to Drive", "Presenting or commenting on the deck without changing it", "No, each slide is a picture"]]) + """
<h2 id="native-file">Save it as a real Google Slides file</h2>
<p>A .pptx opened from Drive stays a PowerPoint file, with a small .PPTX label beside its name. Choose <strong>File → Save as Google Slides</strong> to make a native copy. Do this before you share it, so everyone comments on the same file.</p>
<h2 id="fonts">Fonts and layout after import</h2>
<ul>
<li>Google Slides swaps any font it doesn't have, which can push a word to the next line. Pick a widely available font such as Arial or Georgia in the editor before you download.</li>
<li>To change one font everywhere, use <strong>Restyle</strong> in the editor above. It changes every slide at once, which saves fixing boxes one by one in Google Slides.</li>
<li>Check animations after the import. Google Slides supports fewer effects than PowerPoint.</li>
</ul>
""" + EDITOR_SHOT.format(cap="Fix the wording and fonts once here, before the deck goes to the team.") + """
<h2 id="team">Working on it with other people</h2>
<p>The usual reason for choosing Google Slides is that several people need the file. A simple order that avoids rework:</p>
<ol>
<li>One person converts the deck and checks the numbers against the notebook's sources.</li>
<li>Import it into the team's template, so logo and footer come from the theme.</li>
<li>Share with comment access first, then give edit access to whoever makes the changes.</li>
</ol>
<p>Changes in Google Slides don't go back to NotebookLM. If you want the notebook to know about the final version, add the presentation as a source.</p>
<h2 id="problems">Common problems</h2>""" + table(
            ["Problem", "Fix"],
            [["Clicking a title selects the whole slide", "You imported NotebookLM's own PowerPoint file. Convert it here first."],
             ["The import window rejects the file", "Check it is the .pptx you downloaded from here, not the PDF. Google Slides can't import a PDF."],
             ["Text sits outside its box", "The font was replaced. Set Arial for the deck in the editor and download it again."],
             ["The slides took on the wrong colours", "Import again with \"Keep original theme\" ticked."]]),
        "faq": [
            ("Can NotebookLM export directly to Google Slides?", "Google's help page lists PDF and PowerPoint (.pptx) downloads for slide decks and doesn't mention Google Slides. Use the .pptx as the bridge: convert it here for editable text, then import it."),
            ("Can Google Slides open a NotebookLM PDF?", "No, Google Slides doesn't import PDFs. Convert the PDF to .pptx on this page first."),
            ("Will my edits sync back to NotebookLM?", "No. The Google Slides file is separate from the notebook. You can add it to a notebook as a source."),
            ("Do I need to sign in here?", "No. You only need your Google account for the last step in Google Slides."),
            ("Can I import only some slides?", "Yes. The Import slides window lets you pick individual slides."),
        ],
        "links": [("/tools/notebooklm-to-powerpoint", "NotebookLM to PowerPoint"), ("/tools/edit-notebooklm-slides", "NotebookLM slide editor"), ("/compare/notebooklm-vs-gamma", "NotebookLM slides vs Gamma"), ("/blog/notebooklm-slide-prompts", "Prompts for better NotebookLM slides")],
        "cta": "<strong>Edit decks from inside NotebookLM.</strong> The free NotebookTools extension opens any slide deck in this editor and saves your edits.",
    },
    {
        "slug": "notebooklm-to-anki",
        "group": "convert", "icon": "clean",
        "name": "NotebookLM to Anki Converter",
        "card": "Turn the flashcards CSV from NotebookLM into an Anki import file, with deck name and tags.",
        "title": "NotebookLM to Anki: Free Flashcards Converter",
        "description": "Convert NotebookLM flashcards to Anki free. Open the CSV from NotebookLM, set a deck name and tags, and download a file Anki imports with the fields already set.",
        "h1": "NotebookLM to Anki",
        "answer": "NotebookLM downloads flashcards as a CSV file. Open that CSV here, name the deck, add tags if you like, and download a text file that tells Anki the deck, note type and separator. In Anki, choose File → Import and pick it. Line breaks and commas inside a card are kept.",
        "script": "flashcards-converter.js",
        "app": cards_app("anki"),
        "steps": [
            "In NotebookLM, open your flashcards in Studio and use Download to save the CSV.",
            "Open the CSV above and check the first few cards.",
            "Type a deck name. Use two colons for a subdeck, for example Biology 101::Chapter 3.",
            "Click Download Anki file.",
            "In Anki on a computer, choose File → Import, select the file and click Import.",
        ],
        "body": """
<h2 id="file">What is in the file</h2>
<p>Anki can read a plain CSV, but you have to choose the separator, note type and deck yourself each time. This file carries them in its first lines, so the import screen is already filled in:</p>
<pre>#separator:tab
#html:true
#notetype:Basic
#deck:Biology 101::Chapter 3
#tags:exam1 biology</pre>
<p>If your copy of Anki isn't in English, the Basic note type may have another name. Pick it on the import screen.</p>
<h2 id="review">Edit the cards before you import</h2>
<p>AI-written cards are a first draft. Ten minutes of checking saves weeks of reviewing a bad card.</p>
<ul>
<li><strong>Delete duplicates</strong> and cards about things you already know.</li>
<li><strong>Split long answers.</strong> A card that asks for five causes is easier to learn as five cards.</li>
<li><strong>Check facts</strong> against the source in NotebookLM, especially doses, dates and formulas.</li>
<li><strong>Turn cards round</strong> with \"Swap front and back\" when you want to recall the term from its definition.</li>
</ul>
<h2 id="prompt">A prompt that makes better Anki cards</h2>
<p>Click the pencil on NotebookLM's Flashcards tile and paste this as the topic:</p>
<pre>Make cards that each test one fact. Write the front as a direct question and keep the back under 15 words. No yes/no questions, no lists. Cover definitions, causes, steps and commonly confused terms from chapter 3 only.</pre>
<h2 id="options">CSV converter or Chrome extension?</h2>""" + table(
            ["", "This page", "NotebookTools extension"],
            [["Starts from", "The CSV you downloaded", "The deck inside NotebookLM"],
             ["Flashcards to Anki", "Yes", "Yes"],
             ["Quizzes to Anki, with explanations", "No, NotebookLM has no quiz download", "Yes"],
             ["Quizlet, Kahoot, Wayground, Moodle", "<a href=\"/tools/notebooklm-to-quizlet\">Quizlet</a>", "All four"],
             ["Price", "Free", "Free"]]) + """
<h2 id="problems">Import problems</h2>""" + table(
            ["Problem", "Fix"],
            [["Anki says cards were skipped or updated", "Notes with the same front already exist. Change \"Existing notes\" on the import screen, or import into a fresh deck."],
             ["Everything landed on one side", "The CSV has only one column. Download it from NotebookLM again rather than copying it out of a spreadsheet cell."],
             ["No import option on your phone", "Import on a computer, then sync to AnkiDroid or AnkiMobile."]]),
        "faq": [
            ("Can NotebookLM export to Anki?", "Not directly. NotebookLM downloads flashcards as a CSV file. This page converts that CSV into a file Anki imports with the deck and fields set."),
            ("Does this make an .apkg file?", "No. It makes a text file, which Anki imports through the same File → Import menu. Your existing cards and review history aren't touched."),
            ("Can I add more cards to the same deck later?", "Yes. Use the same deck name. Anki compares the front of each note, so repeated cards aren't added twice by default."),
            ("Can I convert NotebookLM quizzes to Anki?", "Not on this page, because NotebookLM has no quiz download. The free NotebookTools extension exports quizzes to Anki, with the answer and explanation on the back."),
            ("Are my cards uploaded?", "No. The file is read and converted in your browser."),
        ],
        "links": [("/features/flashcards-export", "Flashcard and quiz export in NotebookLM"), ("/blog/notebooklm-flashcards-quizzes", "NotebookLM flashcards and quizzes guide"), ("/blog/notebooklm-prompts-for-studying", "Study prompts for NotebookLM"), ("/students", "NotebookLM for students")],
        "cta": "<strong>Skip the CSV.</strong> The free NotebookTools extension sends flashcards and quizzes from NotebookLM to Anki, Quizlet, Kahoot or Moodle.",
    },
    {
        "slug": "notebooklm-to-quizlet",
        "group": "convert", "icon": "clean",
        "name": "NotebookLM to Quizlet Converter",
        "card": "Turn the flashcards CSV from NotebookLM into text that pastes straight into Quizlet's Import box.",
        "title": "NotebookLM to Quizlet: Import Flashcards Free",
        "description": "Move NotebookLM flashcards into Quizlet. Open the CSV, copy the converted cards and paste them into Quizlet's Import box, one card per line. Free, no sign-up.",
        "h1": "NotebookLM to Quizlet",
        "answer": "Quizlet imports cards by pasting text, not by uploading NotebookLM's CSV. Open the CSV here and click Copy for Quizlet: each card becomes one line with a tab between term and definition. In Quizlet, create a set, choose Import, paste, and keep Tab and New line as the separators.",
        "script": "flashcards-converter.js",
        "app": cards_app("quizlet"),
        "steps": [
            "In NotebookLM, open your flashcards in Studio and use Download to save the CSV.",
            "Open the CSV above, or paste its contents.",
            "Click Copy for Quizlet.",
            "In Quizlet, create a new flashcard set and choose Import.",
            "Paste. Set \"Between term and definition\" to Tab and \"Between cards\" to New line, check the preview, then import.",
        ],
        "body": """
<h2 id="why">Why pasting the CSV itself goes wrong</h2>
<p>A CSV separates columns with commas, and answers often contain commas too. Paste it into Quizlet with Comma selected and \"ATP, the cell's energy carrier\" is cut in half. Tabs don't appear in normal answers, so converting to tabs keeps each card whole. Line breaks inside an answer are joined with a space, because Quizlet would read a new line as a new card.</p>
<h2 id="term">Choose which side is the term</h2>
<p>NotebookLM usually writes the question on the front and the answer on the back. In Quizlet, the front becomes the term. For vocabulary, or for Quizlet modes that show the definition first, tick <strong>Swap front and back</strong> before you copy.</p>
<h2 id="short">Make cards that suit Quizlet</h2>
<p>Matching and multiple-choice modes work best with short text. Click the pencil on NotebookLM's Flashcards tile and paste:</p>
<pre>Make vocabulary cards. Front: one term, 1 to 4 words. Back: a plain definition of at most 12 words, without repeating the term. Cover every key term in the sources once.</pre>
<h2 id="class">For teachers</h2>
<ul>
<li><strong>Check the set before you share it.</strong> Read each card against the textbook, since students will memorise what it says.</li>
<li><strong>Make one set per lesson,</strong> not one per unit. Short sets get finished.</li>
<li><strong>Want a live game or a graded quiz?</strong> A NotebookLM quiz fits Kahoot, Wayground or Moodle better than Quizlet. The free <a href="/features/flashcards-export">NotebookTools export</a> writes each of those formats.</li>
</ul>
<h2 id="which">Quizlet or Anki?</h2>""" + table(
            ["", "Quizlet", "Anki"],
            [["Good for", "Class sets, vocabulary, quick revision before a test", "Remembering a lot of material for months"],
             ["Sharing", "Send a link to the class", "Send a deck file"],
             ["From NotebookLM", "Copy and paste from this page", "<a href=\"/tools/notebooklm-to-anki\">Import a file</a>"]]) + """
<h2 id="problems">Common problems</h2>""" + table(
            ["Problem", "Fix"],
            [["All cards end up in one term", "Set \"Between term and definition\" to Tab in the import window."],
             ["Definitions are empty", "The text was pasted through an app that turned tabs into spaces. Copy from this page and paste straight into Quizlet."],
             ["\"No cards found\" on this page", "The CSV needs two columns. Download it from NotebookLM again."]]),
        "faq": [
            ("Can NotebookLM export to Quizlet?", "Not directly. NotebookLM downloads flashcards as a CSV. Convert it here, then paste it into Quizlet's Import box."),
            ("Can Quizlet import a CSV file?", "Quizlet's Import box takes pasted text with separators you choose. This page turns the CSV into the tab-separated text it expects."),
            ("Do I need a Quizlet account?", "Yes, to create the set. You don't need an account on this page."),
            ("Can I move a NotebookLM quiz to Quizlet?", "Quizlet sets hold terms and definitions, so flashcards suit it best. For multiple-choice quizzes, use the free NotebookTools extension to export to Kahoot, Wayground or Moodle."),
            ("Are images included?", "No. The CSV and the converted cards hold text only."),
        ],
        "links": [("/tools/notebooklm-to-anki", "NotebookLM to Anki"), ("/features/flashcards-export", "Export to Kahoot, Wayground and Moodle"), ("/blog/notebooklm-flashcards-quizzes", "NotebookLM flashcards and quizzes guide"), ("/teachers", "NotebookLM for teachers")],
        "cta": "<strong>Copy cards without the CSV.</strong> The free NotebookTools extension copies any NotebookLM deck for Quizlet in one click.",
    },
    {
        "slug": "notebooklm-to-word",
        "group": "convert", "icon": "pdftext",
        "name": "NotebookLM to Word Converter",
        "card": "Paste a NotebookLM answer and download a real Word file with headings, lists and tables, minus the citation numbers.",
        "title": "NotebookLM to Word: Export Answers and Reports to DOCX",
        "description": "Export NotebookLM to Word. Paste a chat answer to get a .docx with headings, lists and tables, or use Export to Docs for notes and reports. Free, no upload.",
        "h1": "NotebookLM to Word",
        "answer": "For a chat answer, copy it from NotebookLM, paste it here and click Download Word file: headings, lists, tables and bold text are kept, and citation numbers can be removed. For a note or a report, NotebookLM has its own route: choose Export to Docs, then in Google Docs use File → Download → Microsoft Word (.docx).",
        "script": "answer-to-word.js", "extra_scripts": ["pdf-kit.js"],
        "app": """
      <div class="tool-pane">
        <div class="tool-pane-head"><h2>Paste a NotebookLM answer</h2><button type="button" class="tool-btn" id="awSample">Try a sample</button></div>
        <textarea id="awInput" placeholder="Copy an answer in NotebookLM, then paste it here…" aria-label="NotebookLM answer"></textarea>
        <div class="tool-field"><label for="awTitle">Document title (optional)</label><input type="text" id="awTitle" placeholder="Interview findings"></div>
        <div class="tool-checks"><label><input type="checkbox" id="awCitations" checked> Remove citation numbers</label></div>
      </div>
      <div class="tool-pane">
        <div class="tool-pane-head"><h2>Your document</h2><span class="tool-stats" id="awStats" aria-live="polite"></span></div>
        <div class="aw-preview" id="awPreview"></div>
        <div class="tool-actions"><button type="button" class="tool-btn is-primary" id="awDownload" disabled>Download Word file</button><button type="button" class="tool-btn" id="awCopy" disabled>Copy with formatting</button></div>
      </div>""",
        "steps": [
            "In NotebookLM, copy the answer you want to keep.",
            "Paste it into the box above. The document on the right updates straight away.",
            "Add a title, and untick \"Remove citation numbers\" if you want them in the file.",
            "Click Download Word file, or Copy with formatting to paste into a document you already have open.",
        ],
        "body": """
<h2 id="route">Pick the right route for what you have</h2>""" + table(
            ["You want to export", "Best route", "Result"],
            [["One chat answer", "Paste it above", ".docx with headings, lists and tables"],
             ["A note", "In the Sources panel, open the note's More menu → <strong>Export to Docs</strong>, then File → Download → Word", "Google Doc and .docx"],
             ["A report, study guide or briefing doc", "Three dots beside the report → <strong>Export to Docs</strong>, then File → Download → Word", "Google Doc and .docx"],
             ["Tables from a report or data table", "Three dots → <strong>Export to Sheets</strong>", "Google Sheet"],
             ["The whole chat, or answers with a source list", "<a href=\"/features/chat-export\">Chat export</a> in the NotebookTools extension: 5 exports a day free, unlimited with Pro", "Word, PDF or Markdown for the last answer; PDF, Markdown and more for the whole chat"],
             ["Slides", "<a href=\"/tools/notebooklm-to-powerpoint\">Convert to PowerPoint</a>", ".pptx, better than Word for slides"]]) + """
<h2 id="citations">Keep a trail to your sources</h2>
<p>Citation numbers in NotebookLM are links into the notebook. In a Word file they become bare numbers that point nowhere, which is why the converter removes them by default. If the document needs references:</p>
<ol>
<li>Keep the numbers in, by unticking the box.</li>
<li>Ask NotebookLM: <em>List the sources you used in that answer, numbered to match the citations, with title and author.</em></li>
<li>Paste that list at the end, then check each entry against the source before you submit or send it.</li>
</ol>
<p>The NotebookTools extension can do this in one step with <strong>Export → Copy with citations</strong>, which adds the numbered source list for you.</p>
<h2 id="prompt">Ask for a document, not a chat reply</h2>
<p>Answers written with a clear structure convert best. Try:</p>
<pre>Write this as a two-page document for a reader who hasn't seen the sources. Use H2 headings, short paragraphs, one comparison table and a final section called \"Next steps\". No introduction about what you are going to do.</pre>
<h2 id="problems">Common problems</h2>""" + table(
            ["Problem", "Fix"],
            [["The formatting is gone", "The answer was copied as plain text. Copy it from the NotebookLM page itself, with the mouse or its copy button."],
             ["A stray number is left in a sentence", "It was copied as ordinary text. Delete it in Word, or run the text through the <a href=\"/tools/notebooklm-answer-cleaner\">answer cleaner</a>."],
             ["Edits in Google Docs don't show in NotebookLM", "Export to Docs is one-way. Add the edited Doc as a source."]]),
        "faq": [
            ("Can NotebookLM export to Word?", "There is no direct Word download listed in Google's help. Notes and reports have Export to Docs, and Google Docs can download a .docx. For chat answers, paste them into this page."),
            ("Are tables kept?", "Yes. Tables become real Word tables you can edit."),
            ("Can I export a whole NotebookLM conversation?", "Yes, with the chat export in the NotebookTools extension: 5 exports a day are free and Pro ($49 once) removes the limit."),
            ("Does the file open in Google Docs?", "Yes. It is a standard .docx, so it also opens in Google Docs, Pages and LibreOffice."),
            ("Is my text uploaded?", "No. The Word file is made in your browser."),
        ],
        "links": [("/blog/export-notebooklm-to-pdf", "Export NotebookLM to PDF"), ("/features/chat-export", "Export chats and answers"), ("/blog/notebooklm-reports", "NotebookLM reports guide"), ("/blog/notebooklm-notes", "NotebookLM notes guide")],
        "cta": "<strong>Export from inside NotebookLM.</strong> The NotebookTools extension saves an answer as Word, PDF or Markdown without copying. 5 a day free, unlimited with Pro.",
    },
]
