// Servizi: every service is a full-screen sheet that covers the previous one, with an example that really works.
(() => {
  const root = document.querySelector("[data-svs]");
  if (!root) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sheets = [...root.querySelectorAll(".sv")];
  root.querySelectorAll(".stage-s").forEach((box) => new ResizeObserver(() => box.querySelectorAll("iframe").forEach((f) => { f.style.transform = `scale(${box.clientWidth / 1280})`; })).observe(box));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    e.target.querySelectorAll("iframe[data-src]").forEach((f) => { f.src = f.dataset.src; f.removeAttribute("data-src"); });
  }), { rootMargin: "900px 0px" });
  // One at a time while the visitor reads the opening, so nothing loads in the middle of a scroll. The observer is the fallback.
  sheets.forEach((s) => io.observe(s));
  const next = () => { const f = root.querySelector("iframe[data-src]"); if (!f) return; f.addEventListener("load", () => setTimeout(next, 120), { once: true }); f.src = f.dataset.src; f.removeAttribute("data-src"); };
  if (document.readyState === "complete") setTimeout(next, 500); else addEventListener("load", () => setTimeout(next, 500));

  const c = root.querySelector(".cmp"), r = c.querySelector("input");
  let own = false;
  r.addEventListener("input", () => { own = true; c.style.setProperty("--x", r.value + "%"); });

  if (reduce) return;
  // The sheet underneath steps back while the next one comes up; the old site is uncovered by scrolling.
  let raf = 0;
  const paint = () => {
    raf = 0; const vh = innerHeight;
    sheets.forEach((s, i) => {
      const n = sheets[i + 1]?.getBoundingClientRect().top ?? vh * 2, q = Math.min(1, Math.max(0, 1 - n / vh));
      if (s._q !== q) { s._q = q; s.style.setProperty("--q", q.toFixed(3)); }
    });
    if (!own) { const t = c.getBoundingClientRect().top / vh, x = Math.round(Math.min(92, Math.max(38, 38 + t * 60))); c.style.setProperty("--x", x + "%"); r.value = x; }
  };
  addEventListener("scroll", () => { raf = raf || requestAnimationFrame(paint); }, { passive: true }); paint();
})();
