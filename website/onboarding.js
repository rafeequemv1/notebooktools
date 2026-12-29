/* The welcome tour: four product cards, then the Pro offer. Opened by auth.js
   (NTAuth.tour) after the first sign-in, or from "Take the tour" on /account. */
(function () {
  "use strict";
  if (window.NTTour) return;
  var CHECKOUT = "https://checkout.dodopayments.com/buy/pdt_0NqwhiU4r4xHT1O5izA99?quantity=1&metadata_app=notebooktools&singlePage=true&redirect_url=" + encodeURIComponent("https://www.notebooktools.com/pricing?checkout=success");
  var CARDS = [
    { img: "import", alt: "The Send to NotebookLM button under a YouTube video, with a notebook picker open", bg: "#fde9e7", title: "Send anything to NotebookLM", text: "Add YouTube videos, webpages, posts and AI chats from the page you’re on. Pick a notebook and it’s in." },
    { img: "organize", alt: "The notebooks dashboard, with notebooks as cards sorted into folders and tags", bg: "#e3edfd", title: "Find any notebook in seconds", text: "See every notebook on one dashboard. Sort them into folders, add tags and star the ones you use most." },
    { img: "slides", alt: "The slide editor with a NotebookLM deck open and the translate menu showing", bg: "#fdf1d3", title: "Fix your slides, then present", text: "Open a NotebookLM deck, change the text, translate it and download it as a PowerPoint you can edit." },
    { img: "export", alt: "The export menu above a chat, listing PDF, Word and Markdown", bg: "#e0f3e6", title: "Take your work with you", text: "Save chats as PDF, Word or Markdown, with citations. Turn quizzes and flashcards into files for Anki and Kahoot." }
  ];
  var PERKS = ["Unlimited folders, tags and exports", "Move, tag and delete notebooks in bulk", "Your logo and colors on every deck", "Every future Pro feature"];
  var CSS = '.nt-tour{background:#fff;border:0;border-radius:24px;box-shadow:0 24px 80px rgba(16,30,60,.3);box-sizing:border-box;color:#1f1f1f;font-family:"Google Sans",Roboto,Arial,sans-serif;max-height:calc(100dvh - 32px);max-width:920px;overflow:auto;padding:0;width:calc(100vw - 32px)}' +
    '.nt-tour *{box-sizing:border-box}.nt-tour::backdrop{background:rgba(20,28,45,.55)}' +
    '.nt-tour-grid{display:grid;grid-template-columns:1.12fr 1fr;min-height:476px}' +
    '.nt-tour-pic{align-items:center;display:flex;justify-content:center;overflow:hidden;padding:36px;position:relative;transition:background .3s}' +
    '.nt-tour-pic img{border-radius:14px;box-shadow:0 14px 40px rgba(16,30,60,.2);display:block;height:auto;width:100%}' +
    '.nt-tour-pic.is-offer{background:linear-gradient(160deg,#dfeafd,#f3e9fd)!important;min-height:300px}' +
    '.nt-tour-pic.is-offer img{position:absolute;width:62%}.nt-tour-pic.is-offer img:nth-child(1){left:7%;top:10%}.nt-tour-pic.is-offer img:nth-child(2){right:6%;top:34%}.nt-tour-pic.is-offer img:nth-child(3){bottom:8%;left:12%}' +
    '.nt-tour-body{display:flex;flex-direction:column;padding:44px 36px 28px}' +
    '.nt-tour h2{color:#1f1f1f;font-size:28px;font-weight:600;letter-spacing:-.02em;line-height:1.2;margin:0 0 12px;outline:0;text-wrap:balance}' +
    '.nt-tour p{color:#444746;font-size:16px;line-height:1.55;margin:0}' +
    '.nt-tour-foot{align-items:center;display:flex;gap:10px;margin-top:auto;padding-top:28px}' +
    '.nt-tour-dots{display:flex;gap:6px;margin-right:auto}.nt-tour-dots i{background:#d3dae6;border-radius:9px;height:8px;transition:width .2s;width:8px}.nt-tour-dots i.on{background:#0b57d0;width:22px}' +
    '.nt-tour button,.nt-tour a.go{border:1px solid transparent;border-radius:999px;cursor:pointer;font:500 15px/1.2 "Google Sans",Roboto,Arial,sans-serif;padding:12px 20px;text-align:center;text-decoration:none}' +
    '.nt-tour .go{background:#1f1f1f;color:#fff}.nt-tour .go:hover{background:#3c4043;color:#fff}.nt-tour .quiet{background:none;color:#444746;padding:12px}.nt-tour .quiet:hover{background:#f1f4f9}' +
    '.nt-tour .x{align-items:center;background:rgba(255,255,255,.92);color:#444746;display:flex;height:36px;justify-content:center;padding:0;position:absolute;right:14px;top:14px;width:36px;z-index:2}.nt-tour .x:hover{background:#e8ecf4}' +
    '.nt-tour :focus-visible{outline:2px solid #0b57d0;outline-offset:2px}.nt-tour h2:focus-visible{outline:0}' +
    '.nt-tour ul{list-style:none;margin:18px 0 0;padding:0}.nt-tour li{color:#1f1f1f;font-size:15px;line-height:1.4;margin:0 0 9px;padding-left:26px;position:relative}.nt-tour li::before{border:solid #137333;border-width:0 2px 2px 0;content:"";height:11px;left:6px;position:absolute;top:3px;transform:rotate(45deg);width:6px}' +
    '.nt-tour-price{align-items:baseline;display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:16px}.nt-tour-price s{color:#6b7280;font-size:24px}.nt-tour-price strong{font-size:46px;font-weight:600;letter-spacing:-.03em;line-height:1}.nt-tour-price span{color:#444746;font-size:15px}' +
    '.nt-tour .buy{background:#0b57d0;display:block;font-size:16px;margin-top:16px;padding:15px 20px}.nt-tour .buy:hover{background:#0842a0}.nt-tour .fine{color:#5f6368;font-size:13px;margin-top:10px;text-align:center}' +
    '.nt-tour .sr{clip-path:inset(50%);height:1px;overflow:hidden;position:absolute;white-space:nowrap;width:1px}' +
    '@media(max-width:760px){.nt-tour-grid{grid-template-columns:1fr;min-height:0}.nt-tour-pic{height:min(34dvh,270px);padding:22px 40px}.nt-tour-pic img{height:100%;object-fit:cover;object-position:left top}.nt-tour-pic.is-offer{height:130px;min-height:0}.nt-tour-pic.is-offer img{height:auto;width:40%}.nt-tour-pic.is-offer img:nth-child(1){left:4%;top:18%}.nt-tour-pic.is-offer img:nth-child(2){right:4%;top:22%}.nt-tour-pic.is-offer img:nth-child(3){bottom:auto;left:30%;top:36%}.nt-tour-body{min-height:270px;padding:24px 22px 18px}.nt-tour h2{font-size:23px}.nt-tour p{font-size:15px}.nt-tour-foot{padding-top:18px}.nt-tour-price strong{font-size:40px}}' +
    '@media(max-width:760px) and (max-height:700px){.nt-tour-pic.is-offer{height:100px}}' +
    '@media(prefers-reduced-motion:no-preference){.nt-tour[open]{animation:nt-in .22s ease-out}@keyframes nt-in{from{opacity:0;transform:translateY(10px)}}}';

  function pic(c) { return '<img src="/assets/tour/' + c.img + '.webp" width="960" height="720" alt="' + c.alt + '">'; }

  function open(opts) {
    opts = opts || {};
    if (document.querySelector(".nt-tour") || typeof HTMLDialogElement === "undefined") return;
    if (!document.getElementById("nt-tour-css")) { var st = document.createElement("style"); st.id = "nt-tour-css"; st.textContent = CSS; document.head.appendChild(st); }
    var auth = window.NTAuth, at = 0, total = CARDS.length + 1;
    var track = function (name, props) { if (auth) auth.track(name, props); };
    var d = document.createElement("dialog");
    d.className = "nt-tour";
    d.setAttribute("aria-labelledby", "ntTourTitle");
    document.body.appendChild(d);
    CARDS.forEach(function (c) { new Image().src = "/assets/tour/" + c.img + ".webp"; });

    function offer() {
      if (opts.pro) return '<h2 id="ntTourTitle" tabindex="-1">You’re on Pro, for life</h2><p>Every feature is unlocked. Open NotebookLM and the NotebookTools side panel to start.</p>';
      return '<h2 id="ntTourTitle" tabindex="-1">Go Pro at the launch price</h2>' +
        '<p>Pay once and keep it for life. It goes up to $119 after the launch.</p>' +
        '<div class="nt-tour-price"><span class="sr">Price after the launch:</span><s>$119</s><span class="sr">Launch price:</span><strong>$49</strong><span>once, no subscription</span></div>' +
        '<ul>' + PERKS.map(function (p) { return '<li>' + p + '</li>'; }).join("") + '</ul>' +
        '<a class="go buy" href="' + CHECKOUT.replace(/&/g, "&amp;") + '">Get Pro for $49</a><p class="fine">Full refund within 14 days</p>';
    }
    function draw(focus) {
      var last = at === total - 1, c = CARDS[at];
      d.innerHTML = '<button type="button" class="x" data-do="close" aria-label="Close the tour"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
        '<div class="nt-tour-grid"><div class="nt-tour-pic' + (last ? ' is-offer' : '') + '"' + (last ? ' aria-hidden="true"' : ' style="background:' + c.bg + '"') + '>' + (last ? [CARDS[1], CARDS[2], CARDS[3]].map(pic).join("") : pic(c)) + '</div>' +
        '<div class="nt-tour-body">' + (last ? offer() : '<h2 id="ntTourTitle" tabindex="-1">' + c.title + '</h2><p>' + c.text + '</p>') +
        '<div class="nt-tour-foot"><div class="nt-tour-dots" role="img" aria-label="Card ' + (at + 1) + ' of ' + total + '">' + Array(total + 1).join("x").split("").map(function (_x, i) { return '<i' + (i === at ? ' class="on"' : '') + '></i>'; }).join("") + '</div>' +
        (at ? '<button type="button" class="quiet" data-do="back">Back</button>' : '<button type="button" class="quiet" data-do="close">Skip</button>') +
        (last ? (opts.pro ? '<button type="button" class="go" data-do="close">Done</button>' : '<button type="button" class="quiet" data-do="close">Stay on Free</button>') : '<button type="button" class="go" data-do="next">Next</button>') + '</div></div></div>';
      if (focus) d.querySelector("h2").focus({ preventScroll: true });
      d.scrollTop = 0;
      track("Tour card", { card: at + 1 });
    }
    function go(n) { if (n < 0 || n >= total) return; at = n; draw(true); }
    d.addEventListener("click", function (e) {
      if (e.target === d) return d.close();
      var b = e.target.closest("[data-do]");
      if (b) { if (b.dataset.do === "close") d.close(); else go(at + (b.dataset.do === "next" ? 1 : -1)); }
      else if (e.target.closest(".buy")) track("Website get pro", { from: "tour" });
    });
    d.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(at + 1); else if (e.key === "ArrowLeft") go(at - 1); });
    d.addEventListener("close", function () { track("Tour closed", { card: at + 1 }); d.remove(); document.documentElement.style.overflow = ""; });
    draw(false);
    d.showModal();
    d.querySelector("h2").focus({ preventScroll: true });
    document.documentElement.style.overflow = "hidden";
    if (opts.onOpen) opts.onOpen();
  }
  window.NTTour = { open: open };
})();
