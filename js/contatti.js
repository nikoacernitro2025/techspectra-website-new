// Parliamone: five open questions, the site takes shape next to them, at the end the email is written.
// Only the first one needs an answer. Nothing is sent or saved online.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const SITES = window.TS_SITES, KEY = "ts-brief", q = new URLSearchParams(location.search);
  const SIT = [ // key, icon, title, line, what the ghost says, sentence in the email
    ["ho", "storefront", "Ho già un'attività", "e vorrei un sito", "Bene. Raccontami cosa fai, così capisco chi ti deve trovare.", "Ho un'attività e vorrei un sito."],
    ["apro", "key", "Sto per aprire", "e vorrei partire col piede giusto", "Bel momento per farlo: chi ti cerca prima dell'apertura trova già qualcosa.", "Sto per aprire un'attività."],
    ["rifare", "arrows-clockwise", "Ho un sito da rifare", "perché non mi convince più", "Lo guardo prima di risponderti e ti dico cosa terrei.", "Ho già un sito, ma è da rifare."],
    ["idea", "lightbulb", "Per ora è un'idea", "un progetto, un'associazione, un evento", "Va benissimo anche così. Scrivi quello che sai, il resto si trova.", "Per ora è un'idea."]
  ];
  const STY = [["calmo", "Calmo"], ["elegante", "Elegante"], ["caldo", "Caldo"], ["vivace", "Vivace"], ["deciso", "Deciso"], ["moderno", "Moderno"]];
  const AIMS = [
    ["seo", "magnifying-glass", "Farmi trovare su Google"], ["book", "calendar-check", "Prenotazioni"], ["call", "phone", "Chiamate e messaggi"],
    ["show", "images", "Foto dei miei lavori"], ["shop", "shopping-bag", "Ordini e richieste"], ["news", "megaphone", "Novità e orari"], ["lang", "translate", "Più lingue"]
  ];
  let st = { sit: "", fa: "", nome: "", citta: "", url: "", sty: "", aims: [], chi: "", msg: "", m: "" }, step = 0, reached = 0;
  try { const o = JSON.parse(sessionStorage.getItem(KEY) || "{}"); Object.keys(st).forEach((k) => { if (typeof o[k] === typeof st[k] && Array.isArray(o[k]) === Array.isArray(st[k])) st[k] = o[k]; }); } catch {}
  const from = SITES.find((s) => s.k === q.get("m"));
  if (!SITES.some((s) => s.k === st.m)) st.m = "";
  if (from) { st.m = from.k; st.fa = from.uno; st.sit = st.sit || "ho"; }
  if (q.get("nome")) st.nome = q.get("nome").slice(0, 40);
  if (q.get("citta")) st.citta = q.get("citta").slice(0, 30);
  if (q.get("url")) { st.url = q.get("url").slice(0, 120); st.sit = "rifare"; }

  $("[data-sit]").innerHTML = SIT.map(([k, i, t, d]) => `<button type="button" data-k="${k}"><i class="ph ph-${i}"></i><b>${t}</b><span>${d}</span></button>`).join("");
  $("[data-sty]").innerHTML = STY.map(([k, t]) => `<button type="button" data-k="${k}"><span class="ms" data-s="${k}"><span class="ms-hero"><i class="ms-art"></i><span class="ms-n" data-m-n></span></span></span>${t}</button>`).join("") + '<button type="button" class="any" data-k="boh"><i class="ph ph-shuffle"></i>Non lo so, proponi tu</button>';
  $("[data-sty]").insertAdjacentHTML("afterbegin", '<button type="button" class="exb" data-k="esempio" hidden><span class="ms"><img alt="" width="640" height="730"></span>Come l\'esempio</button>');
  $("[data-ex]").innerHTML = SITES.map((s) => `<button type="button" data-k="${s.k}"><span><img src="assets/esempi/${s.k}.webp" alt="" width="640" height="730" loading="lazy" decoding="async"></span>${s.uno}</button>`).join("");
  $("[data-aims]").innerHTML = AIMS.map(([k, i, t]) => `<button type="button" data-k="${k}"><i class="ph ph-${i}"></i>${t}</button>`).join("");
  const ghost = window.tsGhost?.(); if (ghost) $("[data-big-ghost]").append(ghost);
  const ms = $("[data-ms]"), sit = () => SIT.find((s) => s[0] === st.sit), T = (k) => st[k].trim(), site = () => SITES.find((s) => s.k === st.m);

  // The chosen example runs live in the window, with the visitor's name. Any other style shows the small site.
  const msx = $("[data-msx]"), fr = $("iframe", msx); let shown = "";
  const usesEx = () => Boolean(st.m) && (!st.sty || st.sty === "esempio");
  const fitEx = () => { if (msx.hidden || !msx.clientWidth) return; const w = innerWidth < 901 ? 800 : 1280, k = msx.clientWidth / w; fr.style.cssText = `width:${w}px;height:${msx.clientHeight / k}px;transform:scale(${k})`; };
  const tell = () => fr.contentWindow?.postMessage({ ts: 1, nome: st.nome, citta: st.citta }, "*");
  fr.addEventListener("load", tell);

  const mail = () => {
    const L = ["Ciao TechSpectra,", ""];
    L.push((T("chi") ? `sono ${T("chi")}. ` : "") + (sit()?.[5] || "Vorrei un sito."), "");
    if (T("fa")) L.push(`Di cosa mi occupo: ${T("fa")}`);
    if (T("nome")) L.push(`Nome: ${T("nome")}`);
    if (T("citta")) L.push(`Città: ${T("citta")}`);
    if (st.sit === "rifare" && T("url")) L.push(`Il sito di oggi: ${T("url")}`);
    if (site()) L.push(`Esempio da cui partire: ${site().uno.toLowerCase()}`);
    if (st.sty && st.sty !== "esempio") L.push(st.sty === "boh" ? "Stile: proponi tu" : `Stile: ${STY.find((s) => s[0] === st.sty)[1].toLowerCase()}`);
    if (st.aims.length) L.push("", "Mi piacerebbe avere:", ...AIMS.filter((a) => st.aims.includes(a[0])).map((a) => `- ${a[2]}`));
    if (T("msg")) L.push("", T("msg"));
    L.push("", "Mi prepari una demo?"); if (T("chi")) L.push("", T("chi"));
    return { subject: T("nome") ? `Demo del sito per ${T("nome")}` : "Vorrei una demo del mio sito", body: L.join("\n") };
  };
  const press = (box, on) => $$("button", $(box)).forEach((b) => b.setAttribute("aria-pressed", String(on(b.dataset.k))));
  const filled = () => [st.sit, T("fa") || T("nome") || st.m, st.sty || st.m, st.aims.length || T("msg"), true][step];
  const paint = () => {
    press("[data-sit]", (k) => k === st.sit); press("[data-sty]", (k) => k === (st.sty || (st.m ? "esempio" : ""))); press("[data-ex]", (k) => k === st.m);
    const ex = $(".exb"); ex.hidden = !st.m; if (st.m) $("img", ex).src = `assets/esempi/${st.m}.webp`;
    const live = usesEx(); msx.hidden = !live; ms.hidden = live;
    if (live) { if (shown !== st.m) { shown = st.m; fr.src = `esempi/${st.m}.html?` + new URLSearchParams({ e: 1, nome: st.nome, citta: st.citta }); } else tell(); fitEx(); }
    const add = step === 3 ? AIMS.filter((a) => st.aims.includes(a[0])) : []; const box = $("[data-add]"), have = [...box.children].map((e) => e.dataset.k);
    [...box.children].forEach((e) => { if (!add.some((a) => a[0] === e.dataset.k)) e.remove(); }); add.forEach(([k, i, t]) => { if (!have.includes(k)) box.insertAdjacentHTML("beforeend", `<b data-k="${k}"><i class="ph ph-${i}"></i>${t}</b>`); }); press("[data-aims]", (k) => st.aims.includes(k));
    if (sit()) $("[data-say-g]").textContent = sit()[4];
    $("[data-t1]").textContent = { apro: "Cosa stai per aprire?", idea: "Raccontami l'idea" }[st.sit] || "Parlami di te";
    $("[data-l1]").textContent = { apro: "Di cosa si occuperà?", idea: "Di cosa si tratta?" }[st.sit] || "Di cosa ti occupi?";
    $("[data-url-row]").hidden = st.sit !== "rifare";
    $$("[data-m-n]").forEach((e) => { e.textContent = T("nome") || "Il tuo nome"; });
    const fa = T("fa"); $("[data-m-p]").textContent = (fa ? fa[0].toUpperCase() + fa.slice(1) : "Quello che fai, detto bene") + (T("citta") ? `, ${T("citta")}` : "");
    $("[data-m-c]").textContent = T("citta") ? `Siamo a ${T("citta")}` : "Dove trovarci";
    ms.dataset.s = st.sty && st.sty !== "boh" ? st.sty : "calmo";
    $$("[data-b]", ms).forEach((e) => e.classList.toggle("on", st.aims.includes(e.dataset.b)));
    const n = $(".ms-n", ms); n.style.fontSize = ""; for (let i = 0; i < 14 && n.clientWidth && n.scrollWidth > n.clientWidth + 1; i++) n.style.fontSize = parseFloat(getComputedStyle(n).fontSize) * 0.92 + "px";
    const m = mail(); $("[data-subj]").textContent = m.subject; $("[data-body]").textContent = m.body; $("[data-send]").href = window.tsMailto(m.subject, m.body);
    const skip = step > 0 && step < 4 && !filled();
    $("[data-skip]").hidden = !skip; $("[data-next]").style.display = step === 4 || skip || (step === 0 && !st.sit) ? "none" : "";
    try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  };
  const show = (n, focus = true) => {
    $(".path-l").style.setProperty("--dir", n >= step ? 1 : -1); step = n; $(".path").dataset.step = n; reached = Math.max(reached, n);
    $$(".stp").forEach((e, i) => e.classList.toggle("on", i === n));
    $$(".pg-steps button").forEach((b, i) => { b.classList.toggle("done", i < n); b.disabled = i > reached; i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
    $$(".view").forEach((e, i) => e.classList.toggle("on", i === (n === 0 ? 0 : n === 4 ? 2 : 1)));
    $("[data-back]").hidden = n === 0; $("[data-send]").hidden = n !== 4;
    paint();
    if (focus) { window.scrollTo({ top: 0, behavior: "instant" }); $(".stp.on h1, .stp.on h2").focus({ preventScroll: true }); }
  };
  const next = () => { if (step < 4 && (step || st.sit)) show(step + 1); };
  const on = (box, fn) => $(box).addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { fn(b.dataset.k); paint(); } });
  let t = 0;
  on("[data-sit]", (k) => { st.sit = k; ghost?.classList.add("bu"); setTimeout(() => ghost?.classList.remove("bu"), 420); });
  on("[data-sty]", (k) => { st.sty = k; });
  on("[data-ex]", (k) => {
    const was = site()?.uno; st.m = st.m === k ? "" : k; if (st.sty === "esempio" && !st.m) st.sty = "";
    if (!T("fa") || T("fa") === was) { st.fa = site()?.uno || ""; $('[data-f="fa"]').value = st.fa; }
  });
  on("[data-aims]", (k) => { st.aims = st.aims.includes(k) ? st.aims.filter((x) => x !== k) : [...st.aims, k]; });
  $$("[data-f]").forEach((i) => { i.value = st[i.dataset.f] || ""; i.addEventListener("input", () => { st[i.dataset.f] = i.value; paint(); }); });
  $("form.path-l").addEventListener("submit", (e) => { e.preventDefault(); next(); });
  $("[data-skip]").addEventListener("click", next);
  $("[data-back]").addEventListener("click", () => show(step - 1));
  $$(".pg-steps button").forEach((b, i) => b.addEventListener("click", () => { if (i <= reached) show(i); }));
  $("[data-send]").addEventListener("click", () => { $("[data-sent]").hidden = false; });
  $("[data-copy]").addEventListener("click", async () => {
    const m = mail();
    try { await navigator.clipboard.writeText(`A: techspectrapc@gmail.com\nOggetto: ${m.subject}\n\n${m.body}`); window.tsToast("Testo copiato"); } catch { window.tsToast("Copia non riuscita: seleziona il testo a mano"); }
  });
  const start = from || q.get("url") ? 1 : 0; reached = start;
  show(start, false);
  document.fonts?.ready.then(paint); window.addEventListener("resize", paint);
})();
