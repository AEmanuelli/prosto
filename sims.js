/* sims.js — simulations interactives (chaîne de Markov, processus de Poisson, arrêt de Doob). */
(function () {
  "use strict";
  const H = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "html") e.innerHTML = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach((k) => k != null && e.append(k.nodeType ? k : document.createTextNode(k))); return e; };
  const K = (t) => (window.katex ? katex.renderToString(t, { throwOnError: false }) : t);
  const fmtp = (x) => (Math.round(x * 1000) / 1000).toString().replace(".", ",");
  function canvas(holder, h) {
    const c = H("canvas"); holder.append(c);
    const fit = () => { const w = c.clientWidth || 340, r = window.devicePixelRatio || 1; c.width = w * r; c.height = h * r; c.style.height = h + "px"; const g = c.getContext("2d"); g.setTransform(r, 0, 0, r, 0, 0); return { g, w, h }; };
    return { c, fit };
  }
  // ---------------------------------------------------------------- Chaîne de Markov
  const PRESETS = {
    aperiodique: { nom: "irréductible, apériodique", P: [[0.5, 0.5, 0], [0.25, 0.5, 0.25], [0, 1 / 3, 2 / 3]], pi: [2 / 9, 4 / 9, 1 / 3] },
    periodique: { nom: "irréductible, période 2", P: [[0, 1, 0, 0], [0.5, 0, 0.5, 0], [0, 0.5, 0, 0.5], [0, 0, 1, 0]], pi: [1 / 6, 1 / 3, 1 / 3, 1 / 6] },
    reductible: { nom: "réductible : 1 transitoire, deux classes closes", P: [[0, 0.5, 0.5, 0, 0], [0, 0.5, 0.5, 0, 0], [0, 1, 0, 0, 0], [0.5, 0, 0, 0, 0.5], [0, 0, 0, 0, 1]], pi: null },
  };
  function markov(holder, params) {
    let key = params.preset || "aperiodique", P, n, x, t, visits, law, timer = null;
    const sel = H("select", { class: "ans", onchange: (e) => { key = e.target.value; reset(); } });
    Object.entries(PRESETS).forEach(([k, v]) => { const o = H("option", { value: k }, v.nom); if (k === key) o.selected = true; sel.append(o); });
    if (!params.fixe) holder.append(sel);
    const cv = canvas(holder, 230);
    const info = H("div", { class: "small" }); holder.append(info);
    const bars = canvas(holder, 150);
    const row = H("div", { class: "row" }); holder.append(row);
    const bStep = H("button", { class: "btn sec", onclick: () => { stepN(1); draw(); } }, "1 pas");
    const bRun = H("button", { class: "btn", onclick: () => { if (timer) { clearInterval(timer); timer = null; bRun.textContent = "Lancer"; } else { timer = setInterval(() => { if (!holder.isConnected) { clearInterval(timer); return; } stepN(1); draw(); }, 160); bRun.textContent = "Pause"; } } }, "Lancer");
    const bFast = H("button", { class: "btn sec", onclick: () => { stepN(500); draw(); } }, "+500 pas");
    const bReset = H("button", { class: "btn ghost", onclick: () => reset() }, "Réinitialiser");
    row.append(bStep, bRun, bFast, bReset);
    function reset() { const pr = PRESETS[key]; P = pr.P; n = P.length; x = 0; t = 0; visits = new Array(n).fill(0); visits[0] = 1; law = new Array(n).fill(0); law[0] = 1; draw(); }
    function stepN(k) { for (let s = 0; s < k; s++) { let u = Math.random(), y = 0; while (y < n - 1 && u >= P[x][y]) { u -= P[x][y]; y++; } x = y; t++; visits[x]++; const nl = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) nl[j] += law[i] * P[i][j]; law = nl; } }
    function draw() {
      const { g, w, h } = cv.fit(); g.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36, pos = [...Array(n)].map((_, i) => [cx + R * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / n), cy + R * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / n)]);
      g.font = "11px sans-serif"; g.lineWidth = 1.2;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (P[i][j] > 0) {
        g.strokeStyle = "#9aa3b5"; g.fillStyle = "#555";
        if (i === j) { g.beginPath(); const [a, b] = pos[i], dx = a - cx, dy = b - cy, L = Math.hypot(dx, dy) || 1; g.arc(a + 22 * dx / L, b + 22 * dy / L, 11, 0, 7); g.stroke(); g.fillText(fmtp(P[i][j]), a + 40 * dx / L - 8, b + 40 * dy / L + 4); continue; }
        const [a, b] = pos[i], [c, d] = pos[j], mx = (a + c) / 2 + (d - b) * 0.15, my = (b + d) / 2 - (c - a) * 0.15;
        g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(mx, my, c, d); g.stroke();
        const tx = 0.25 * a + 0.5 * mx + 0.25 * c, ty = 0.25 * b + 0.5 * my + 0.25 * d; // flèche au milieu
        const ang = Math.atan2(d - b, c - a); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - 7 * Math.cos(ang - 0.4), ty - 7 * Math.sin(ang - 0.4)); g.lineTo(tx - 7 * Math.cos(ang + 0.4), ty - 7 * Math.sin(ang + 0.4)); g.fill();
        g.fillText(fmtp(P[i][j]), tx + 4, ty - 4);
      }
      for (let i = 0; i < n; i++) { g.beginPath(); g.arc(pos[i][0], pos[i][1], 15, 0, 7); g.fillStyle = i === x ? "#2a56c6" : "#fff"; g.fill(); g.strokeStyle = "#2a56c6"; g.lineWidth = 2; g.stroke(); g.fillStyle = i === x ? "#fff" : "#1c2230"; g.font = "bold 13px sans-serif"; g.fillText(String(i + 1), pos[i][0] - 4, pos[i][1] + 5); g.font = "11px sans-serif"; g.lineWidth = 1.2; }
      // barres : fréquence de visite (bleu), loi de X_n (orange), loi invariante (trait)
      const B = bars.fit(), gb = B.g; gb.clearRect(0, 0, B.w, B.h);
      const pi = PRESETS[key].pi, bw = B.w / n;
      for (let i = 0; i < n; i++) {
        const f = visits[i] / (t + 1), l = law[i], x0 = i * bw + bw * 0.15, hh = B.h - 22;
        gb.fillStyle = "#9db3ea"; gb.fillRect(x0, B.h - 18 - f * hh, bw * 0.32, f * hh);
        gb.fillStyle = "#e3a341"; gb.fillRect(x0 + bw * 0.36, B.h - 18 - l * hh, bw * 0.32, l * hh);
        if (pi) { gb.strokeStyle = "#1c2230"; gb.lineWidth = 2; gb.beginPath(); gb.moveTo(x0 - 3, B.h - 18 - pi[i] * hh); gb.lineTo(x0 + bw * 0.71, B.h - 18 - pi[i] * hh); gb.stroke(); }
        gb.fillStyle = "#1c2230"; gb.font = "12px sans-serif"; gb.fillText("état " + (i + 1), x0, B.h - 4);
      }
      info.innerHTML = `n = ${t}. <span style="color:#6d8ad8">■</span> fraction du temps passé dans chaque état depuis le départ ; <span style="color:#d0902b">■</span> loi exacte de ${K("X_n")} sachant ${K("X_0=1")}` + (PRESETS[key].pi ? ` ; trait noir : loi invariante ${K("\\mu")}.` : ".");
    }
    reset();
  }
  // ---------------------------------------------------------------- Processus de Poisson
  function poisson(holder, params) {
    let lam = params.lambda || 1, p = params.p == null ? 0.4 : params.p, T = 20, arr = [];
    const ctl = H("div", { class: "small" });
    const sl = H("input", { type: "range", min: "0.2", max: "3", step: "0.1", value: String(lam), style: "width:100%" });
    const sp = H("input", { type: "range", min: "0", max: "1", step: "0.05", value: String(p), style: "width:100%" });
    const lab = H("div", { class: "small" }); ctl.append(lab, sl, H("div", { class: "small" }, "proportion p de tops marqués (amincissement)"), sp); holder.append(ctl);
    const cv = canvas(holder, 170); const out = H("div", { class: "small" }); holder.append(out);
    const row = H("div", { class: "row" }); holder.append(row);
    row.append(H("button", { class: "btn", onclick: () => { gen(); draw(); } }, "Nouvelle trajectoire"));
    row.append(H("button", { class: "btn sec", onclick: () => inspect() }, "Paradoxe de l'autobus"));
    const res = H("div", { class: "small" }); holder.append(res);
    sl.oninput = () => { lam = +sl.value; gen(); draw(); }; sp.oninput = () => { p = +sp.value; gen(); draw(); };
    const expo = (l) => -Math.log(1 - Math.random()) / l;
    function gen() { arr = []; let s = expo(lam); while (s < T) { arr.push({ t: s, m: Math.random() < p }); s += expo(lam); } }
    function draw() {
      lab.innerHTML = `intensité ${K("\\lambda")} = ${fmtp(lam)}, horizon ${K("t\\in[0," + T + "]")}`;
      const { g, w, h } = cv.fit(); g.clearRect(0, 0, w, h);
      const X = (s) => 10 + (w - 20) * s / T, base = h - 20, N = arr.length, sc = (base - 10) / Math.max(4, lam * T * 1.4);
      g.strokeStyle = "#ccc"; g.beginPath(); g.moveTo(10, base); g.lineTo(w - 10, base); g.stroke();
      g.strokeStyle = "#2a56c6"; g.lineWidth = 2; g.beginPath(); let y = base; g.moveTo(10, y);
      arr.forEach((a, k) => { g.lineTo(X(a.t), y); y = base - (k + 1) * sc; g.moveTo(X(a.t), y); });
      g.lineTo(X(T), y); g.stroke();
      arr.forEach((a) => { g.fillStyle = a.m ? "#d0602b" : "#2a56c6"; g.beginPath(); g.arc(X(a.t), base + 8, 3.5, 0, 7); g.fill(); });
      g.fillStyle = "#555"; g.font = "11px sans-serif"; g.fillText("0", 6, h - 2); g.fillText(String(T), w - 20, h - 2);
      const m = arr.filter((a) => a.m).length;
      out.innerHTML = `${K("N_{" + T + "}")} = ${N} (espérance ${K("\\lambda t")} = ${fmtp(lam * T)}). Tops marqués (orange) : ${m}, non marqués : ${N - m}. Les deux sous-processus sont des processus de Poisson indépendants, d'intensités ${K("\\lambda p")} = ${fmtp(lam * p)} et ${K("\\lambda(1-p)")} = ${fmtp(lam * (1 - p))}.`;
    }
    function inspect() {
      let sumL = 0, sumGap = 0, nGap = 0; const M = 4000;
      for (let k = 0; k < M; k++) { // horizon long, instant d'inspection t0 = 50
        let s = 0, prev = 0; const t0 = 50; while (true) { const e = expo(lam); s += e; sumGap += e; nGap++; if (s > t0) { sumL += s - prev; break; } prev = s; }
      }
      res.innerHTML = `<div class="fb info">Sur ${M} trajectoires : durée moyenne entre deux tops = <b>${fmtp(sumGap / nGap)}</b> (théorie ${K("1/\\lambda")} = ${fmtp(1 / lam)}). Mais l'intervalle qui contient l'instant d'inspection ${K("t=50")} dure en moyenne <b>${fmtp(sumL / M)}</b> (théorie ${K("\\approx 2/\\lambda")} = ${fmtp(2 / lam)})  : l'instant fixé sélectionne un intervalle dont l'indice dépend des longueurs des intervalles.</div>`;
    }
    gen(); draw();
  }
  // ---------------------------------------------------------------- Arrêt de Doob / ruine
  function doob(holder, params) {
    let a = params.a == null ? -3 : params.a, b = params.b || 3, M = 400, Nmax = 400;
    const sel = H("select", { class: "ans" });
    [["sortie", "Sortie de ]a, b[ : a = −3, b = 3"], ["atteinte", "Atteinte de b = 3 seulement (pas de borne en bas)"]].forEach(([k, l]) => sel.append(H("option", { value: k }, l)));
    if (params.mode) sel.value = params.mode;
    holder.append(sel);
    const cv = canvas(holder, 220); const out = H("div", { class: "small" }); holder.append(out);
    holder.append(H("button", { class: "btn", onclick: () => run() }, "Simuler " + M + " trajectoires"));
    sel.onchange = run;
    function run() {
      const mode = sel.value, paths = [], ST = [], Tm = [];
      for (let k = 0; k < M; k++) {
        let s = 0, n = 0; const p = [0];
        while (n < Nmax && s !== b && !(mode === "sortie" && s === a)) { s += Math.random() < 0.5 ? 1 : -1; n++; if (k < 25) p.push(s); }
        paths.push(p); ST.push({ s, fini: s === b || (mode === "sortie" && s === a), n });
      }
      const { g, w, h } = cv.fit(); g.clearRect(0, 0, w, h);
      const lo = mode === "sortie" ? a - 1 : -30, hi = b + 1, Y = (v) => h - 10 - (h - 20) * (v - lo) / (hi - lo), X = (n) => 5 + (w - 10) * n / (mode === "sortie" ? 60 : Nmax);
      g.strokeStyle = "#d0602b"; g.setLineDash([4, 4]); [b].concat(mode === "sortie" ? [a] : []).forEach((v) => { g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(w, Y(v)); g.stroke(); }); g.setLineDash([]);
      g.strokeStyle = "#ccc"; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(w, Y(0)); g.stroke();
      paths.slice(0, 25).forEach((p, k) => { g.strokeStyle = `hsla(${(k * 37) % 360},55%,45%,.55)`; g.beginPath(); p.forEach((v, n) => (n ? g.lineTo(X(n), Y(Math.max(lo, v))) : g.moveTo(X(n), Y(v)))); g.stroke(); });
      const fin = ST.filter((x) => x.fini), mean = ST.reduce((u, x) => u + x.s, 0) / M;
      if (mode === "sortie") {
        const pb = fin.filter((x) => x.s === b).length / M, ET = ST.reduce((u, x) => u + x.n, 0) / M;
        out.innerHTML = `Proportion de trajectoires sorties par ${K("b")} : <b>${fmtp(pb)}</b> (théorie ${K("-a/(b-a)")} = ${fmtp(-a / (b - a))}). Durée moyenne : <b>${fmtp(ET)}</b> (théorie ${K("-ab")} = ${-a * b}). Moyenne de ${K("S_T")} : ${fmtp(mean)} ≈ 0 : ici le temps de sortie est intégrable et les accroissements bornés (condition (c)), donc ${K("E(S_T)=0")}.`;
      } else {
        out.innerHTML = `Au bout de ${Nmax} pas, <b>${fin.length}</b> trajectoires sur ${M} ont atteint ${K("b=3")} (toutes finiraient par l'atteindre : ${K("T_b<\\infty")} p.s.). Moyenne de ${K("S_{n\\wedge T_b}")} à ${K("n=" + Nmax)} : <b>${fmtp(mean)}</b> ≈ 0, comme le dit le théorème d'arrêt au temps borné ${K("n\\wedge T_b")}. Pourtant ${K("S_{T_b}=3")} : la masse manquante est portée par les rares trajectoires très négatives (sous l'axe). ${K("(S_{n\\wedge T_b})_n")} n'est pas uniformément intégrable, et ${K("E(T_b)=\\infty")}.`;
      }
    }
    run();
  }
  window.SIMS = { markov, poisson, doob };
})();
