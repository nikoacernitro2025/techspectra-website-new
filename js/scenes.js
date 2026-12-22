// Homepage: the "tu" that opens the page, the live site with the visitor's name, results, before and after, the wheel of examples.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // Runs on/off only while the element is on screen and the tab is visible.
  const whileSeen = (el, on, off) => {
    let seen = false, live = false;
    const sync = () => { const now = seen && !document.hidden; if (now === live) return; live = now; (now ? on : off)(); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { rootMargin: "80px" }).observe(el);
    document.addEventListener("visibilitychange", sync);
  };
  const once = (el, fn, threshold = 0.35) => el && new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold }).observe(el);

  /* ---------- 1. The wall leans towards the pointer ---------- */
  const wall = $("[data-wall]");
  if (wall && !reduce && matchMedia("(hover:hover)").matches) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    wall.parentElement.addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });
    const go = () => { x += (tx - x) * 0.05; y += (ty - y) * 0.05; wall.style.setProperty("--mx", x.toFixed(4)); wall.style.setProperty("--my", y.toFixed(4)); raf = requestAnimationFrame(go); };
    whileSeen(wall, () => { raf = requestAnimationFrame(go); }, () => cancelAnimationFrame(raf));
  }

  /* ---------- 3. Your name, your site ---------- */
  const mine = $("[data-mine]");
  if (mine) {
    const set = window.tsLive($("[data-live]", mine)), nome = $("[data-nome]", mine), citta = $("[data-citta]", mine), chips = $("[data-chips]", mine), go = $("[data-go]", mine), open = $("[data-open]", mine);
    const SITES = window.TS_SITES;
    chips.innerHTML = SITES.map((s) => `<button type="button" aria-pressed="false" data-k="${s.k}"><i class="ph ph-${s.icon}"></i>${s.uno}</button>`).join("");
    let k = "parrucchiere", touched = false, timer = 0, shown = "";
    const push = () => {
      const n = touched ? nome.value : shown, q = new URLSearchParams({ m: k, nome: touched ? nome.value.trim() : "", citta: citta.value.trim() });
      set({ m: k, nome: n, citta: citta.value });
      go.href = "contatti.html?" + q; q.delete("m"); open.href = `esempi/${k}.html?` + q;
      $$("button", chips).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
    };
    const stop = () => { if (touched) return; touched = true; clearTimeout(timer); nome.placeholder = "Salone Elena"; };
    chips.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; stop(); k = b.dataset.k; push(); });
    [nome, citta].forEach((i) => { i.addEventListener("focus", stop); i.addEventListener("input", () => { stop(); push(); }); });
    $("form", mine).addEventListener("submit", (e) => { e.preventDefault(); document.activeElement?.blur(); });
    // Until someone writes, the field types by itself and the site follows.
    const DEMO = ["parrucchiere", "trattoria", "officina", "veterinario", "pasticceria", "ottica", "pizzeria"];
    let d = 0, i = 0, first = true;
    const type = () => {
      const s = SITES.find((x) => x.k === DEMO[d % DEMO.length]);
      if (i === 0) { k = s.k; shown = ""; if (!first) push(); }
      i++; shown = s.nome.slice(0, i); nome.placeholder = shown; push(); first = false;
      if (i < s.nome.length) timer = setTimeout(type, 95); else { i = 0; d++; timer = setTimeout(type, 4200); }
    };
    // The first site is loaded before the visitor gets there, so the scene that opens it stays smooth.
    if (!reduce) { const pre = () => setTimeout(() => { if (!touched && !shown) push(); }, 900); if (document.readyState === "complete") pre(); else addEventListener("load", pre); }
    if (reduce) { shown = "Salone Elena"; once(mine, push, 0.05); }
    else whileSeen($("[data-live]", mine), () => { if (touched) push(); else { i = 0; clearTimeout(timer); type(); } }, () => clearTimeout(timer));
  }

  /* ---------- 4. Numbers count up once ---------- */
  $$("[data-count]").forEach((el) => {
    if (reduce) return;
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), a = el.dataset.from ? +el.dataset.from : 0, end = el.textContent, suf = el.dataset.suf || "";
    el.setAttribute("aria-label", end);
    once(el, () => { const t0 = performance.now(), run = (n) => { const q = cl((n - t0) / 1500), e = 1 - Math.pow(1 - q, 4); el.textContent = q < 1 ? (a + (to - a) * e).toFixed(dec).replace(".", ",") + suf : end; if (q < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }, 0.6);
  });

  /* ---------- 5. Before and after on Google: the search is typed, then it is the visitor's ---------- */
  const ba = $("[data-ba]");
  if (ba) {
    const btns = $$("[data-to]", ba), note = $("[data-ba-note]", ba), q = $("[data-ba-q]", ba), full = q.textContent;
    const NOTE = { prima: "Hair&Barber Revolution non compariva.", dopo: "Primo nell'elenco delle attività." };
    let touched = false;
    const set = (s) => { ba.dataset.state = s; note.textContent = NOTE[s]; btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.to === s))); };
    btns.forEach((b) => b.addEventListener("click", () => { touched = true; q.textContent = full; set(b.dataset.to); }));
    if (!reduce) {
      set("prima"); ba.classList.add("wait");
      once(ba, () => {
        let i = 0;
        const type = () => { if (touched) return ba.classList.remove("wait"); q.textContent = full.slice(0, ++i); if (i < full.length) return setTimeout(type, 42); ba.classList.remove("wait"); setTimeout(() => { if (!touched) set("dopo"); }, 1700); };
        type();
      });
    }
  }

  /* ---------- 6. What a good site does: scrolling moves a real site through four points ---------- */
  const good = $("[data-good]");
  if (good) {
    const pts = $$("[data-pt]", good), txt = $$(".gd-t>p", good), words = $$(".gd-w>b", good), outs = $$(".gd-o>b", good), time = $("[data-time]", good);
    const VIEW = [{}, { y: 346, h: 212 }, { y: 576, h: 138 }, { y: 736, h: 70, go: 240 }]; // px in the 390-wide shot
    let on = -1, raf = 0;
    const show = (i) => {
      if (i === on) return; on = i; good.dataset.on = i;
      pts.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); [txt, words, outs].forEach((a) => a.forEach((e, k) => { e.classList.toggle("on", k === i); e.classList.toggle("past", k < i); }));
      const v = VIEW[i]; good.style.setProperty("--go", v.go || 0);
      if (v.y) { good.style.setProperty("--y", v.y); good.style.setProperty("--h", v.h); }
      cancelAnimationFrame(raf); good.classList.remove("run");
      if (i === 0 && !reduce) {
        void good.offsetWidth; good.classList.add("run"); const t0 = performance.now();
        const tick = (now) => { const s = cl((now - t0) / 1000, 0, 0.7); time.textContent = s.toFixed(1).replace(".", ",") + " s"; if (s < 0.7) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
      } else time.textContent = "0,7 s";
    };
    good.addEventListener("scrub", (e) => { if (reduce) return; const x = Math.min(3.999, e.detail * 4), i = Math.floor(x); show(i); pts.forEach((b, k) => b.style.setProperty("--f", k < i ? 1 : k === i ? (x - i).toFixed(3) : 0)); });
    pts.forEach((b, i) => b.addEventListener("click", () => { if (reduce) return show(i); window.scrollTo({ top: good.offsetTop + ((i + 0.4) / 4) * (good.offsetHeight - innerHeight), behavior: "smooth" }); }));
    show(0);
  }

  /* ---------- 7. The wheel of examples: turns by itself, or by dragging ---------- */
  const fan = $("[data-fan]");
  if (fan) {
    fan.innerHTML = window.TS_SITES.map((s) => `<a href="esempi/${s.k}.html" draggable="false" aria-label="Apri il sito d'esempio: ${s.uno}"><img src="assets/esempi/${s.k}.webp" alt="" width="640" height="730" loading="lazy" decoding="async" draggable="false"><b>${s.uno}</b></a>`).join("");
    const cards = $$("a", fan), N = cards.length, STEP = 360 / N;
    let rot = 0, vel = -0.045, raf = 0, drag = null, moved = 0, R = 0, hold = false;
    const place = () => cards.forEach((c, i) => {
      let a = (i * STEP + rot) % 360; if (a > 180) a -= 360; if (a < -180) a += 360;
      const off = Math.abs(a) > 78; c.style.visibility = off ? "hidden" : "visible";
      if (!off) { c.style.transform = `rotate(${a.toFixed(2)}deg) translateY(${-R}px)`; c.style.zIndex = 100 - Math.round(Math.abs(a)); }
    });
    const size = () => { R = cards[0].offsetWidth * 2.72; fan.style.setProperty("--rad", R + "px"); place(); };
    size(); window.addEventListener("resize", size);
    const spin = () => { raf = requestAnimationFrame(spin); if (drag === null) { vel += ((hold ? 0 : -0.045) - vel) * 0.04; rot += vel; } place(); };
    if (!reduce) whileSeen(fan, spin, () => cancelAnimationFrame(raf));
    fan.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") hold = !!e.target.closest("a"); });
    fan.addEventListener("pointerleave", () => { hold = false; });
    fan.addEventListener("focusin", (e) => { const i = cards.indexOf(e.target.closest("a")); if (i >= 0 && e.target.matches(":focus-visible")) { rot = -i * STEP; hold = true; place(); } });
    fan.addEventListener("focusout", () => { hold = false; });
    fan.addEventListener("pointerdown", (e) => { drag = e.clientX; moved = 0; });
    window.addEventListener("pointermove", (e) => { if (drag === null) return; const d = e.clientX - drag; moved += Math.abs(d); vel = (d / R) * 57.3; rot += vel; drag = e.clientX; if (reduce) place(); });
    ["pointerup", "pointercancel"].forEach((n) => window.addEventListener(n, () => { drag = null; }));
    fan.addEventListener("click", (e) => { if (moved > 8) e.preventDefault(); });
  }

  /* ---------- 8. The search: the first result is always one of the example sites ---------- */
  const gg = $("[data-gg]");
  if (gg) {
    const S = [ // search, site, its name, line under it, the one below
      ["pizzeria aperta stasera", "pizzeria", "Pummarò", "Pizzeria con forno a legna, aperta tutte le sere fino alle 23:30", "Un'altra pizzeria"],
      ["fiorista consegna oggi", "fiorista", "Fiordaliso", "Fiori di stagione, consegna in giornata se ordini entro mezzogiorno", "Un altro fiorista"],
      ["dentista per bambini", "dentista", "Studio Arcata", "La prima visita dei bambini serve solo a prendere confidenza", "Un altro dentista"],
      ["gommista vicino a me", "officina", "Brambati", "Officina e gommista, aperta anche il sabato mattina", "Un altro gommista"],
      ["parrucchiere giovedì pomeriggio", "parrucchiere", "Ciocca", "Taglio, colore e barba. Scegli l'orario e prenota dal sito", "Un altro parrucchiere"]
    ];
    const q = $("[data-gg-q]", gg), box = $("[data-gg-c]", gg);
    box.innerHTML = S.map((s, i) => `<button type="button" data-i="${i}">${s[0]}</button>`).join("");
    const btns = $$("button", box); let n = 0, own = false, timer = 0;
    const res = (i) => {
      const [, k, name, d, other] = S[i];
      $("[data-gg-a]", gg).href = `esempi/${k}.html`; $("[data-gg-i]", gg).src = `assets/esempi/${k}.webp`; $("[data-gg-n]", gg).textContent = name; $("[data-gg-d]", gg).textContent = d; $("[data-gg-o]", gg).textContent = other;
      gg.classList.remove("wait");
    };
    const run = (i) => {
      clearTimeout(timer); n = i; btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      if (reduce) { q.textContent = S[i][0]; return res(i); }
      gg.classList.add("wait"); let c = 0;
      const type = () => { q.textContent = S[i][0].slice(0, ++c); if (c < S[i][0].length) { timer = setTimeout(type, 46); return; } timer = setTimeout(() => { res(i); if (!own) timer = setTimeout(() => run((i + 1) % S.length), 4600); }, 320); };
      timer = setTimeout(type, 200);
    };
    btns.forEach((b, i) => b.addEventListener("click", () => { own = true; run(i); }));
    btns[0].setAttribute("aria-pressed", "true");
    if (!reduce) whileSeen(gg, () => { if (!own) run(n); }, () => { clearTimeout(timer); q.textContent = S[n][0]; res(n); });
  }

  /* ---------- 8b. Gift vouchers: written, managed, turned into a new customer ---------- */
  const bv = $("[data-bv]");
  if (bv) {
    const T = [["[data-bv-a]", "Taglio e piega", 0, 0.24], ["[data-bv-b]", "Giulia", 0.24, 0.36], ["[data-bv-c]", "Marta", 0.36, 0.46], ["[data-bv-d]", "Buon compleanno, te lo meriti!", 0.56, 0.9]].map(([s, t, a, b]) => [$(s, bv), t, a, b]);
    const ps = $$(".bv-p>p", bv), dots = $$(".bv-d>i", bv), st = $("[data-bv-s]", bv), stars = $$(".bv-st>i", bv), ST = ["Richiesto", "Consegnato", "Usato"];
    const paint = (p) => {
      const x = Math.min(2.999, p * 3), s = Math.floor(x), f = x - s;
      if (bv.dataset.on !== String(s)) bv.dataset.on = s;
      ps.forEach((e, i) => { e.classList.toggle("on", i === s); e.classList.toggle("past", i < s); }); dots.forEach((e, i) => e.style.setProperty("--f", i < s ? 1 : i === s ? f.toFixed(3) : 0));
      T.forEach(([e, t, a, b]) => { const n = s ? t.length : Math.round(cl((f - a) / (b - a)) * t.length); if (e._n !== n) { e._n = n; e.textContent = t.slice(0, n); } });
      bv.classList.toggle("flip", s === 0 && f > 0.5);
      const k = s === 0 ? 0 : s === 2 ? 2 : Math.min(2, Math.floor(cl((f - 0.12) / 0.7) * 2.99)); if (st._k !== k) { st._k = k; st.textContent = ST[k]; st.className = "k" + k; }
      stars.forEach((e, i) => e.classList.toggle("on", s === 2 && f > 0.1 + i * 0.1));
    };
    bv.addEventListener("scrub", (e) => paint(reduce ? 1 : e.detail)); paint(reduce ? 1 : 0);
  }

  /* ---------- 9. The race: how long the visitor's site takes to answer, against one of mine ----------
     Straight from the visitor's device to the two servers, first contact, as for a new customer. A second try would find the connection open, so times are kept. */
  const vel = $("[data-vel]");
  if (vel) {
    const f = $("form", vel), inp = $("input", vel), err = $(".vel-e", vel), txt = $("[data-v-t]", vel), acts = $("[data-v-b]", vel), idle = txt.innerHTML;
    const lane = (k) => { const e = $(`[data-l="${k}"]`, vel); return { e, out: $("output", e), run: $(".rnr", e) }; }, you = lane("you"), me = lane("me");
    const gh = window.tsGhost(); gh.tabIndex = -1; $("[data-run-ghost]", vel).append(gh);
    const fmt = (ms) => (ms / 1000).toFixed(2).replace(".", ",") + " s";
    const one = async (u) => { const t0 = performance.now(); await fetch(`${u}${u.includes("?") ? "&" : "?"}ts=${Date.now()}`, { mode: "no-cors", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined }); return performance.now() - t0; };
    const seen = new Map(), first = async (u) => { if (!seen.has(u)) seen.set(u, await one(u)); return seen.get(u); };
    // With and without www: many sites answer on one of the two only.
    const reach = async (u) => { const alt = new URL(u); alt.hostname = /^www./.test(u.hostname) ? u.hostname.slice(4) : "www." + u.hostname; for (const x of [u, alt]) { try { return await first(x.origin + x.pathname); } catch {} } return null; };
    // Some sites exist but refuse to be opened by other pages: Google's public DNS tells the two cases apart.
    const exists = async (h) => { try { const d = await (await fetch("https://dns.google/resolve?type=A&name=" + encodeURIComponent(h), { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined })).json(); return d.Status === 0 && Boolean(d.Answer); } catch { return null; } };
    const url = (raw) => { let v = raw.trim().replace(/\s+/g, ""); if (!v) return null; if (!/^https?:\/\//i.test(v)) v = "https://" + v; try { const u = new URL(v); return /^[^.]+(\.[^.]+)+$/.test(u.hostname) ? u : null; } catch { return null; } };
    const bad = (t) => { err.textContent = t; err.hidden = !t; inp.setAttribute("aria-invalid", String(Boolean(t))); };
    const go = (l, ms, slow) => new Promise((done) => {
      const dur = reduce ? 1 : Math.max(500, (ms / slow) * 3200), t0 = performance.now();
      l.run.style.transition = "none"; l.run.style.left = "0%"; void l.run.offsetWidth; l.run.style.transition = `left ${dur}ms linear`; l.run.style.left = "calc(100% - 74px)";
      const tick = (now) => { const k = cl((now - t0) / dur); l.out.textContent = fmt(ms * k); if (k < 1) requestAnimationFrame(tick); else { l.e.classList.add("fin"); done(); } }; requestAnimationFrame(tick);
    });
    let busy = false;
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); if (busy) return;
      const u = url(inp.value); if (!u) { bad("Scrivi un indirizzo, per esempio sitoesempio.it"); inp.focus(); return; }
      bad(""); busy = true; vel.classList.add("busy"); acts.hidden = true; const host = u.hostname.replace(/^www\./, "");
      [you, me].forEach((l) => { l.e.classList.remove("fin"); l.run.style.transition = "none"; l.run.style.left = "0%"; l.out.textContent = "..."; });
      $("[data-l-n]", vel).textContent = host; txt.textContent = "Apro i due siti come farebbe chi ci arriva per la prima volta.";
      const [a, b] = await Promise.all([reach(u), first("https://hairbarberrevolution.it/").catch(() => null)]);
      const there = a === null ? await exists(u.hostname) : true;
      busy = false; vel.classList.remove("busy");
      $("[data-v-go]", vel).href = "contatti.html?url=" + encodeURIComponent(host); $("[data-v-g]", vel).href = "https://pagespeed.web.dev/analysis?url=" + encodeURIComponent(u.origin + u.pathname);
      if (a === null && there !== false) {
        you.out.textContent = "protetto"; if (b !== null) await go(me, b, b); else me.out.textContent = "-";
        txt.textContent = there ? `${host} esiste, ma non si lascia misurare da altre pagine: lo fanno molti siti, per sicurezza. Con il test completo di Google il risultato arriva lo stesso.` : `Da qui non riesco a misurare ${host}. Prova con il test completo di Google.`;
        acts.hidden = false; return;
      }
      if (a === null) { [you, me].forEach((l) => { l.out.textContent = "-"; }); txt.innerHTML = idle; bad(`Non trovo nessun sito all'indirizzo ${host}. Controlla di averlo scritto bene.`); return; }
      const slow = Math.max(a, b || 0); await Promise.all([go(you, a, slow), b === null ? (me.out.textContent = "non risponde") : go(me, b, slow)]);
      const say = a <= 800 ? "È un tempo buono: se il sito ti sembra lento, il problema è in quello che carica dopo." : a <= 1800 ? "Si può fare meglio: Google consiglia di stare sotto 0,8 secondi." : "È tanto: prima ancora di vedere qualcosa, chi ti cerca ha già aspettato.";
      txt.textContent = `${host} inizia ad arrivare dopo ${fmt(a).replace(" s", " secondi")}. ${say}`;
      acts.hidden = false;
    });
    inp.addEventListener("input", () => bad(""));
  }
})();
