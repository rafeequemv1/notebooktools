/* NotebookTools accounts on the website: the same Supabase accounts as the
   extension. Google (redirect or One Tap) and email/password sign-in, the
   plan (free | pro) from public.profiles, and checkout links tied to the
   signed-in account. Loaded on every page by site.js. */
(function () {
  "use strict";
  if (window.NTAuth) return;
  var SUPABASE_URL = "https://vgqfjwwnezwhzwfhpmkz.supabase.co";
  // Publishable key: safe in the browser (access is enforced by row-level security).
  var SUPABASE_KEY = "sb_publishable_B5AIRo0MVD0lbE4JP_GLpQ_pT5t6KKh";
  // Google OAuth client (public). One Tap only appears on its Authorized JavaScript origins.
  var GOOGLE_CLIENT_ID = "96894580318-06qk39cga0jvtvt59mjd12ip72gfepbn.apps.googleusercontent.com";
  var KEY = "ntAuthSession";
  var PROFILE_KEY = "ntAuthProfile";
  var listeners = [];

  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: signed in for this page only */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* nothing stored */ } }
  };
  var memory = null; // session when storage is blocked

  function friendly(message) {
    var m = String(message || "");
    if (/invalid login credentials/i.test(m)) return "Wrong email or password.";
    if (/email not confirmed/i.test(m)) return "Confirm your email first: open the link we sent you, then sign in.";
    if (/already registered|already exists/i.test(m)) return "An account with this email already exists. Sign in instead.";
    if (/password should be at least/i.test(m)) return "Use a password with at least 6 characters.";
    if (/rate limit|too many/i.test(m)) return "Too many attempts. Wait a minute and try again.";
    if (/failed to fetch|networkerror/i.test(m)) return "Can't reach the NotebookTools server. Check your connection.";
    return m;
  }

  function request(path, opts) {
    opts = opts || {};
    var headers = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
    if (opts.token) headers.Authorization = "Bearer " + opts.token;
    return fetch(SUPABASE_URL + path, { method: opts.method || "GET", headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .catch(function () { throw new Error(friendly("Failed to fetch")); })
      .then(function (r) {
        return r.text().then(function (text) {
          var data = null;
          try { data = text ? JSON.parse(text) : null; } catch (e) { data = { message: text }; }
          if (!r.ok) {
            var err = new Error(friendly(data && (data.msg || data.error_description || data.message || data.error) || "Request failed (" + r.status + ")"));
            err.status = r.status;
            throw err;
          }
          return data;
        });
      });
  }

  function toSession(d) {
    return {
      accessToken: d.access_token,
      refreshToken: d.refresh_token,
      expiresAt: Date.now() + (Number(d.expires_in) || 3600) * 1000,
      user: { id: d.user && d.user.id, email: d.user && d.user.email, name: d.user && d.user.user_metadata && (d.user.user_metadata.full_name || d.user.user_metadata.name) || "", avatar: d.user && d.user.user_metadata && (d.user.user_metadata.avatar_url || d.user.user_metadata.picture) || "" }
    };
  }
  function save(session) {
    memory = session;
    store.set(KEY, session);
    notify();
    return session;
  }
  function clear() {
    memory = null;
    store.del(KEY);
    store.del(PROFILE_KEY);
    notify();
  }

  /** The current session, refreshed when it is about to expire; null when signed out. */
  function getSession() {
    var s = store.get(KEY) || memory;
    if (!s) return Promise.resolve(null);
    if (s.expiresAt - Date.now() > 60000) return Promise.resolve(s);
    return request("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: s.refreshToken } })
      .then(function (d) { return save(toSession(d)); })
      .catch(function (e) { if (e.status === 400 || e.status === 401) { clear(); return null; } return s; });
  }

  /** Signs in with the tokens Supabase puts in the URL after Google or an email link. */
  function fromRedirect(params) {
    var token = params.get("access_token");
    if (!token) return Promise.resolve(null);
    return request("/auth/v1/user", { token: token }).then(function (user) {
      return save(toSession({ access_token: token, refresh_token: params.get("refresh_token"), expires_in: params.get("expires_in"), user: user }));
    });
  }

  function signInWithGoogle(next) {
    var back = location.origin + "/account" + (next ? "?next=" + encodeURIComponent(next) : "");
    location.href = SUPABASE_URL + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(back);
  }
  function signInWithPassword(email, password) {
    return request("/auth/v1/token?grant_type=password", { method: "POST", body: { email: String(email).trim(), password: password } })
      .then(function (d) { return save(toSession(d)); });
  }
  function signUp(email, password) {
    return request("/auth/v1/signup?redirect_to=" + encodeURIComponent(location.origin + "/account"), { method: "POST", body: { email: String(email).trim(), password: password } })
      .then(function (d) { if (d && d.access_token) { save(toSession(d)); return { signedIn: true }; } return { confirm: true }; });
  }
  function sendReset(email) {
    return request("/auth/v1/recover?redirect_to=" + encodeURIComponent(location.origin + "/account"), { method: "POST", body: { email: String(email).trim() } });
  }
  function signOut() {
    var s = store.get(KEY) || memory;
    if (s && s.accessToken) request("/auth/v1/logout", { method: "POST", token: s.accessToken }).catch(function () {});
    try { if (window.google && google.accounts && google.accounts.id) { google.accounts.id.disableAutoSelect(); google.accounts.id.cancel(); } } catch (e) { /* One Tap not loaded */ }
    // Just signed out: don't offer One Tap again until the next visit
    try { sessionStorage.setItem("ntNoOneTap", "1"); } catch (e) { /* storage blocked */ }
    noOneTap = true;
    clear();
  }

  /** The plan, from public.profiles (each user reads only their own row). */
  function getProfile(force) {
    return getSession().then(function (s) {
      if (!s) return null;
      var cached = store.get(PROFILE_KEY);
      if (!force && cached && cached.id === s.user.id && Date.now() - cached.checkedAt < 5 * 60000) return cached;
      return request("/rest/v1/profiles?select=plan,email,pro_since,is_admin&id=eq." + encodeURIComponent(s.user.id), { token: s.accessToken })
        .then(function (rows) {
          var p = rows && rows[0] || { plan: "free", email: s.user.email, pro_since: null };
          var out = { id: s.user.id, plan: p.plan === "pro" ? "pro" : "free", proSince: p.pro_since || null, isAdmin: p.is_admin === true, checkedAt: Date.now() };
          store.set(PROFILE_KEY, out);
          return out;
        })
        .catch(function () { return cached || { id: s.user.id, plan: "free", proSince: null }; });
    });
  }

  /** Admin only: one page of users (public.admin_users refuses everyone else). */
  function adminUsers(args) {
    return getSession().then(function (s) {
      if (!s) { var e = new Error("Sign in first."); e.status = 401; throw e; }
      return request("/rest/v1/rpc/admin_users", { method: "POST", token: s.accessToken, body: args || {} });
    });
  }

  /** Admin only: [[day, signups], ...] in the given time zone. */
  function adminSignups(tz) {
    return getSession().then(function (s) { return s ? request("/rest/v1/rpc/admin_signups", { method: "POST", token: s.accessToken, body: { tz: tz } }) : []; });
  }

  /** Admin only: what happened to the emails we sent in the last `days` days (0 = all). */
  function adminEmails(tz, days) {
    return getSession().then(function (s) {
      if (!s) throw new Error("Sign in first.");
      return request("/rest/v1/rpc/admin_emails", { method: "POST", token: s.accessToken, body: { tz: tz, days: days } });
    });
  }

  /** Adds the signed-in account to a Dodo checkout link, so Pro lands on it. */
  function tieCheckout(href, s) {
    try {
      var u = new URL(href);
      if (s && s.user) {
        if (s.user.email) u.searchParams.set("email", s.user.email);
        if (s.user.id) u.searchParams.set("metadata_user_id", s.user.id);
      }
      u.searchParams.set("metadata_app", "notebooktools");
      u.searchParams.set("singlePage", "true");
      return u.toString();
    } catch (e) { return href; }
  }

  // ---- One Tap ("Continue as …"), signed out only ----
  var gsi = null;
  function loadGsi() {
    if (gsi) return gsi;
    gsi = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.onload = function () { resolve(window.google); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return gsi;
  }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  var noOneTap = false;
  function oneTapOff() { if (noOneTap) return true; try { return sessionStorage.getItem("ntNoOneTap") === "1"; } catch (e) { return false; } }
  function oneTap(onDone) {
    return getSession().then(function (s) {
      if (s || oneTapOff() || !GOOGLE_CLIENT_ID || !window.crypto || !crypto.subtle) return;
      var raw = hex(crypto.getRandomValues(new Uint8Array(24)));
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)).then(function (digest) {
        return loadGsi().then(function (google) {
          google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            nonce: hex(digest),
            context: "signin",
            auto_select: false,
            cancel_on_tap_outside: true,
            itp_support: true,
            use_fedcm_for_prompt: true,
            callback: function (resp) {
              request("/auth/v1/token?grant_type=id_token", { method: "POST", body: { provider: "google", id_token: resp.credential, nonce: raw } })
                .then(function (d) { save(toSession(d)); track("Website sign in", { method: "one-tap" }); if (onDone) onDone(null); })
                .catch(function (e) { if (onDone) onDone(e); });
            }
          });
          google.accounts.id.prompt();
        });
      });
    }).catch(function () { /* One Tap is a convenience; the buttons still work */ });
  }

  function track(name, props) { try { if (typeof window.piqo === "function") window.piqo(name, props); } catch (e) { /* analytics never breaks the page */ } }
  function onChange(fn) { listeners.push(fn); }
  function notify() { getSession().then(function (s) { listeners.forEach(function (fn) { try { fn(s); } catch (e) { /* one listener failing doesn't stop the others */ } }); }); }

  window.NTAuth = { getSession: getSession, fromRedirect: fromRedirect, signInWithGoogle: signInWithGoogle, signInWithPassword: signInWithPassword, signUp: signUp, sendReset: sendReset, signOut: signOut, getProfile: getProfile, adminUsers: adminUsers, adminSignups: adminSignups, adminEmails: adminEmails, tieCheckout: tieCheckout, oneTap: oneTap, onChange: onChange, track: track, friendly: friendly };

  // ---- Every page: the header shows "Sign in" or the account ----
  var lang = (document.documentElement.lang || "en").toLowerCase();
  lang = lang === "zh-hant" ? "zh-hant" : lang.slice(0, 2);
  var WORDS = { // [sign in, sign up, your account]
    en: ["Sign in", "Sign up", "Your account"], es: ["Iniciar sesión", "Crear cuenta", "Tu cuenta"], pt: ["Entrar", "Criar conta", "Sua conta"],
    fr: ["Se connecter", "S'inscrire", "Votre compte"], de: ["Anmelden", "Registrieren", "Dein Konto"], it: ["Accedi", "Registrati", "Il tuo account"],
    zh: ["登录", "注册", "你的账号"], "zh-hant": ["登入", "註冊", "你的帳號"], ja: ["ログイン", "新規登録", "アカウント"], ko: ["로그인", "회원가입", "내 계정"],
    vi: ["Đăng nhập", "Đăng ký", "Tài khoản của bạn"], id: ["Masuk", "Daftar", "Akun Anda"], tr: ["Giriş yap", "Kaydol", "Hesabınız"]
  };
  var W = WORDS[lang] || WORDS.en;
  var SIGN_IN = W[0];
  function link(cls, href, text) { var a = document.createElement("a"); a.className = cls; a.href = href; a.textContent = text; return a; }
  /** "Sign up" beside "Sign in", and both at the top of the phone menu. */
  function renderSignUp(signedIn) {
    document.querySelectorAll(".header-signup, .nav-account").forEach(function (el) { el.remove(); });
    var el = document.querySelector(".site-header .header-actions .header-account");
    if (el && !signedIn) el.insertAdjacentElement("afterend", link("header-signup", "/account?mode=signup", W[1]));
    var nav = document.querySelector(".site-header .site-nav");
    if (!nav) return;
    var box = document.createElement("div");
    box.className = "nav-account";
    if (signedIn) box.appendChild(link("button button-ghost", "/account", W[2]));
    else { box.appendChild(link("button nav-signup", "/account?mode=signup", W[1])); box.appendChild(link("button button-ghost", "/account", W[0])); }
    nav.insertBefore(box, nav.firstChild);
  }
  function renderHeader(s) {
    var actions = document.querySelector(".site-header .header-actions");
    if (!actions) return;
    var el = actions.querySelector(".header-account");
    if (!el) {
      el = document.createElement("a");
      el.className = "header-account";
      el.href = "/account";
      actions.insertBefore(el, actions.firstChild);
    }
    if (s && s.user) {
      var initial = (s.user.name || s.user.email || "?").trim().charAt(0).toUpperCase();
      el.classList.add("is-signed-in");
      el.title = s.user.email || "Your account";
      el.setAttribute("aria-label", "Your account (" + (s.user.email || "") + ")");
      el.textContent = "";
      if (/^https:\/\//.test(s.user.avatar || "")) {
        var img = document.createElement("img");
        img.alt = "";
        img.referrerPolicy = "no-referrer";
        img.src = s.user.avatar;
        el.appendChild(img);
      } else {
        var span = document.createElement("span");
        span.textContent = initial;
        el.appendChild(span);
      }
    } else {
      el.classList.remove("is-signed-in");
      el.removeAttribute("title");
      el.removeAttribute("aria-label");
      el.textContent = SIGN_IN;
    }
    renderSignUp(!!(s && s.user));
  }
  // Checkout links carry the account, so Pro switches on for the right person
  function tieLinks(s) {
    document.querySelectorAll('a[href*="checkout.dodopayments.com/buy/"]').forEach(function (a) { a.href = tieCheckout(a.href, s); });
  }
  // "Get Pro" opens an express checkout (Apple Pay and Google Pay first), made by the
  // create-checkout function. If that fails or is slow, the link's own Dodo page opens.
  var opening = false;
  function expressCheckout(s) {
    var headers = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
    if (s && s.accessToken) headers.Authorization = "Bearer " + s.accessToken;
    var ctl = "AbortController" in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
    return fetch(SUPABASE_URL + "/functions/v1/create-checkout", { method: "POST", headers: headers, body: "{}", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("checkout " + r.status); return r.json(); })
      .then(function (d) { if (!/^https:\/\/([a-z0-9-]+\.)*dodopayments\.com\//.test(d.url || "")) throw new Error("checkout url"); return d.url; })
      .finally(function () { clearTimeout(timer); });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="checkout.dodopayments.com/buy/"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (opening) return;
    opening = true;
    a.setAttribute("aria-busy", "true");
    a.style.opacity = ".6";
    var fallback = a.href;
    var kind = "standard";
    getSession().catch(function () { return null; })
      .then(function (s) { fallback = tieCheckout(a.href, s); return expressCheckout(s); })
      .then(function (url) { kind = "express"; return url; }, function () { return fallback; })
      .then(function (url) { track("Checkout opened", { kind: kind, page: location.pathname }); location.href = url; });
  });
  // Coming back from checkout with the Back button: the page may be restored as it was
  window.addEventListener("pageshow", function () {
    opening = false;
    document.querySelectorAll('a[aria-busy="true"]').forEach(function (a) { a.removeAttribute("aria-busy"); a.style.opacity = ""; });
  });
  function refreshPage(s) { renderHeader(s); tieLinks(s); }
  onChange(refreshPage);
  getSession().then(refreshPage);

  /** The welcome tour (onboarding.js). Opens once per account in this browser, or any time with force. */
  function tour(force) {
    if (lang !== "en" && !force) return;
    getSession().then(function (s) {
      if (!s && !force) return;
      var key = "ntTourSeen:" + (s ? s.user.id : "guest");
      if (!force && store.get(key)) return;
      getProfile().then(function (p) {
        var go = function () { window.NTTour.open({ pro: !!(p && p.plan === "pro"), onOpen: function () { store.set(key, 1); } }); };
        if (window.NTTour) return go();
        var el = document.createElement("script");
        el.src = "/onboarding.js";
        el.onload = go;
        document.head.appendChild(el);
      });
    });
  }
  window.NTAuth.tour = tour;

  // On the homepage, One Tap offers itself once the pricing section is in view
  var pricing = document.getElementById("pricing");
  if (pricing && "IntersectionObserver" in window) {
    var seen = false;
    var io = new IntersectionObserver(function (entries) {
      if (seen || !entries.some(function (e) { return e.isIntersecting; })) return;
      seen = true;
      io.disconnect();
      oneTap(function (err) { if (!err) tour(); });
    }, { threshold: 0.25 });
    io.observe(pricing);
  }
})();
