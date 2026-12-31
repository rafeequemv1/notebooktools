/* The signed-in home at /account: setup steps, plan, tools and help.
   account.html calls NTDashboard(box, session, profile, options). */
(function () {
  "use strict";
  var STORE = "https://chromewebstore.google.com/detail/notebooktools-%E2%80%94-import-to/fhjgbniefbimnklnnomlhkkiekcjddmj";
  var CHECKOUT = "https://checkout.dodopayments.com/buy/pdt_0NqwhiU4r4xHT1O5izA99?quantity=1&metadata_app=notebooktools&singlePage=true&redirect_url=" + encodeURIComponent("https://www.notebooktools.com/pricing?checkout=success");
  var SUPPORT = "rafeequemavoor@gmail.com";
  var LAUNCH_ENDS = Date.parse("2027-02-01T12:00:00Z"); // same as the welcome email

  function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function svg(d) { return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }

  var TOOLS = [
    ["/tools/edit-notebooklm-slides", "Edit a slide deck", "Change the text, then download a PowerPoint", '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8 20h8M12 16.5V20M7 9h6M7 12h4"/>'],
    ["/tools/edit-notebooklm-infographic", "Edit an infographic", "Fix text and move things around", '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 10.5h5"/><rect x="8" y="13.5" width="3" height="4" rx=".5"/><rect x="13" y="13.5" width="3" height="4" rx=".5"/>'],
    ["/tools/split-pdf-for-notebooklm", "Split a big PDF", "Make it fit NotebookLM’s limits", '<path d="M14 3H7a2 2 0 0 0-2 2v5M14 3l5 5v2M14 3v5h5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5M3 12h3M10.5 12h3M18 12h3"/>'],
    ["/tools/image-to-text-ocr", "Turn images into text", "Read scans, photos and screenshots", '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9h8M12 9v7"/>'],
    ["/tools/notebooklm-prompts", "Find a prompt", "Ready to copy into NotebookLM", '<path d="M20 11.5a7.5 7.5 0 0 1-11 6.600L4 20l1.900-5A7.5 7.5 0 1 1 20 11.5Z"/><path d="M9 10h7M9 13h4"/>'],
    ["/tools/notebooklm-to-anki", "Make Anki cards", "From your NotebookLM flashcards", '<rect x="7" y="7" width="13" height="13" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10M11 13.5h5"/>']
  ];
  var ADDON = [
    ["/features/add-youtube", "import", "Send anything to NotebookLM", "YouTube videos, webpages, posts and AI chats", "The Send to NotebookLM button under a YouTube video"],
    ["/features/notebooks-hub", "organize", "Organize your notebooks", "Folders, tags and search on one dashboard", "Notebooks as cards, sorted into folders and tags"],
    ["/features/chat-export", "export", "Save your chats", "PDF, Word or Markdown, with citations", "The export menu above a chat"]
  ];
  var PRO_START = [
    ["/features/slide-editor", "Save your brand kit", "Your logo, colors and fonts on every deck"],
    ["/features/notebooks-hub", "Move and tag notebooks in bulk", "Select many, change them at once"],
    ["/features/notebook-tools", "Export or merge whole notebooks", "Keep a copy, or combine two into one"],
    ["/features/prompt-queue", "Queue 25 prompts", "Let NotebookLM work through the list"]
  ];

  // Where this visitor can install: Chrome and its relatives on a computer
  function device() {
    var ua = navigator.userAgent, brands = navigator.userAgentData && navigator.userAgentData.brands || [];
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "phone";
    if (/Firefox\//.test(ua)) return "Firefox";
    if (brands.some(function (b) { return b.brand === "Chromium"; }) || /Chrome\//.test(ua)) return "chrome";
    return /Safari\//.test(ua) ? "Safari" : "this browser";
  }

  function copy(text, button) {
    function ok() { var old = button.dataset.label || button.textContent; button.dataset.label = old; button.textContent = "Copied"; setTimeout(function () { button.textContent = old; }, 2000); }
    function old() { // no clipboard access
      var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
      try { if (document.execCommand("copy")) ok(); } catch (e) { /* the text is on the page to copy by hand */ }
      t.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
  }

  window.NTDashboard = function (box, s, p, o) {
    var auth = window.NTAuth, pro = !!(p && p.plan === "pro"), on = device();
    var key = "ntSetup:" + s.user.id, done = {}, open = false;
    try { done = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { /* start fresh */ }
    function mark(id, value) { done[id] = value; try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) { /* private window */ } }
    var first = String(s.user.name || "").trim().split(/\s+/)[0];

    function steps() {
      var email = '<strong>' + esc(s.user.email) + '</strong>';
      var add = on === "chrome"
        ? ["Add NotebookTools to Chrome", "It’s free and takes a few seconds.", '<a class="button button-primary" data-step="add" href="' + STORE + '" target="_blank" rel="noopener noreferrer">Add to Chrome</a>']
        : on === "phone"
          ? ["Open this page on your computer", "NotebookTools is an add-on for Chrome on a computer. It can’t be installed on a phone.", '<button type="button" class="button button-primary" data-copy="https://www.notebooktools.com/account">Copy link</button>']
          : ["Open this page in Chrome", "NotebookTools works in Chrome, and you’re using " + on + ". Edge and Brave work too.", '<button type="button" class="button button-primary" data-copy="https://www.notebooktools.com/account">Copy link for Chrome</button>'];
      var list = [
        ["add"].concat(add),
        ["signin", "Open NotebookLM and sign in", "Click the NotebookTools icon in Chrome’s toolbar, then sign in with " + email + "." + (pro ? " Pro switches on by itself." : ""), '<a class="button button-ghost" data-step="signin" href="https://notebooklm.google.com/" target="_blank" rel="noopener noreferrer">Open NotebookLM</a>'],
        ["import", "Add your first source", "Open a YouTube video and press Send to NotebookLM.", '<a class="button button-ghost" data-step="import" href="/features/add-youtube">See how</a>']
      ];
      if (on === "phone") list[1][3] = ""; // the add-on isn't there on a phone
      return list;
    }
    function setup() {
      var list = steps(), n = list.filter(function (x) { return done[x[0]]; }).length;
      if (n === list.length && !open) return '<section class="db-card db-ready"><div><h2>You’re set up</h2><p>Open a notebook and NotebookTools is there with you.</p></div><div class="db-row"><a class="button button-primary" href="https://notebooklm.google.com/" target="_blank" rel="noopener noreferrer">Open NotebookLM</a><button type="button" class="acct-link" data-do="steps">Show the steps</button></div></section>';
      var now = list.filter(function (x) { return !done[x[0]]; })[0];
      return '<section class="db-card" aria-labelledby="dbSetup"><div class="db-head"><h2 id="dbSetup">Set up in 3 steps</h2><span>' + n + ' of 3 done</span></div><ol class="db-steps">' + list.map(function (x, i) {
        var is = !!done[x[0]];
        return '<li class="' + (is ? "is-done" : x === now ? "is-now" : "") + '"><button type="button" class="db-tick" data-tick="' + x[0] + '" aria-pressed="' + is + '" aria-label="Step ' + (i + 1) + ', ' + x[1] + ': ' + (is ? "done. Mark as not done" : "mark as done") + '">' + (is ? svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>') : i + 1) + '</button><div><h3>' + x[1] + '</h3><p>' + x[2] + '</p></div>' + x[3] + '</li>';
      }).join("") + '</ol></section>';
    }
    function plan() {
      if (pro) {
        var since = p.proSince ? new Date(p.proSince).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
        return '<section class="db-card db-plan is-pro"><h2>You’re on Pro, for life</h2><p>Every feature is unlocked' + (since ? ', since ' + since : '') + '. Good places to start:</p><ul class="db-pro">' +
          PRO_START.map(function (x) { return '<li><a href="' + x[0] + '">' + x[1] + '</a><small>' + x[2] + '</small></li>'; }).join("") + '</ul></section>';
      }
      var launch = Date.now() < LAUNCH_ENDS;
      return '<section class="db-card db-plan"><h2>Go Pro, without limits</h2>' +
        (launch ? '<p class="db-price"><s>$119</s> <strong>$49</strong> <span>once</span></p><p>Launch price until January 31. No subscription.</p>' : '<p>Pay once and keep it for life. No subscription.</p>') +
        '<table class="db-limits"><thead><tr><th scope="col">What you get</th><th scope="col">Free</th><th scope="col">Pro</th></tr></thead><tbody>' +
        [["Folders", "3", "Unlimited"], ["Tags", "5", "Unlimited"], ["Chat exports", "5 a day", "Unlimited"], ["Saved prompts", "10", "Unlimited"], ["Brand kit for slides", "No", "Yes"], ["Bulk actions", "No", "Yes"]].map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join("") + '</tbody></table>' +
        '<a class="button db-buy" data-do="buy" href="' + esc(auth.tieCheckout(CHECKOUT, s)) + '">' + (launch ? "Get Pro for $49" : "Get Pro") + '</a>' +
        '<p class="db-fine">Full refund within 14 days.' + (on === "Firefox" || on === "Safari" ? " The add-on needs Chrome, Edge or Brave on a computer." : "") + '</p></section>';
    }
    function draw() {
      box.innerHTML = (o.fresh ? '<p class="account-msg is-ok">Email confirmed. Your account is ready.</p>' : '') +
        '<div class="db-top"><div class="db-who">' + (/^https:\/\//.test(s.user.avatar || "") ? '<img src="' + esc(s.user.avatar) + '" width="52" height="52" alt="" referrerpolicy="no-referrer">' : '<span class="acct-avatar">' + esc((s.user.name || s.user.email || "?").charAt(0).toUpperCase()) + '</span>') +
        '<div><h1>' + (first ? "Hi, " + esc(first) : "Welcome") + '</h1><p>' + esc(s.user.email) + ' <span class="db-badge' + (pro ? ' is-pro' : '') + '">' + (pro ? "Pro" : "Free") + '</span></p></div></div>' +
        '<div class="db-row">' + (p && p.isAdmin ? '<a class="button button-ghost" href="/admin">Admin</a>' : '') + '<button type="button" class="button button-ghost" data-do="out">Sign out</button></div></div>' +
        '<div class="db-main"><div class="db-left">' + setup() +
        '<section aria-labelledby="dbTools"><div class="db-head"><h2 id="dbTools">Use now, nothing to install</h2><a href="/tools">All free tools</a></div><ul class="db-tools">' +
        TOOLS.map(function (t) { return '<li><a href="' + t[0] + '">' + svg(t[3]) + '<span><strong>' + t[1] + '</strong><small>' + t[2] + '</small></span></a></li>'; }).join("") + '</ul></section></div>' +
        '<div class="db-right">' + plan() + '</div></div>' +
        '<section aria-labelledby="dbAddon"><div class="db-head"><h2 id="dbAddon">With the Chrome add-on</h2><a href="/features">All features</a></div><ul class="db-addon">' +
        ADDON.map(function (a) { return '<li><a href="' + a[0] + '"><img src="/assets/tour/' + a[1] + '.webp" width="960" height="720" loading="lazy" alt="' + a[4] + '"><strong>' + a[2] + '</strong><small>' + a[3] + '</small></a></li>'; }).join("") + '</ul></section>' +
        '<section class="db-card db-help" aria-labelledby="dbHelp"><div><h2 id="dbHelp">Need help?</h2><p>Write to <a href="mailto:' + SUPPORT + '">' + SUPPORT + '</a></p></div><div class="db-row"><button type="button" class="button button-ghost" data-copy="' + SUPPORT + '">Copy address</button><a class="button button-ghost" href="/blog/notebooklm-tutorial-beginners">Beginner guide</a><button type="button" class="button button-ghost" data-do="tour">Take the tour</button></div></section>';
    }
    box.onclick = function (e) {
      var b = e.target.closest("[data-step],[data-tick],[data-copy],[data-do]");
      if (!b) return;
      var d = b.dataset, tick = d.tick;
      if (d.copy) { copy(d.copy, b); auth.track("Dashboard copy", { what: d.copy === SUPPORT ? "support" : "link" }); return; }
      if (d.do === "out") return o.signOut();
      if (d.do === "tour") return auth.tour(true);
      if (d.do === "buy") return auth.track("Website get pro", { from: "dashboard" });
      if (d.do === "steps") { open = true; draw(); return; }
      var id = d.step || tick;
      auth.track("Dashboard step", { step: id, by: tick ? "tick" : "button" });
      mark(id, d.step ? true : !done[id]);
      if (tick) open = true;
      // Let the link open before the list is drawn again
      setTimeout(function () { draw(); if (tick) { var t = box.querySelector('[data-tick="' + id + '"]'); if (t) t.focus(); } }, 0);
    };
    draw();
  };
})();
