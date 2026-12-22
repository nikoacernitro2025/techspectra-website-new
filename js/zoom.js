// Scenes you enter by scrolling. A dark sheet covers the next section and a shape cut in it
// (the "u" of "tu" in the home, an eye of the ghost in Servizi) grows until it fills the screen.
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const DARK = "#04080C", LAMP = "#A5D8F8";

  // from..to: part of the scroll in which the camera moves. build() lays things out and returns the point to enter:
  // {x, y, w, h} in screen pixels, a solid area; paint(g, z, p) draws at scale 1, the camera is already set.
  const scene = (root, from, to, build, paint) => {
    const cv = root.querySelector("canvas"), g = cv.getContext("2d");
    let W = 0, H = 0, d = 1, hole = null, p = 0;
    const draw = () => {
      if (!hole) return;
      const z = cl((p - from) / (to - from));
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      if (z >= 1) return;
      const e = z * z * (3 - 2 * z), max = Math.max(W / hole.w, H / hole.h) * 1.12, s = Math.pow(max, e), k = cl(e * 2.4);
      g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = DARK; g.fillRect(0, 0, W, H);
      g.translate(hole.x + (W / 2 - hole.x) * k, hole.y + (H / 2 - hole.y) * k); g.scale(s, s); g.translate(-hole.x, -hole.y);
      paint(g, z, p); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    };
    const layout = () => { d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); hole = build(g, W, H); draw(); };
    root.addEventListener("scrub", (e) => { p = e.detail; draw(); });
    let last = "";
    window.addEventListener("resize", () => { const k = innerWidth + (innerWidth > 900 ? "x" + innerHeight : ""); if (k !== last) { last = k; layout(); } });
    window.addEventListener("ts-font", layout);
    layout(); root.classList.add("ok");
  };

  const tu = document.querySelector("[data-tu]");
  if (tu) {
    let rows = [], F = 0;
    // The largest solid area with the shape of the screen in the stems of the "u" (row 292 is where they join): it opens evenly, with no dark side.
    const solid = (a) => {
      const S = 520, X = 420, Y = 460, c = document.createElement("canvas"); c.width = X; c.height = Y;
      const k = c.getContext("2d", { willReadFrequently: true }); k.setTransform(1 / a, 0, 0, 1, 0, 0); k.font = `700 ${S}px Ysabeau, sans-serif`; k.fillText("u", 20 * a, 400);
      const D = k.getImageData(0, 0, X, Y).data, m = new Uint16Array(X * Y); let b = 0, bx = 60, by = 200, end = 200;
      for (let y = 1; y < 292; y++) for (let x = 1; x < X; x++) { const i = y * X + x; if (D[i * 4 + 3] > 250) { m[i] = 1 + Math.min(m[i - 1], m[i - X], m[i - X - 1]); if (m[i] > b) { b = m[i]; bx = x - b / 2; by = end = y - b / 2; } else if (m[i] === b && Math.abs(x - b / 2 - bx) < 3) end = y - b / 2; } }
      b = Math.max(b, 8); return { x: ((bx - 20) * a) / S, y: ((by + end) / 2 - 400) / S, w: (b * a) / S, h: b / S };
    };
    const start = () => scene(tu, innerWidth < 700 ? 0.24 : 0.18, 0.97, (g, W, H) => {
      const T = W < 700 ? [["Il", "sito"], ["lavora", "mentre"], ["lavori", "tu"]] : [["Il", "sito", "lavora"], ["mentre", "lavori", "tu"]];
      F = W < 700 ? W * 0.205 : Math.min(W * 0.125, H * 0.27);
      g.font = `700 ${F}px Ysabeau, sans-serif`;
      // The widest line always leaves a margin, whatever font the phone ends up with.
      const wide = Math.max(...T.map((r) => g.measureText(r.join(" ")).width)); F *= Math.min(1, (W * 0.84) / wide); g.font = `700 ${F}px Ysabeau, sans-serif`;
      const sp = F * 0.23, lh = F * 1.02; rows = [];
      T.forEach((r, i) => { const w = r.map((t) => g.measureText(t).width); let x = (W - w.reduce((a, b) => a + b, 0) - sp * (r.length - 1)) / 2; r.forEach((t, k) => { rows.push({ t, x, y: H / 2 + (i - (T.length - 1) / 2) * lh + F * 0.3 }); x += w[k] + sp; }); });
      const t = rows[rows.length - 1], q = solid(W / H), ux = g.measureText("tu").width - g.measureText("u").width;
      return { x: t.x + ux + q.x * F, y: t.y + q.y * F, w: q.w * F, h: q.h * F };
    }, (g, z, p) => {
      g.font = `700 ${F}px Ysabeau, sans-serif`;
      rows.forEach((r, i) => {
        const last = i === rows.length - 1, on = cl((p + 0.06) * 26 - i * 0.9);
        g.globalAlpha = last ? 0.14 + 0.86 * on : (0.14 + 0.86 * on) * (1 - cl((z - 0.01) / 0.13));
        if (g.globalAlpha < 0.01) return;
        g.globalCompositeOperation = last ? "destination-out" : "source-over"; g.fillStyle = "#F6F9FB"; g.fillText(r.t, r.x, r.y);
        if (last && z < 0.45) { g.globalCompositeOperation = "source-over"; g.globalAlpha *= 1 - z / 0.45; g.fillStyle = LAMP; g.fillText(r.t, r.x, r.y); }
      });
    });
    window.addEventListener("load", () => document.fonts?.ready.then(() => window.dispatchEvent(new Event("ts-font"))));
    (document.fonts?.load ? document.fonts.load("700 100px Ysabeau", "tu") : Promise.resolve()).catch(() => {}).then(start);
  }

  const eye = document.querySelector("[data-eye]");
  if (eye) {
    const body = new Path2D("M10 32A20.5 20.5 0 0 1 51 32C51 41.5 52.2 47.6 57.4 52.6C58.8 54 57.9 56 56 56C46.5 56.4 38 54.6 32.6 49.8C28.2 53.6 21.6 56 13.2 56C11.3 56 10 55 10 53.2Z");
    const txt = eye.querySelector(".eye-t"); let k = 1, ox = 0, oy = 0, mx = 0, my = 0;
    scene(eye, 0.04, 0.88, (g, W, H) => {
      const top = txt.offsetTop + txt.offsetHeight, small = W < 700 || H > W, h = small ? Math.min(W < 700 ? 176 : 300, H - top - 50) : Math.max(190, Math.min(H - top - 58, W * 0.62)); k = h / 46;
      ox = W / 2 - 32.4 * k; oy = (small ? top + 40 : H - h - 30) - 11.5 * k;
      return { x: ox + 38.2 * k, y: oy + 27.8 * k, w: 4.8 * k, h: 9 * k };
    }, (g, z) => {
      g.translate(ox, oy); g.scale(k, k); g.fillStyle = LAMP; g.fill(body);
      const q = 1 - cl(z * 3); g.globalCompositeOperation = "destination-out";
      [24.2, 35.8].forEach((x) => { g.beginPath(); g.roundRect(x + mx * q, 21.8 + my * q, 4.8, 12, 2.4); g.fill(); });
      if (z < 0.35) { g.globalCompositeOperation = "source-over"; g.globalAlpha = 1 - z / 0.35; g.fillStyle = "#0D1216"; [24.2, 35.8].forEach((x) => { g.beginPath(); g.roundRect(x + mx * q, 21.8 + my * q, 4.8, 12, 2.4); g.fill(); }); }
    });
    // The ghost follows the pointer until the camera moves.
    eye.addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth - 0.5) * 8; my = (e.clientY / innerHeight - 0.6) * 6; eye.dispatchEvent(new CustomEvent("scrub", { detail: eye._p || 0 })); });
  }
})();
