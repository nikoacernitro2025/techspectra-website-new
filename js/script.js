// Shared behaviour for every page.
const EMAIL = "techspectrapc@gmail.com";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// mailto link with subject and body, used by forms, quiz and configurator.
window.tsMailto = (subject, body) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

// Header: takes the tone of the section under it, hides going down, returns going up.
const header = document.querySelector(".site-header");
const toned = [...document.querySelectorAll("[data-tone]")];
let lastY = window.scrollY;
const paintHeader = () => {
  if (!header) return;
  const y = window.scrollY, line = 36;
  let cur = null;
  for (const s of toned) { const r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) cur = s; }
  let light = cur?.dataset.tone === "light";
  // Over a dark inset panel the bar stays readable because it carries its own background.
  header.classList.toggle("on-light", light);
  header.classList.toggle("is-scrolled", y > 40);
  header.style.setProperty("--under", cur?.dataset.under || (light ? "#F0F3F5" : "#0D1216"));
  if (Math.abs(y - lastY) > 6) { header.classList.toggle("away", y > lastY && y > 200); lastY = y; }
};

// Mobile menu.
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".nav-links");
if (navToggle && siteNav) {
  const mail = document.createElement("a");
  mail.className = "nav-mail"; mail.href = `mailto:${EMAIL}`; mail.textContent = EMAIL;
  siteNav.append(mail);
  const setOpen = (open) => {
    document.documentElement.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.querySelector(".sr-only").textContent = open ? "Chiudi il menu" : "Apri il menu";
  };
  navToggle.addEventListener("click", () => setOpen(!document.documentElement.classList.contains("menu-open")));
  siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && document.documentElement.classList.contains("menu-open")) { setOpen(false); navToggle.focus(); } });
  window.matchMedia("(min-width: 761px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
}

// Titles are split into words, each one rises on its own.
document.querySelectorAll(".lines").forEach((t) => {
  t.querySelectorAll(".ln>span").forEach((s) => { let i = 0; s.innerHTML = s.textContent.trim().split(/\s+/).map((w) => { const e = document.createElement("span"); e.className = "w"; e.style.setProperty("--w", i++); e.textContent = w; return e.outerHTML; }).join(" "); });
  t.classList.add("sp");
});

// The ghost of the logo: it closes every page, peeks out here and there, answers the questions. Its eyes follow the pointer.
const ghosts = new Set();
window.tsGhost = (label = "Il fantasma di TechSpectra") => {
  const g = document.createElement("button");
  g.type = "button"; g.className = "ghost"; g.setAttribute("aria-label", label);
  g.innerHTML = `<svg viewBox="10 11.5 48.2 44.6" aria-hidden="true"><path d="M10 32A20.5 20.5 0 0 1 51 32C51 41.5 52.2 47.6 57.4 52.6C58.8 54 57.9 56 56 56C46.5 56.4 38 54.6 32.6 49.8C28.2 53.6 21.6 56 13.2 56C11.3 56 10 55 10 53.2Z"/><g class="eye"><rect class="lid" x="24.2" y="21.8" width="4.8" height="12" rx="2.4"/><rect class="lid" x="35.8" y="21.8" width="4.8" height="12" rx="2.4"/></g></svg>`;
  g.eye = g.querySelector(".eye"); ghosts.add(g);
  return g;
};
if (!reduceMotion) {
  let px = 0, py = 0, raf = 0;
  const look = () => { raf = 0; ghosts.forEach((g) => { const r = g.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return; const x = px - r.left - r.width / 2, y = py - r.top - r.height / 2, l = Math.hypot(x, y) || 1, m = Math.min(4.6, l / 60); g.eye.style.transform = `translate(${(x / l) * m}px,${(y / l) * m}px)`; }); };
  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; raf = raf || requestAnimationFrame(look); }, { passive: true });
}
const boo = (g) => { g.classList.add("bu"); setTimeout(() => g.classList.remove("bu"), 420); };
// When you reach for it, it jumps, winks and says something. Never the same line twice in a row.
const SAY = ["Ciao!", "Mi hai trovato", "Bu!", "Soffro il solletico", "Che bel puntatore", "Io qui ci abito", "Ti faccio vedere altro?"];
let said = -1;
window.tsPlay = (g, line) => {
  if (g.classList.contains("hey")) return;
  said = (said + 1 + Math.floor(Math.random() * (SAY.length - 1))) % SAY.length;
  let b = g.querySelector(".gsay"); if (!b) { b = document.createElement("span"); b.className = "gsay"; b.setAttribute("aria-hidden", "true"); g.append(b); }
  b.textContent = line || SAY[said]; g.classList.add("hey"); setTimeout(() => g.classList.remove("hey"), 1700);
};
const playful = (g) => { g.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") tsPlay(g); }); g.addEventListener("click", () => tsPlay(g)); };
document.querySelectorAll("[data-ghost] .wrap").forEach((box) => { const g = tsGhost(); box.prepend(g); playful(g); });
// Peeking: it comes out from behind the block.
document.querySelectorAll("[data-spook]").forEach((host) => {
  const w = document.createElement("span"), g = tsGhost(); w.className = "spook " + host.dataset.spook; w.setAttribute("aria-hidden", "true"); g.tabIndex = -1; w.append(g); host.prepend(w);
  new IntersectionObserver(([e]) => w.classList.toggle("up", e.isIntersecting), { rootMargin: "-22% 0px -22% 0px" }).observe(host);
  playful(g);
});

// Questions: the ghost answers in a balloon. Without scripts they stay an ordinary list.
document.querySelectorAll("[data-ask]").forEach((box) => {
  const list = box.querySelector(".ask-l"), items = [...list.querySelectorAll("details")], g = tsGhost(), say = document.createElement("div"), stage = document.createElement("div");
  stage.className = "ask-s"; say.className = "ask-b"; say.id = "ask-b"; say.setAttribute("aria-live", "polite"); stage.append(say, g); box.querySelector(".ask-h").append(stage); box.classList.add("asked");
  let t = 0;
  const show = (i, user) => {
    btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    const put = () => { say.innerHTML = `<div><b>${items[i].querySelector("summary").textContent}</b><p>${items[i].querySelector("p").innerHTML}</p></div>`; };
    clearTimeout(t);
    if (!user || reduceMotion) put(); else { boo(g); say.innerHTML = '<div class="dots3" aria-hidden="true"><i></i><i></i><i></i></div>'; t = setTimeout(put, 520); }
    if (user && innerWidth < 901) { const y = say.getBoundingClientRect().top; if (y < 80) window.scrollTo({ top: scrollY + y - 96, behavior: reduceMotion ? "auto" : "smooth" }); }
  };
  const btns = items.map((d, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = d.querySelector("summary").textContent; b.setAttribute("aria-controls", "ask-b"); b.addEventListener("click", () => show(i, true)); d.after(b); d.hidden = true; return b; });
  g.addEventListener("click", () => show((btns.findIndex((b) => b.getAttribute("aria-pressed") === "true") + 1) % btns.length, true));
  show(0);
});

// Main buttons lean towards the pointer.
if (!reduceMotion && matchMedia("(hover:hover)").matches) document.querySelectorAll(".btn-primary").forEach((b) => {
  b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.16}px ${(e.clientY - r.top - r.height / 2) * 0.26}px`; });
  b.addEventListener("pointerleave", () => { b.style.translate = ""; });
});

// Entrances: titles rise line by line, blocks follow.
const entering = document.querySelectorAll("[data-in], .sheet, .lines");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -3% 0px" });
  entering.forEach((el) => { if (!el.hasAttribute("data-now")) io.observe(el); }); // [data-now] runs from CSS
} else entering.forEach((el) => el.classList.add("in"));

// [data-scrub-m]: scrubbed only on small screens, elsewhere the parent leads.
if (innerWidth < 821) document.querySelectorAll("[data-scrub-m]").forEach((e) => { e.dataset.scrub = e.dataset.scrubM; });

// Scroll engine: [data-scrub] gets --p from 0 to 1, only while near the screen.
{
  const active = new Set();
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    active.forEach((el) => {
      const r = el.getBoundingClientRect(), mode = el.dataset.scrub;
      let p = mode === "pin" ? -r.top / Math.max(1, r.height - vh)
        : mode === "enter" ? (vh - r.top) / (vh * 0.75)
        : (vh - r.top) / (vh + r.height);
      p = Math.min(1, Math.max(0, p));
      if (mode === "enter") p = 1 - Math.pow(1 - p, 3);
      if (reduceMotion) p = mode === "pin" ? 1 : mode === "view" ? 0.5 : 1;
      if (el._p === p) return;
      el._p = p;
      el.style.setProperty("--p", p.toFixed(4));
      el.dispatchEvent(new CustomEvent("scrub", { detail: p }));
    });
    paintHeader();
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  const sio = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) active.add(e.target); else { update(); active.delete(e.target); } }); ask(); }, { rootMargin: "150px 0px" });
  document.querySelectorAll("[data-scrub]").forEach((s) => sio.observe(s));
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  ask();
}

// Footer year.
document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

// Toast + copy email.
const toast = (text) => {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.setAttribute("aria-live", "polite");
    document.body.append(t);
  }
  t.textContent = text;
  t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
};
window.tsToast = toast;
document.querySelectorAll("[data-copy-email]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast("Indirizzo copiato: " + EMAIL); }
    catch { toast(EMAIL); }
  });
});

// Privacy notice. The site uses only technical browser storage, so no consent is needed
// (Garante Privacy, cookie guidelines 10 June 2021): we simply inform, at most once every 6 months.
{
  const KEY = "ts-info", SIX_MONTHS = 182 * 864e5;
  let seen = 0;
  try { seen = Number(localStorage.getItem(KEY)) || 0; } catch {}
  const show = () => {
    if (document.querySelector(".info-bar")) return;
    const bar = document.createElement("div");
    bar.className = "info-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Avviso privacy e cookie");
    bar.innerHTML = '<p><b>Niente cookie di profilazione.</b> Uso solo memoria tecnica del browser e i servizi che servono a mostrarti le pagine.</p><a href="privacy.html">Privacy e cookie</a><button class="btn btn-primary" type="button" data-info-ok>Ho capito</button>';
    document.body.append(bar);
    requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add("in")));
    bar.querySelectorAll("[data-info-ok]").forEach((b) => b.addEventListener("click", () => {
      try { localStorage.setItem(KEY, String(Date.now())); } catch {}
      bar.classList.remove("in");
      setTimeout(() => bar.remove(), 400);
    }));
  };
  if (Date.now() - seen > SIX_MONTHS) setTimeout(show, 2600);
  document.querySelectorAll("[data-info-open]").forEach((b) => b.addEventListener("click", show));
  document.querySelectorAll("[data-to-top]").forEach((b) => b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })));
}

// The example sites on the page hold still while it scrolls, and those under another sheet stay still.
(() => {
  if (!document.querySelector("iframe, [data-live]")) return;
  let t = 0;
  const tell = (go) => document.querySelectorAll("iframe").forEach((f) => f.contentWindow?.postMessage({ ts: 2, go: go && !(f.closest(".sv")?._q >= 1) }, "*"));
  addEventListener("scroll", () => { if (!t) tell(false); clearTimeout(t); t = setTimeout(() => { t = 0; tell(true); }, 160); }, { passive: true });
})();

// The words that matter: the last ones of a title get a hand-drawn line, the bold ones in the texts a highlighter.
document.querySelectorAll("[data-hit]").forEach((t) => {
  const s = t.querySelector(".ln>span"), ws = [...s.querySelectorAll(".w")].slice(-t.dataset.hit), h = document.createElement("span"); if (!ws.length) return;
  h.className = "hit"; h.style.setProperty("--w", ws[0].style.getPropertyValue("--w")); ws[0].before(h); ws.forEach((w, i) => { if (i) h.append(" "); h.append(w); });
  h.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 12C58 4 118 3 176 7S268 12 297 5"/><path pathLength="1" d="M286 13C220 14 150 13 74 20"/></svg>');
});
{
  const kws = [...document.querySelectorAll("main p b, main dt b")].filter((b) => !b.closest(".lead, .hero, [aria-hidden], .tuo, .consent, .lv, .vel-p, .gsay, form, .box dl") && getComputedStyle(b).display === "inline");
  const alone = "IntersectionObserver" in window && !reduceMotion && new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("go"); alone.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  kws.forEach((b) => { b.classList.add("kw"); if (!alone) b.classList.add("go"); else if (!b.closest(".gd-t, .bv-p, .phn, details")) alone.observe(b); }); // scenes light them up one step at a time
}
