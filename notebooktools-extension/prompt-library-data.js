const NotebookToolsPromptLibrary = {
  // Words shown on each style's mini preview card.
  previewCopy: {
    editorial: { kicker: "Cover", title: "Ideas", sub: "Why this matters now" },
    minimal: { kicker: "01. Intro", title: "Overview", sub: "Clean structure" },
    "yellow-black": { kicker: "Feature", title: "Signal", sub: "Editorial point of view" },
    agency: { kicker: "Pitch", title: "Launch", sub: "Creative direction" },
    seminar: { kicker: "Talk", title: "Focus", sub: "One clear message" },
    manga: { kicker: "Scene 1", title: "Story", sub: "Learn through panels" },
    magazine: { kicker: "No.1", title: "Edit", sub: "Trend notes" },
    "retro-dev": { kicker: "Build", title: "Agents", sub: "System layers" },
    "street-pop": { kicker: "Pop", title: "Vibes", sub: "Street energy" },
    watercolor: { kicker: "Art", title: "Mood", sub: "Painted narrative" },
    "neon-tech": { kicker: "Fig.1", title: "Model", sub: "Structural map" },
    mockup: { kicker: "Product", title: "Studio", sub: "Device showcase" },
    sports: { kicker: "Live", title: "Drive", sub: "High intensity" },
    "calm-product": { kicker: "Flow", title: "Artifact", sub: "Calm clarity" },
    "consulting": { kicker: "Finding 1", title: "Answer first", sub: "Evidence on every slide" },
    "navy-gold": { kicker: "Report", title: "Year in review", sub: "Results and outlook" },
    "swiss": { kicker: "1/8", title: "Grid", sub: "Order and contrast" },
    "papercut": { kicker: "Part 1", title: "Layers", sub: "A story in paper" },
    "pixel": { kicker: "Level 1", title: "Start", sub: "Press play to learn" },
    "chalkboard": { kicker: "Lesson", title: "Today", sub: "Worked step by step" },
    "botanical": { kicker: "Plate 1", title: "Field notes", sub: "Drawn from life" },
    "blueprint": { kicker: "Sheet 01", title: "System", sub: "Drawn to explain" },
    "dark-keynote": { kicker: "Introducing", title: "One thing", sub: "Said simply" },
    "gradient": { kicker: "Series A", title: "Momentum", sub: "The story in ten slides" }
  },
  slideDecks: [
    {
      id: "smart-editorial",
      title: "Smart editorial deck",
      badge: "Business media",
      category: "business",
      preview: "editorial",
      description: "Asymmetrical cover, yellow accents, magazine-style headlines.",
      prompt:
        "Build a slide deck from my notebook sources in a sharp digital business magazine style. Slide text must be plain text only with no markdown symbols. Cover slide: asymmetrical Swiss-style layout, a 2-5 word headline as the visual anchor, and a short subtitle that states the reader's problem. Colors: white or cool gray background, near-black text, electric yellow or red accents. Headlines should fill 30-50% of each slide with a 10:1 size jump over body copy. One message per slide. Use cutout-style photos and yellow marker highlights on key numbers. Ground every point in my sources."
    },
    {
      id: "architectural-minimal",
      title: "Architectural portfolio",
      badge: "Minimal",
      category: "business",
      preview: "minimal",
      description: "Grid-based whitespace, section labels, oversized numbers.",
      prompt:
        "Turn my sources into a refined minimal presentation. Tone: professional, grid-based, whitespace-heavy. Palette: light gray or white base, black typography, optional full-black slides for emphasis. Add a small section label on every slide (example: 01. INTRODUCTION). Favor asymmetrical splits, oversized numbers beside narrative text, thin divider lines, and vertical timelines. Sans-serif headings, airy body text. No clutter. Content must come only from my uploaded sources."
    },
    {
      id: "yellow-black",
      title: "Yellow and black feature",
      badge: "Editorial",
      category: "business",
      preview: "yellow-black",
      description: "Bold fashion-editorial contrast with dynamic serif type.",
      prompt:
        "Create slides from my notebook in a bold fashion-editorial style. Background: saturated yellow. Text: black in a large modern serif. Layout like a magazine spread with dynamic type placement. Use striking portrait photography and small handwritten-style accents or sticker-like details. High contrast, confident, visual-first. Plain text on slides, no markdown. Source-grounded content only."
    },
    {
      id: "creative-orange",
      title: "Creative studio orange",
      badge: "Agency",
      category: "business",
      preview: "agency",
      description: "Agency pitch look with blood-orange accents and clean type.",
      prompt:
        "Generate a slide deck from my sources that looks like a top creative agency pitch. White background, black text, blood-orange accent color. Mix dynamic photography with clean English display type. Confident spacing, strong hierarchy, one idea per slide. No markdown on slide faces. Keep claims tied to my notebook materials."
    },
    {
      id: "speaker-minimal",
      title: "Speaker minimal",
      badge: "Seminar",
      category: "business",
      preview: "seminar",
      description: "Conference slides with very little on-screen text.",
      prompt:
        "Build a conference-style deck from my sources with very little on-slide text. White background, black sans-serif type, red accent only for emphasis. One headline and at most two short lines per slide. Use a single high-quality portrait or abstract photo per slide. Let me talk; the slides should support, not replace, the narrative. Plain text only. Ground content in my sources."
    },
    {
      id: "comic-explainer",
      title: "Comic explainer",
      badge: "Manga",
      category: "pop",
      preview: "manga",
      description: "Panel layouts and speech bubbles for memorable teaching.",
      prompt:
        "Turn my notebook content into a manga-inspired slide story. Use panel-style layouts, speech bubbles, and a light narrative arc so ideas are easier to remember. Friendly tone, short dialogue, visual pacing between setup and payoff. Plain text in bubbles. Teach the core concepts from my sources through scenes and characters, not bullet walls."
    },
    {
      id: "dusty-pink",
      title: "Dusty pink editorial",
      badge: "Magazine",
      category: "pop",
      preview: "magazine",
      description: "Mature-cute magazine layout with numbered callouts.",
      prompt:
        "Compile my sources as a mature-cute magazine editorial deck. Matte dusty-pink background, charcoal text, cutout subject photo centered with movement. Numbered callouts (NO.1, NO.2) in the margins, vertical side copy, subtle crop marks in corners. Hand-drawn bubbles for key quotes. Landscape slides, polished and trendy. Plain text only. Content from my notebook."
    },
    {
      id: "neo-retro-dev",
      title: "Neo-retro builder",
      badge: "Dev deck",
      category: "pop",
      preview: "retro-dev",
      description: "Grid paper, pixel icons, modular color blocks for tech topics.",
      prompt:
        "Create a developer-focused slide deck from my sources in neo-retro editorial style. Light cream grid-paper background, thick black borders, modular color blocks (hot pink, bright yellow, cyan). Pixel-style icons for agents, code, browsers, and tools. Short declarative copy, no marketing fluff. Stacked layers for architecture slides, left-to-right evolution for timelines. Feels like annotated engineering notes, not corporate PPT."
    },
    {
      id: "pink-street",
      title: "Pink street collage",
      badge: "Street pop",
      category: "pop",
      preview: "street-pop",
      description: "Playful pink street style with flat illustrations.",
      prompt:
        "Design slides from my notebook in a pink street-pop style. Pink backgrounds, white and black text, thick-outline flat illustrations, soft trimmed photo shapes. Loose, playful, slightly rebellious energy. Flat colors, no gradients. One bold idea per slide. Plain text on slides. Keep facts tied to my sources."
    },
    {
      id: "watercolor",
      title: "Royal blue and red wash",
      badge: "Watercolor",
      category: "artistic",
      preview: "watercolor",
      description: "Painterly textures with minimal, elegant type.",
      prompt:
        "Build an artistic slide deck from my sources using wet watercolor textures in royal blue and red. Painterly backgrounds, elegant type, gallery-like pacing. Let visuals carry emotion while text stays minimal and precise. Vary brush intensity slide to slide. Plain text only. Ground narrative in my notebook."
    },
    {
      id: "constructivist",
      title: "Constructivist collage",
      badge: "Neon tech",
      category: "artistic",
      preview: "neon-tech",
      description: "Beige paper, neon yellow geometry, blueprint annotations.",
      prompt:
        "Turn my sources into a constructivist tech-art deck. Warm beige paper texture background, charcoal text, neon yellow geometric accents, ultra-thin draft lines. Monochrome cutout portraits masked inside circles and squares. Blueprint-style labels (Fig.1, Fig.2), radar charts with bold yellow plot lines. Intellectual, structural, future-facing. Plain slide text. Source-based content."
    },
    {
      id: "studio-mockup",
      title: "Studio device showcase",
      badge: "Mockup",
      category: "premium",
      preview: "mockup",
      description: "Premium device mockups on studio backgrounds.",
      prompt:
        "Create a premium product deck from my notebook sources. High-quality device mockups on white or light-gray studio backgrounds with soft shadows. Screens are the hero (70-80% of slide area). UI inside screens: bold sans-serif on black or vivid gradients, purple and acid-yellow accents. Spacious card layouts, oversized numbers, thin dividers. Clean, advanced, launch-ready. Plain text on slides. Facts from my sources only."
    },
    {
      id: "athletic-energy",
      title: "Athletic energy",
      badge: "Sports",
      category: "premium",
      preview: "sports",
      description: "High-energy sports broadcast with bold italic headlines.",
      prompt:
        "Generate a high-energy slide deck from my sources with a sports broadcast feel. Dark asphalt-black base, white italic headlines, bolt-lime and neon-orange accents. Dynamic action photography with motion blur, diagonal cuts, skewed shapes, scoreboard-style metrics. Passionate, fast, competitive tone. Plain text on slides. Ground stats and claims in my notebook."
    },
    {
      id: "anti-gravity",
      title: "Anti-gravity clarity",
      badge: "Calm product",
      category: "premium",
      preview: "calm-product",
      description: "Airy white canvas with soft gradient accents.",
      prompt:
        "Build a calm, premium product narrative deck from my sources. Pure white canvas, wide margins, left-aligned type. Soft blue-to-violet gradient accents only at slide edges, never behind text. Thin-line icons, rounded capability cards, realistic UI screenshots where helpful. Tone: precise, confident, no hype words. Show messy thinking becoming clean structure. One idea per slide. Plain text. Source-grounded."
    },
    {
      id: "consulting-clean",
      title: "Consulting clean",
      badge: "Strategy",
      category: "business",
      preview: "consulting",
      description: "Full-sentence headlines, one chart idea per slide, source line at the bottom.",
      prompt:
        "Create a strategy consulting style deck from my sources. Slide text must be plain text only with no markdown symbols. White background, dark green headlines, grey body text and one bright green accent. Every headline is a full sentence that states the finding. One message and one exhibit per slide: a simple chart, table or framework. Put a thin rule under the headline and a small source line at the bottom. First slide: the recommendation with three reasons. Last slide: next steps with owners. Use only figures that appear in my sources."
    },
    {
      id: "navy-gold",
      title: "Navy and gold report",
      badge: "Annual report",
      category: "business",
      preview: "navy-gold",
      description: "Deep navy, fine gold lines and serif headlines for formal reports.",
      prompt:
        "Design a formal annual report deck from my sources. Slide text must be plain text only with no markdown symbols. Deep navy and white slides with thin gold lines. Serif headlines, clean sans-serif body text, wide margins. Show key figures large in gold on navy, with one line of explanation below each. Use section divider slides with a single word. No clip art, no gradients, no exclamation marks. Keep the tone measured and take every number from my sources."
    },
    {
      id: "swiss-red",
      title: "Swiss red grid",
      badge: "Typography",
      category: "business",
      preview: "swiss",
      description: "Strict grid, huge type and a single block of red.",
      prompt:
        "Build a deck in the Swiss International style from my sources. Slide text must be plain text only with no markdown symbols. Strict grid, left-aligned sans-serif type, off-white background, black text and one solid red block per slide. Use very large headlines of one to four words and small, neat body text. Align everything to the same columns. Use simple geometric shapes instead of illustrations. Leave at least half of each slide empty. All content must come from my sources."
    },
    {
      id: "paper-cut",
      title: "Layered paper cut-out",
      badge: "Storytelling",
      category: "pop",
      preview: "papercut",
      description: "Warm layered paper shapes with soft shadows, friendly and simple.",
      prompt:
        "Create a slide deck that looks like layered cut paper, based on my sources. Slide text must be plain text only with no markdown symbols. Use warm coral, mustard, teal and cream. Every scene is made of simple paper shapes with soft shadows between the layers. Rounded, friendly headlines of up to six words and one short sentence below. One scene per slide, with the same characters and colours throughout. No photographs and no thin lines. Tell it as a story with a beginning, a problem and an ending, using facts from my sources."
    },
    {
      id: "pixel-arcade",
      title: "Pixel arcade",
      badge: "Game",
      category: "pop",
      preview: "pixel",
      description: "8-bit graphics, levels and score bars for lessons and workshops.",
      prompt:
        "Turn my sources into a retro arcade game deck. Slide text must be plain text only with no markdown symbols. Dark purple background, neon green and pink pixel graphics, blocky pixel headlines with plain readable body text. Call each section a level, show progress with a score bar, and use pixel icons for key ideas. Put one challenge question at the end of each level. Keep body text large and high contrast. The facts, questions and answers must come from my sources."
    },
    {
      id: "chalkboard",
      title: "Chalkboard lesson",
      badge: "Classroom",
      category: "artistic",
      preview: "chalkboard",
      description: "White chalk on a green board, with hand-drawn diagrams.",
      prompt:
        "Create a lesson deck that looks like a chalkboard, based on my sources. Slide text must be plain text only with no markdown symbols. Dark green board background, white chalk lettering, and yellow and pink chalk for emphasis. Draw simple chalk diagrams with arrows and labels. One idea or one worked step per slide. Headlines look handwritten; body text stays clear and large. Underline key words and box each definition. Finish with a recap slide of five points. Use only examples and facts from my sources."
    },
    {
      id: "botanical",
      title: "Botanical sketchbook",
      badge: "Nature",
      category: "artistic",
      preview: "botanical",
      description: "Cream paper, ink drawings and soft green washes.",
      prompt:
        "Design a deck like a botanist's sketchbook from my sources. Slide text must be plain text only with no markdown symbols. Cream paper background, fine ink drawings with soft green and ochre washes, and small handwritten-style labels with thin pointer lines. Classic serif headlines. Number the main picture on each slide as Plate 1, Plate 2 and so on. Plenty of empty space and one subject per slide. If the topic is not about nature, use the same style for its objects and ideas. Keep all facts and labels true to my sources."
    },
    {
      id: "blueprint",
      title: "Engineering blueprint",
      badge: "Technical",
      category: "artistic",
      preview: "blueprint",
      description: "White line drawings on blueprint blue with a fine grid.",
      prompt:
        "Create a technical deck in blueprint style from my sources. Slide text must be plain text only with no markdown symbols. Blueprint blue background with a fine lighter grid, white line drawings and white text. Show systems as plan views, cross sections or flow diagrams with numbered callouts. Small capital-letter labels, a title block with the sheet number in the bottom right corner, and dashed lines for optional parts. One diagram per slide with a short explanation beside it. Label only parts that are named in my sources."
    },
    {
      id: "dark-keynote",
      title: "Dark keynote",
      badge: "Launch",
      category: "premium",
      preview: "dark-keynote",
      description: "Black stage, one glowing idea and very few words.",
      prompt:
        "Build a launch keynote deck from my sources. Slide text must be plain text only with no markdown symbols. Pure black background and large white headlines of no more than five words, with a soft blue to violet glow behind the main object. One idea per slide. Show numbers at full height with a short label below. Alternate statement slides with single-image slides. No bullet lists, no borders, no logos. End on one sentence people will remember. Every claim must be supported by my sources."
    },
    {
      id: "soft-gradient",
      title: "Soft gradient startup",
      badge: "Pitch",
      category: "premium",
      preview: "gradient",
      description: "Peach to lilac gradients with white cards, for modern pitches.",
      prompt:
        "Create a modern startup pitch deck from my sources. Slide text must be plain text only with no markdown symbols. Soft peach to lilac gradient background with white rounded cards on top. Dark ink text, medium-weight sans-serif headlines and one coral accent. Order: problem, who has it, solution, why now, traction, market, business model, team, ask. Headlines state the point in under eight words. Show each metric on its own card. Under 30 words per slide. Use only numbers from my sources and leave out anything that is missing."
    }
  ]
};

if (typeof window !== "undefined") {
  window.NotebookToolsPromptLibrary = NotebookToolsPromptLibrary;
}
