// I 15 siti d'esempio e il riquadro che ne mostra uno dal vivo, con il nome scritto da chi guarda.
// Usato in home; l'elenco dei siti serve anche a contatti. Nessun dato lascia il browser.
window.TS_SITES = [
  // chiave, mestiere, al plurale, icona, nome d'esempio, cosa si cerca su Google
  ["parrucchiere", "Parrucchiere", "Parrucchieri", "scissors", "Salone Elena", "parrucchiere"],
  ["panificio", "Panificio", "Panifici", "bread", "Forno Valli", "panificio"],
  ["fiorista", "Fiorista", "Fioristi", "flower", "Fiori di Marta", "fiorista"],
  ["officina", "Officina", "Officine", "wrench", "Officina Riva", "gommista"],
  ["trattoria", "Trattoria", "Trattorie", "fork-knife", "Trattoria Nora", "trattoria"],
  ["estetista", "Estetista", "Estetiste", "drop", "Studio Lea", "estetista"],
  ["dentista", "Dentista", "Dentisti", "tooth", "Studio Fumagalli", "dentista"],
  ["falegname", "Falegname", "Falegnami", "hammer", "Legno Vivo", "falegname"],
  ["ottica", "Ottica", "Ottici", "eyeglasses", "Ottica Brera", "ottico"],
  ["pasticceria", "Pasticceria", "Pasticcerie", "cake", "Dolce Ida", "pasticceria"],
  ["palestra", "Palestra", "Palestre", "barbell", "Quota 90", "palestra"],
  ["sartoria", "Sartoria", "Sartorie", "needle", "Sartoria Conti", "sartoria"],
  ["veterinario", "Veterinario", "Veterinari", "paw-print", "Amici Miei", "veterinario"],
  ["fotografo", "Fotografo", "Fotografi", "camera", "Luca Ferri", "fotografo"],
  ["pizzeria", "Pizzeria", "Pizzerie", "pizza", "Da Ciro", "pizzeria"]
].map(([k, uno, piu, icon, nome, cerca]) => ({ k, uno, piu, icon, nome, cerca }));

window.tsLive = (root) => {
  const mk = (cls, w, h, bar) => {
    const el = document.createElement("div");
    el.className = cls;
    el.innerHTML = `${bar ? '<p class="lv-bar"><i class="ph ph-lock-simple"></i>www.sitoesempio.it</p>' : ""}<div class="lv-scr"><iframe title="Anteprima del sito${bar ? "" : " sul telefono"}" tabindex="-1" loading="lazy"></iframe><img alt="" width="640" height="730"></div>`;
    root.append(el);
    const f = el.querySelector("iframe"), scr = el.querySelector(".lv-scr"), img = el.querySelector("img");
    f.style.cssText = `width:${w}px;height:${h}px`;
    new ResizeObserver(() => { f.style.transform = `scale(${scr.clientWidth / w})`; }).observe(scr);
    const o = { el, f, img, k: "" };
    f.addEventListener("load", () => { if (!o.k) return; send(o); clearTimeout(o.t); o.t = setTimeout(() => el.classList.add("ready"), 260); });
    return o;
  };
  const parts = [];
  if (root.dataset.live !== "phone") parts.push(mk("lv-win", 1280, 800, true));
  if (root.dataset.live !== "win") parts.push(mk("lv-ph", 390, 800, false));
  let st = { m: "", nome: "", citta: "" };
  const send = (o) => o.f.contentWindow?.postMessage({ ts: 1, nome: st.nome, citta: st.citta }, "*");
  const load = () => parts.forEach((o) => {
    if (o.k === st.m || !o.el.offsetParent) return; // nascosto: non si scarica
    o.k = st.m;
    o.el.classList.remove("ready"); o.img.src = `assets/esempi/${st.m}.webp`;
    const u = new URL(`esempi/${st.m}.html?` + new URLSearchParams({ e: 1, nome: st.nome, citta: st.citta }), location.href).href;
    try { o.f.contentWindow.location.replace(u); } catch { o.f.src = u; } // replace: il tasto indietro resta pulito
  });
  window.addEventListener("resize", () => { if (st.m) load(); });
  return (next) => {
    st = { ...st, ...next };
    if (st.m) load();
    parts.forEach(send);
  };
};
