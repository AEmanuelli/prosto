/* lib.js — outils mathématiques du site de révision (fractions exactes, chaînes de Markov finies,
   parseur de réponses, hasard reproductible). Aucune dépendance. Utilisable dans le navigateur et sous Node. */
(function (G) {
  "use strict";
  // ---------------- Fractions exactes (BigInt) ----------------
  const babs = (a) => (a < 0n ? -a : a);
  function bgcd(a, b) { a = babs(a); b = babs(b); while (b) { [a, b] = [b, a % b]; } return a; }
  class Q {
    constructor(n, d = 1n) {
      n = BigInt(n); d = BigInt(d);
      if (d === 0n) throw new Error("division par zéro");
      if (d < 0n) { n = -n; d = -d; }
      const g = bgcd(n, d) || 1n;
      this.n = n / g; this.d = d / g;
    }
    static of(x, d) {
      if (x instanceof Q) return x;
      if (d !== undefined) return new Q(BigInt(x), BigInt(d));
      if (typeof x === "bigint") return new Q(x, 1n);
      if (typeof x === "number") {
        if (!Number.isInteger(x)) throw new Error("Q.of: entier attendu, reçu " + x);
        return new Q(BigInt(x), 1n);
      }
      if (typeof x === "string") {
        const m = x.trim().match(/^(-?\d+)\s*(?:\/\s*(\d+))?$/);
        if (!m) throw new Error("Q.of: " + x);
        return new Q(BigInt(m[1]), BigInt(m[2] || 1));
      }
      throw new Error("Q.of: type");
    }
    add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
    div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
    neg() { return new Q(-this.n, this.d); }
    inv() { return new Q(this.d, this.n); }
    pow(k) { let r = Q.of(1); for (let i = 0; i < Math.abs(k); i++) r = r.mul(this); return k < 0 ? r.inv() : r; }
    isZero() { return this.n === 0n; }
    eq(o) { o = Q.of(o); return this.n === o.n && this.d === o.d; }
    cmp(o) { o = Q.of(o); const a = this.n * o.d, b = o.n * this.d; return a < b ? -1 : a > b ? 1 : 0; }
    lt(o) { return this.cmp(o) < 0; }
    num() { return Number(this.n) / Number(this.d); }
    isInt() { return this.d === 1n; }
    toString() { return this.d === 1n ? String(this.n) : this.n + "/" + this.d; }
    tex() {
      if (this.d === 1n) return String(this.n);
      const s = this.n < 0n ? "-" : "";
      return s + "\\frac{" + babs(this.n) + "}{" + this.d + "}";
    }
  }
  const q = (a, b) => (b === undefined ? Q.of(a) : Q.of(a, b));
  const qsum = (arr) => arr.reduce((s, x) => s.add(x), q(0));

  // ---------------- Hasard reproductible ----------------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeRng(seed) {
    const r = mulberry32(seed >>> 0);
    const R = {
      seed, next: r,
      int: (a, b) => a + Math.floor(r() * (b - a + 1)),
      pick: (arr) => arr[Math.floor(r() * arr.length)],
      shuffle: (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      bool: (p = 0.5) => r() < p,
    };
    return R;
  }

  // ---------------- Algèbre linéaire exacte ----------------
  function solve(A, b) { // A: Q[n][n], b: Q[n] ; renvoie x ou null si singulier
    const n = A.length;
    const M = A.map((row, i) => row.map((x) => q(x)).concat([q(b[i])]));
    for (let c = 0; c < n; c++) {
      let p = -1;
      for (let r = c; r < n; r++) if (!M[r][c].isZero()) { p = r; break; }
      if (p < 0) return null;
      [M[c], M[p]] = [M[p], M[c]];
      const piv = M[c][c];
      for (let k = c; k <= n; k++) M[c][k] = M[c][k].div(piv);
      for (let r = 0; r < n; r++) if (r !== c && !M[r][c].isZero()) {
        const f = M[r][c];
        for (let k = c; k <= n; k++) M[r][k] = M[r][k].sub(f.mul(M[c][k]));
      }
    }
    return M.map((row) => row[n]);
  }
  const zeros = (n) => Array.from({ length: n }, () => q(0));
  function matmul(A, B) {
    return A.map((row) => B[0].map((_, j) => qsum(row.map((a, k) => a.mul(B[k][j])))));
  }
  function isStochastic(P) {
    return P.every((row) => row.every((x) => !x.lt(0)) && qsum(row).eq(1));
  }
  // graphe des transitions
  function reach(P) { // reach[i][j] : i mène à j (chemin de longueur >= 0)
    const n = P.length, R = P.map((row, i) => row.map((x, j) => i === j || !x.isZero()));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (R[i][k]) for (let j = 0; j < n; j++) if (R[k][j]) R[i][j] = true;
    return R;
  }
  function classes(P) { // classes de communication, closes ou non
    const n = P.length, R = reach(P), seen = new Array(n).fill(false), out = [];
    for (let i = 0; i < n; i++) if (!seen[i]) {
      const c = []; for (let j = 0; j < n; j++) if (R[i][j] && R[j][i]) { c.push(j); seen[j] = true; }
      const closed = c.every((x) => P[x].every((v, y) => v.isZero() || c.includes(y)));
      out.push({ etats: c, close: closed });
    }
    return out;
  }
  function irreducible(P) { return classes(P).length === 1; }
  function period(P, x) { // pgcd des n <= 2N^2 tels que P^n(x,x)>0
    const n = P.length; let g = 0;
    let cur = new Array(n).fill(false); cur[x] = true;
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    for (let t = 1; t <= 2 * n * n + 2; t++) {
      const nxt = new Array(n).fill(false);
      for (let i = 0; i < n; i++) if (cur[i]) for (let j = 0; j < n; j++) if (!P[i][j].isZero()) nxt[j] = true;
      cur = nxt; if (cur[x]) g = gcd(g, t);
    }
    return g;
  }
  function stationary(P) { // loi invariante d'une chaîne irréductible finie
    const n = P.length;
    const A = [], b = [];
    for (let j = 0; j < n - 1; j++) { A.push(P.map((row, i) => row[j].sub(i === j ? 1 : 0))); b.push(q(0)); }
    A.push(new Array(n).fill(0).map(() => q(1))); b.push(q(1));
    // système en les inconnues pi_i : sum_i pi_i (P(i,j)-δij) = 0 ; transposer : A[j][i]
    return solve(A, b);
  }
  function hitProb(P, A, B) { // P_x(T_A < T_B) pour tout x, A et B ensembles disjoints, chaîne finie
    const n = P.length, idx = [];
    for (let x = 0; x < n; x++) if (!A.includes(x) && !B.includes(x)) idx.push(x);
    const M = idx.map((x) => idx.map((y) => (x === y ? q(1) : q(0)).sub(P[x][y])));
    const rhs = idx.map((x) => qsum(A.map((a) => P[x][a])));
    const sol = idx.length ? solve(M, rhs) : [];
    if (sol === null) return null;
    return Array.from({ length: n }, (_, x) => (A.includes(x) ? q(1) : B.includes(x) ? q(0) : sol[idx.indexOf(x)]));
  }
  function meanHit(P, F) { // E_x(T_F) si fini partout
    const n = P.length, idx = [];
    for (let x = 0; x < n; x++) if (!F.includes(x)) idx.push(x);
    const M = idx.map((x) => idx.map((y) => (x === y ? q(1) : q(0)).sub(P[x][y])));
    const sol = idx.length ? solve(M, idx.map(() => q(1))) : [];
    if (sol === null) return null;
    return Array.from({ length: n }, (_, x) => (F.includes(x) ? q(0) : sol[idx.indexOf(x)]));
  }

  // ---------------- TeX ----------------
  const tq = (x) => q(x).tex();
  function texMat(P, labels) {
    const rows = P.map((r) => r.map((x) => (x.isZero() ? "0" : x.tex())).join(" & ")).join(" \\\\[5pt] ");
    return "\\begin{pmatrix}" + rows + "\\end{pmatrix}";
  }
  function texVec(v) { return "\\left(" + v.map((x) => q(x).tex()).join(",\\ ") + "\\right)"; }

  // ---------------- Parseur de réponses ----------------
  // Accepte : 1/3, 2/6, 0,25 ou 0.25, 1-2/3, 3^2, e^{-2}, exp(-2), 4e^(-2), sqrt(2), ln 2, pi, π, ×, ·, −, fractions LaTeX \frac{a}{b}
  function tokenize(s) {
    s = s.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "(($1)/($2))")
      .replace(/\\cdot|\\times|×|·/g, "*").replace(/−|–/g, "-").replace(/\\left|\\right|\\,|\\ /g, "")
      .replace(/π|\\pi/g, "pi").replace(/\\sqrt/g, "sqrt").replace(/\\exp/g, "exp").replace(/\\ln|\\log/g, "ln")
      .replace(/[{]/g, "(").replace(/[}]/g, ")").replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, "");
    const toks = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; toks.push({ t: "num", v: s.slice(i, j) }); i = j; }
      else if (/[a-zA-Z]/.test(c)) { let j = i; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++; toks.push({ t: "id", v: s.slice(i, j).toLowerCase() }); i = j; }
      else if ("+-*/^()".includes(c)) { toks.push({ t: c }); i++; }
      else throw new Error("caractère non reconnu : " + c);
    }
    // multiplication implicite
    const out = [];
    for (let k = 0; k < toks.length; k++) {
      const a = out[out.length - 1], b = toks[k];
      const endA = a && (a.t === "num" || a.t === ")" || (a.t === "id" && ["e", "pi"].includes(a.v)));
      const startB = b.t === "num" || b.t === "(" || b.t === "id";
      if (endA && startB) out.push({ t: "*" });
      out.push(b);
    }
    return out;
  }
  // valeur : {x: Q|null (exacte si possible), f: number, approx: bool}
  function V(x, f, approx) { return { x, f: x ? x.num() : f, approx: !!approx }; }
  function parseExpr(str) {
    const toks = tokenize(String(str)); let p = 0;
    const peek = () => toks[p], eat = (t) => { if (!toks[p] || toks[p].t !== t) throw new Error("expression incomplète"); return toks[p++]; };
    function expr() { let a = term(); while (peek() && (peek().t === "+" || peek().t === "-")) { const o = toks[p++].t; const b = term(); a = bin(o, a, b); } return a; }
    function term() { let a = unary(); while (peek() && (peek().t === "*" || peek().t === "/")) { const o = toks[p++].t; const b = unary(); a = bin(o, a, b); } return a; }
    function unary() { if (peek() && peek().t === "-") { p++; const a = unary(); return V(a.x ? a.x.neg() : null, -a.f, a.approx); } if (peek() && peek().t === "+") { p++; return unary(); } return power(); }
    function power() { const a = atom(); if (peek() && peek().t === "^") { p++; const b = unary(); return bin("^", a, b); } return a; }
    function atom() {
      const t = peek(); if (!t) throw new Error("expression incomplète");
      if (t.t === "num") { p++; if (t.v.includes(".")) { const [i, d] = t.v.split("."); const x = new Q(BigInt((i || "0") + d), 10n ** BigInt(d.length)); return V(x, x.num(), true); } return V(q(BigInt(t.v)), 0); }
      if (t.t === "(") { p++; const a = expr(); eat(")"); return a; }
      if (t.t === "id") {
        p++;
        if (t.v === "e") return V(null, Math.E);
        if (t.v === "pi") return V(null, Math.PI);
        const fns = { exp: Math.exp, sqrt: Math.sqrt, ln: Math.log, log: Math.log };
        if (fns[t.v]) {
          const a = (peek() && peek().t === "(") ? (p++, (() => { const r = expr(); eat(")"); return r; })()) : power();
          if (t.v === "exp" && a.x && a.x.isZero()) return V(q(1), 1, a.approx);
          if (t.v === "sqrt" && a.x) { const r = exactSqrt(a.x); if (r) return V(r, 0, a.approx); }
          return V(null, fns[t.v](a.f), a.approx);
        }
        throw new Error("nom inconnu : " + t.v);
      }
      throw new Error("symbole inattendu");
    }
    function bin(o, a, b) {
      const ap = a.approx || b.approx;
      if (o === "^") {
        if (a.x && b.x && b.x.isInt() && babs(b.x.n) <= 60n) return V(a.x.pow(Number(b.x.n)), 0, ap);
        return V(null, Math.pow(a.f, b.f), ap);
      }
      if (a.x && b.x) {
        if (o === "/" && b.x.isZero()) throw new Error("division par zéro");
        return V(o === "+" ? a.x.add(b.x) : o === "-" ? a.x.sub(b.x) : o === "*" ? a.x.mul(b.x) : a.x.div(b.x), 0, ap);
      }
      const f = o === "+" ? a.f + b.f : o === "-" ? a.f - b.f : o === "*" ? a.f * b.f : a.f / b.f;
      return V(null, f, ap);
    }
    const r = expr(); if (p !== toks.length) throw new Error("expression mal formée"); return r;
  }
  function exactSqrt(x) {
    const s = (n) => { if (n < 0n) return null; let r = BigInt(Math.floor(Math.sqrt(Number(n)))); while (r * r > n) r--; while ((r + 1n) * (r + 1n) <= n) r++; return r * r === n ? r : null; };
    const a = s(x.n), b = s(x.d); return a !== null && b !== null ? new Q(a, b) : null;
  }
  // compare une réponse tapée à la réponse attendue (chaîne dans la même syntaxe)
  function compare(user, expected) {
    let u, e;
    try { e = parseExpr(expected); } catch (err) { return { ok: false, msg: "Réponse attendue illisible (bug) : " + expected }; }
    if (!String(user).trim()) return { ok: false, vide: true, msg: "Réponse vide." };
    try { u = parseExpr(user); } catch (err) { return { ok: false, illisible: true, msg: "Je ne sais pas lire « " + user + " » : " + err.message + ". Exemples acceptés : 3/8, 1-2/5, 0,375, 2e^{-3}." }; }
    if (u.x && e.x && !u.approx) return { ok: u.x.eq(e.x) };
    let ok;
    if (u.approx) { // décimales tapées : à une unité près du dernier chiffre, avec au moins 3 chiffres significatifs
      const decs = (String(user).match(/\d[.,](\d+)/g) || []).map((m) => m.split(/[.,]/)[1]);
      const d = Math.max(0, ...decs.map((x) => x.length));
      const sig = Math.max(0, ...(String(user).match(/[\d.,]+/g) || []).map((m) => m.replace(/[.,]/g, "").replace(/^0+/, "").length));
      if (sig < 3 && !(e.x && u.x && u.x.eq(e.x))) return { ok: false, msg: "Valeur approchée trop grossière : donne la valeur exacte (fraction, e, racine...) ou au moins 3 chiffres significatifs." };
      ok = Math.abs(u.f - e.f) <= 1.01 * Math.pow(10, -d) || (e.x && u.x && u.x.eq(e.x));
    } else ok = Math.abs(u.f - e.f) <= 1e-9 * Math.max(1, Math.abs(e.f));
    return { ok, approx: u.approx && ok, msg: u.approx && ok ? "Valeur approchée acceptée ; à l'examen, donne la valeur exacte." : undefined };
  }

  G.PS = { Q, q, qsum, bgcd, makeRng, solve, zeros, matmul, isStochastic, reach, classes, irreducible, period, stationary, hitProb, meanHit, tq, texMat, texVec, parseExpr, compare };
})(typeof window !== "undefined" ? window : globalThis);
