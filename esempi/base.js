// Comune ai siti d'esempio: nome e citta di chi guarda, scelte, messaggi.
// ?nome=...&citta=... mette il nome nella pagina; ?e=1 toglie la fascia quando la pagina sta dentro il sito.
const q = new URLSearchParams(location.search);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DEF = { nome: document.body.dataset.nome, citta: document.body.dataset.citta };
if (q.get("e")) document.documentElement.classList.add("emb");

const fit = () => $$("[data-fit]").forEach((el) => { // il nome scritto da chi guarda resta sempre dentro
  el.style.fontSize = "";
  let s = parseFloat(getComputedStyle(el).fontSize);
  const max = Number(el.dataset.fit) || 2;
  for (let i = 0; i < 40; i++) {
    const r = document.createRange(); r.selectNodeContents(el);
    const lines = new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size;
    if (el.scrollWidth <= el.clientWidth + 1 && lines <= max) break;
    s *= 0.94; el.style.fontSize = s + "px";
  }
});
const setName = (n, c) => {
  $$("[data-n]").forEach((e) => { e.textContent = (n || "").trim().slice(0, 40) || DEF.nome; });
  $$("[data-c]").forEach((e) => { e.textContent = (c || "").trim().slice(0, 30) || DEF.citta; });
  fit();
};
setName(q.get("nome"), q.get("citta"));
document.fonts?.ready.then(() => { fit(); if (q.get("s")) { const t = $(q.get("s")); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY, behavior: "instant" }); } });
addEventListener("resize", fit);
// Torna indietro: alla pagina da cui si arriva, altrimenti agli esempi della home.
$("[data-back]")?.addEventListener("click", (e) => { if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); } });
addEventListener("message", (e) => { if (e.source === parent && e.data?.ts === 1) setName(e.data.nome, e.data.citta); });

const box = document.createElement("div");
box.className = "say"; box.setAttribute("role", "status"); document.body.append(box);
const say = (t) => { box.textContent = t; box.classList.add("on"); clearTimeout(box.t); box.t = setTimeout(() => box.classList.remove("on"), 2600); };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-say]"); if (b) { e.preventDefault(); say(b.dataset.say); } });

// Gruppo di pulsanti in cui se ne sceglie uno.
const pick = (sel, fn) => { const b = $$(sel); b.forEach((x) => x.addEventListener("click", () => { b.forEach((y) => y.setAttribute("aria-pressed", String(y === x))); fn(x); })); };
const NS = "http://www.w3.org/2000/svg";
const S = (tag, at, to) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); to?.append(e); return e; };
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

// Le animazioni si fermano quando il sito non si vede, anche dentro un riquadro della home.
// Si fermano anche mentre si scorre la pagina che lo contiene, che così resta fluida.
let tkSeen = true, tkRun = true; const tkWait = [];
const tick = (fn) => { if (tkSeen && tkRun) requestAnimationFrame(fn); else tkWait.push(fn); };
const tkWake = () => { if (tkSeen && tkRun) tkWait.splice(0).forEach((f) => requestAnimationFrame(f)); };
new IntersectionObserver(([e]) => { tkSeen = e.isIntersecting; tkWake(); }).observe(document.body);
addEventListener("message", (e) => { if (e.source === parent && e.data?.ts === 2) { tkRun = !!e.data.go; tkWake(); } });
