// Metodo: a site is born while you scroll. Each phase takes a fifth of the scroll; the list on the left jumps to it.
(() => {
  const root = document.querySelector("[data-build]");
  if (!root) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s) => [...root.querySelectorAll(s)], $ = (s) => root.querySelector(s), cl = (v) => Math.min(1, Math.max(0, v));
  const items = $$(".ph-i"), talk = $$(".bld-talk p"), chk = $$(".chk"), b = $(".bld"), cards = $$(".ph-c"), url = $("[data-url]"), full = "www.sitoesempio.it";
  const BAR = ["Le nostre email", "La bozza", "Il sito in costruzione", "I controlli"]; // says what the window is showing
  const pet = window.tsGhost?.(); if (pet) { const w = document.createElement("span"); w.className = "bld-pet"; pet.tabIndex = -1; w.append(pet); b.prepend(w); }
  const paint = (p) => {
    const x = Math.min(4.999, p * 5), s = Math.floor(x), f = x - s;
    items.forEach((e, i) => { e.classList.toggle("on", i === s); e.classList.toggle("past", i < s); e.style.setProperty("--f", i < s ? 1 : i === s ? f.toFixed(3) : 0); e.firstChild.setAttribute("aria-current", i === s ? "step" : "false"); });
    cards.forEach((e, i) => { e.classList.toggle("on", i === s); e.classList.toggle("past", i < s); });
    talk.forEach((e, i) => e.classList.toggle("on", s > 0 || f >= i * 0.22));
    $(".bld-talk").style.opacity = s === 0 ? 1 : 0;
    b.style.setProperty("--w", s === 0 ? 0 : s === 1 ? cl(f * 1.25) : 1);
    const c = s < 2 ? 0 : s === 2 ? cl((f - 0.12) / 0.8) : 1;
    b.style.setProperty("--c", (s < 2 ? 100 : c * 100) + "%");
    $(".bld-img").style.setProperty("--c", c * 100 + "%"); $(".bld-cur").style.setProperty("--c", c * 100 + "%");
    b.style.setProperty("--co", s === 2 && c > 0 && c < 1 ? 1 : 0);
    $(".bld-code").style.opacity = s < 2 ? 0 : 1;
    chk.forEach((e, i) => e.classList.toggle("on", s === 3 && f > i * 0.18 + 0.05));
    b.classList.toggle("up", s === 4);
    url.textContent = s < 4 ? BAR[s] : full.slice(0, Math.max(4, Math.round(cl(f / 0.5) * full.length)));
  };
  root.addEventListener("scrub", (e) => { if (!reduce) paint(e.detail); });
  items.forEach((e, i) => e.querySelector("button").addEventListener("click", () => {
    if (reduce) return paint((i + 0.9) / 5);
    window.scrollTo({ top: root.offsetTop + ((i + 0.5) / 5) * (root.offsetHeight - innerHeight), behavior: "smooth" });
  }));
  paint(reduce ? 1 : 0);
})();
