/* Confluência, card do portfólio: "Do relato à obra".
   O mapa 3D do Recife em pixel art isométrica, no mesmo padrão do Benevo e do LimpAttack: cena em 132x84 células
   (5 px cada no canvas de 660x420), onde o Capibaribe encontra o Beberibe. Um relato cai na Rua da Aurora, os
   vizinhos apoiam, a coluna sobe, a consulta passa e a obra é entregue. No fim, a cidade inteira ganha colunas. */

type Tr = (pt: string, en: string) => string;
type Ctx = CanvasRenderingContext2D;
type Cv = HTMLCanvasElement;

const CW = 132, CH = 84, PI = Math.PI, R = Math.round;
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (p: number, a: number, b: number) => cl((p - a) / (b - a));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const eio = (x: number) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const bounce = (x: number) => { // queda com dois quiques curtos
  x = cl(x);
  if (x < 0.6) return (x / 0.6) * (x / 0.6);
  if (x < 0.85) { const k = (x - 0.725) / 0.125; return 1 - 0.14 * (1 - k * k); }
  const k = (x - 0.925) / 0.075; return 1 - 0.04 * (1 - k * k);
};
const hash = (a: number, b: number, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

let G: Ctx;
const px = (x: number, y: number, w: number, h: number, c: string) => { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); };

/* rampa de sombreado (a mesma do Benevo): a luz puxa a matiz para o quente e a sombra para o frio */
const h2r = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function r2hsl([r, g, b]: number[]): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  }
  return [h, s, l];
}
function hsl2h([h, s, l]: [number, number, number]) {
  h = ((h % 360) + 360) % 360; s = cl(s); l = cl(l);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map(v => R((v + m) * 255).toString(16).padStart(2, "0")).join("");
}
const mix = (a: string, b: string, k: number) => { const A = h2r(a), B = h2r(b); return "#" + A.map((v, i) => R(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const hueTo = (h: number, t: number, a: number) => { const d = ((t - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), a); };
type Ramp = { l: string; m: string; d: string; o: string };
const RMP: Record<string, Ramp> = {};
function ramp(c: string): Ramp {
  if (RMP[c]) return RMP[c];
  const [h, s, l] = r2hsl(h2r(c));
  return (RMP[c] = {
    l: hsl2h([hueTo(h, 50, 8), s * 0.95, l + (1 - l) * 0.35]),
    m: hsl2h([hueTo(h, 250, 8), Math.min(1, s * 1.04), l * 0.86]),
    d: hsl2h([hueTo(h, 250, 16), Math.min(1, s * 1.1), l * 0.72]),
    o: hsl2h([hueTo(h, 260, 26), Math.min(1, s * 1.05 + 0.08), l * 0.38]),
  });
}

/* projeção isométrica 2:1 (1 unidade do mundo = 8 px de largura por 4 de altura) */
const OX = 66, OY = -60;
const S = (u: number, v: number): [number, number] => [OX + (u - v) * 4, OY + (u + v) * 2];
const W = (x: number, y: number): [number, number] => { const a = (x - OX) / 4, b = (y - OY) / 2; return [(a + b) / 2, (b - a) / 2]; };

/* rios desenhados em coordenadas de tela e levados ao chão do mapa */
type Poly = [number, number][];
const toW = (pts: Poly): Poly => pts.map(([x, y]) => W(x, y));
const CAPIBARIBE = toW([[-14, 58], [8, 55], [28, 57], [48, 54], [66, 51]]);
const BEBERIBE = toW([[100, -8], [92, 10], [82, 28], [72, 42], [66, 51]]);
const JUNTOS = toW([[66, 51], [86, 58], [106, 66], [128, 76], [156, 92]]);
const RIOS: [Poly, number][] = [[CAPIBARIBE, 1.25], [BEBERIBE, 0.95], [JUNTOS, 1.7]];
function dPoly(u: number, v: number, p: Poly) {
  let best = 1e9;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, ay] = p[i], [bx, by] = p[i + 1], vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1e-6;
    const k = cl(((u - ax) * vx + (v - ay) * vy) / l2), qx = ax + vx * k - u, qy = ay + vy * k - v;
    best = Math.min(best, Math.sqrt(qx * qx + qy * qy));
  }
  return best;
}
/* a pé da margem: quanto falta para a água (negativo = dentro do rio) */
function margem(u: number, v: number) {
  let m = 1e9;
  for (const [p, hw] of RIOS) m = Math.min(m, dPoly(u, v, p) - hw);
  const [x, y] = S(u, v);
  const mar = (182 - (x + y * 0.95)) * 0.25;
  return Math.min(m, mar);
}
const BLK = 4, RUA = 0.7;
const fr = (x: number) => x - Math.floor(x);
type Tipo = "agua" | "cais" | "aven" | "rua" | "ponte" | "quadra" | "praca";
const PONTES = new Set([5, 7]);
function terreno(u: number, v: number): Tipo {
  const m = margem(u, v), bi = Math.floor(u / BLK), bj = Math.floor(v / BLK);
  const ruaU = fr(u / BLK) * BLK < RUA, ruaV = fr(v / BLK) * BLK < RUA;
  if (m < 0) return (ruaU && PONTES.has(bi)) || (ruaV && PONTES.has(bj)) ? "ponte" : "agua";
  if (m < 0.32) return "cais";
  if (m < 1.55) return "aven";
  if (ruaU || ruaV) return "rua";
  return hash(bi, bj, 9) < 0.1 ? "praca" : "quadra";
}

/* cores do mapa: o creme do Confluência, ruas claras como no mapa do sistema e água azul */
const C = {
  agua: "#5fa9d6", aguaF: "#4f9acb", brilho: "#d4effc", cais: "#cdbd9a", caisE: "#a08c68",
  aven: "#fffaf0", rua: "#fbf5e8", quadra: "#e4d2a8", quadraP: "#dac69a", praca: "#a9d27c", pracaP: "#93c266",
  ponte: "#f2e6cb", ponteE: "#a08c68",
  amarelo: "#f5b800", amareloL: "#ffdd75", creme: "#fffbea", dourado: "#8a6406", grafite: "#1b1813", verde: "#3fae6a",
};

/* chão inteiro em pixels: cada célula vira um ponto do mapa */
let CHAO: Cv | null = null;
let AGUA: number[] = [];
function chao() {
  if (CHAO) return CHAO;
  const cv = document.createElement("canvas");
  cv.width = CW; cv.height = CH;
  const prev = G;
  G = cv.getContext("2d")!;
  const tipos: Tipo[] = [];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const [u, v] = W(x + 0.5, y + 0.5); tipos.push(terreno(u, v)); }
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= CW || y >= CH ? "agua" : tipos[y * CW + x]);
  AGUA = [];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const t = at(x, y), [u, v] = W(x + 0.5, y + 0.5);
    let c: string;
    if (t === "agua") { c = margem(u, v) < -0.55 && (x + y) % 2 === 0 ? C.aguaF : C.agua; AGUA.push(y * CW + x); if (at(x, y - 1) !== "agua" && at(x, y - 1) !== "ponte") c = C.caisE; }
    else if (t === "cais") c = C.cais;
    else if (t === "ponte") c = at(x, y + 1) === "agua" || at(x, y - 1) === "agua" ? C.ponteE : C.ponte;
    else if (t === "aven") c = C.aven;
    else if (t === "rua") c = C.rua;
    else if (t === "praca") c = (x + y) % 3 === 0 ? C.pracaP : C.praca;
    else c = (x * 3 + y * 5) % 11 === 0 ? C.quadraP : C.quadra;
    px(x, y, 1, 1, c);
  }
  // sombra da ponte na água
  for (let y = 1; y < CH; y++) for (let x = 0; x < CW; x++) if (at(x, y) === "agua" && at(x, y - 1) === "ponte") px(x, y, 1, 1, "#5f9cbd");
  G = prev;
  return (CHAO = cv);
}

/* prédios e árvores: caixas isométricas rasterizadas célula a célula, com contorno na cor da peça */
type Spr = { cv: Cv; x: number; y: number; d: number };
function caixa(u0: number, v0: number, u1: number, v1: number, h: number, base: string, teto: string, janelas: boolean, telhado = false): Spr {
  const [, ay] = S(u0, v0), [bxx] = S(u1, v0), [cxx, cy] = S(u1, v1), [dx] = S(u0, v1);
  const x0 = Math.floor(dx) - 1, x1 = Math.ceil(bxx) + 1, y0 = Math.floor(ay - h) - 2, y1 = Math.ceil(cy) + 1;
  const w = x1 - x0, hh = y1 - y0;
  const g: (string | null)[] = new Array(w * hh).fill(null);
  const rb = ramp(base), rt = ramp(teto), ld = mix(base, "#6f7799", 0.36), lo = mix(base, "#3e3a52", 0.68), lm = mix(base, "#7d86a6", 0.14);
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    const X = x0 + i + 0.5, Y = y0 + j + 0.5;
    const [tu, tv] = W(X, Y + h);
    let c: string | null = null;
    if (tu >= u0 && tu <= u1 && tv >= v0 && tv <= v1) {
      c = teto;
      if (telhado) { const k = (tu - u0) / (u1 - u0); c = k < 0.5 ? rt.l : teto; if (Math.abs(k - 0.5) < 0.12) c = rt.d; }
      else if (tu - u0 < 0.18 || tv - v0 < 0.18) c = rt.l;
    } else {
      const lu = (X - OX) / 4 + v1, lz = OY + (lu + v1) * 2 - Y;
      if (lu >= u0 && lu <= u1 && lz >= 0 && lz <= h) {
        c = base;
        const iz = Math.floor(lz), is = Math.floor((lu - u0) * 4);
        if (janelas && iz % 3 === 1 && iz >= 2 && iz < h - 1 && is % 2 === 1 && lu < u1 - 0.2) c = "#8fb3d1";
        if (iz === 0) c = lm;
      } else {
        const rv = u1 - (X - OX) / 4, rz = OY + (u1 + rv) * 2 - Y;
        if (rv >= v0 && rv <= v1 && rz >= 0 && rz <= h) {
          c = ld;
          const iz = Math.floor(rz), is = Math.floor((rv - v0) * 4);
          if (janelas && iz % 3 === 1 && iz >= 2 && iz < h - 1 && is % 2 === 1 && rv < v1 - 0.2) c = "#6d8fae";
          if (iz === 0) c = lo;
        }
      }
    }
    g[j * w + i] = c;
  }
  // aresta da frente mais clara e contorno escuro
  const out = g.slice();
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    if (g[j * w + i]) continue;
    const nb = [[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => { const ii = i + a, jj = j + b; return ii >= 0 && jj >= 0 && ii < w && jj < hh && g[jj * w + ii]; });
    if (nb) out[j * w + i] = lo;
  }
  const ex = R(cxx) - x0;
  for (let j = 0; j < hh; j++) { const k = j * w + ex; if (g[k] === base || g[k] === ld) out[k] = rb.l; }
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = hh;
  const c2 = cv.getContext("2d")!;
  out.forEach((col, k) => { if (col) { c2.fillStyle = col; c2.fillRect(k % w, Math.floor(k / w), 1, 1); } });
  return { cv, x: x0, y: y0, d: u1 + v1 };
}
function arvore(u: number, v: number): Spr {
  const [x, y] = S(u, v), cv = document.createElement("canvas");
  cv.width = 7; cv.height = 9;
  const c = cv.getContext("2d")!, f = (a: number, b: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
  f(3, 6, 1, 3, "#7a5a3a");
  f(1, 1, 5, 5, "#5fa64f"); f(2, 0, 3, 7, "#5fa64f"); f(0, 2, 7, 3, "#5fa64f");
  f(1, 4, 5, 2, "#4a8c42"); f(2, 1, 2, 1, "#8cc76a"); f(1, 2, 1, 1, "#8cc76a");
  f(0, 1, 1, 1, "#2f5e34"); f(6, 1, 1, 1, "#2f5e34");
  return { cv, x: R(x) - 3, y: R(y) - 8, d: u + v };
}

const FACHADAS = ["#f3e6c8", "#fbf3df", "#f8e09a", "#f4c4b6", "#c9def0", "#c6e6d3", "#f6d6b8", "#ecdcbc"];
let CIDADE: Spr[] | null = null;
function cidade() {
  if (CIDADE) return CIDADE;
  const list: Spr[] = [];
  for (let bi = 0; bi < 13; bi++) for (let bj = 0; bj < 13; bj++) {
    const u0 = bi * BLK + RUA, v0 = bj * BLK + RUA, u1 = (bi + 1) * BLK, v1 = (bj + 1) * BLK;
    const [sx, sy] = S((u0 + u1) / 2, (v0 + v1) / 2);
    if (sx < -14 || sx > CW + 14 || sy < -6 || sy > CH + 30) continue;
    const ok = (u: number, v: number) => margem(u, v) >= 1.55;
    if (!ok(u0, v0) || !ok(u1, v0) || !ok(u0, v1) || !ok(u1, v1)) continue;
    if (hash(bi, bj, 9) < 0.1) { // praça com árvores
      for (let k = 0; k < 4; k++) list.push(arvore(u0 + 0.8 + (k % 2) * 1.7, v0 + 0.8 + Math.floor(k / 2) * 1.7));
      continue;
    }
    const r = hash(bi, bj, 1), longe = cl((sy - 40) / -40);
    const lotes: [number, number, number, number][] = [];
    const m = (u0 + u1) / 2 + 0.02, n = (v0 + v1) / 2 + 0.02;
    if (r < 0.22) lotes.push([u0, v0, u1, v1]);
    else if (r < 0.5) lotes.push([u0, v0, m, v1], [m, v0, u1, v1]);
    else lotes.push([u0, v0, m, n], [m, v0, u1, n], [u0, n, m, v1], [m, n, u1, v1]);
    lotes.forEach(([a, b, c, d], k) => {
      const q = hash(bi * 7 + k, bj * 3 + k, 2), torre = lotes.length === 1 || q > 0.8 - longe * 0.3;
      const h = torre ? R(10 + q * 10 + longe * 6) : R(4 + q * 4);
      const base = torre ? (q > 0.9 ? "#c7d6e2" : q > 0.85 ? "#fbf3df" : "#f3e6c8") : FACHADAS[Math.floor(hash(bi, bj, k + 4) * FACHADAS.length)];
      const teto = torre ? "#ebe4d4" : q > 0.5 ? "#e3a184" : "#f4ecdb";
      list.push(caixa(a + 0.16, b + 0.16, c - 0.16, d - 0.16, h, base, teto, torre || h > 6, !torre && q > 0.5));
    });
  }
  // árvores ao longo da avenida beira-rio
  for (let x = 4; x < 66; x += 9) {
    const [u, v] = W(x, 49);
    if (terreno(u, v) === "aven" && Math.abs(x - 36) > 6) list.push(arvore(u, v));
  }
  return (CIDADE = list.sort((a, b) => a.d - b.d));
}

/* coluna de repercussão, como as do mapa 3D do sistema */
const COL: Record<string, Spr> = {};
function coluna(u: number, v: number, h: number, cor: string): Spr {
  const k = `${u.toFixed(2)},${v.toFixed(2)},${h},${cor}`;
  return COL[k] ?? (COL[k] = caixa(u - 0.42, v - 0.42, u + 0.42, v + 0.42, h, cor, ramp(cor).l, false));
}

/* sprites pequenos */
const SP: Record<string, Cv> = {};
function grade(key: string, rows: string[], pal: Record<string, string>) {
  if (SP[key]) return SP[key];
  const cv = document.createElement("canvas");
  cv.width = rows[0].length; cv.height = rows.length;
  const c = cv.getContext("2d")!;
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(i, j, 1, 1); } }));
  return (SP[key] = cv);
}
const PIN = () => grade("pin", [
  "..ooo..", ".oYYYo.", "oYLYYYo", "oYWWYYo", "oYWWYYo", "oYYYYDo", ".oYYDo.", ".oYDo..", "..oDo..", "...o...",
], { o: C.grafite, Y: C.amarelo, L: C.amareloL, W: "#ffffff", D: "#c99400" });
const OK = () => grade("ok", [
  "..ooo..", ".oGGGo.", "oGGGGWo", "oWGGWGo", "oGWWGGo", ".oGGGo.", ".oGGo..", "..oGo..", "...o...",
], { o: "#1e5a37", G: C.verde, W: "#ffffff" });
const CORACAO = () => grade("cor", [".o.o.", "oRoRo", "oRRRo", ".oRo.", "..o.."], { o: "#8a2433", R: "#ec5a70" });
const VOTO = () => grade("voto", ["ooooo", "oWWWo", "oWGWo", "oGWWo", "ooooo"], { o: C.dourado, W: "#ffffff", G: C.verde });
const BARCO = () => grade("barco", ["..W...", ".WWW..", "ooooooo".slice(0, 6), ".oooo."], { W: "#ffffff", o: "#3d5a8c" });
function put(s: Cv, x: number, y: number, a = 1) {
  if (a <= 0) return;
  G.globalAlpha = a; G.drawImage(s, R(x), R(y)); G.globalAlpha = 1;
}

/* ponto do relato: Rua da Aurora, na beira do Capibaribe */
const P = W(36, 48.5);
/* outras colunas que sobem no fim, espalhadas pelos cruzamentos */
const OUTRAS: [number, number, number][] = (() => {
  const r: [number, number, number][] = [];
  const cand: [number, number][] = [[100, 42], [18, 30], [114, 30], [50, 74], [124, 50], [28, 16], [82, 50], [64, 58]];
  cand.forEach(([x, y], i) => {
    const [u, v] = W(x, y), cu = Math.floor(u / BLK) * BLK + RUA / 2, cv = Math.floor(v / BLK) * BLK + RUA / 2;
    const t = terreno(cu, cv);
    if (t === "rua" || t === "aven") r.push([cu, cv, 6 + R(hash(i, 3) * 12)]);
  });
  return r;
})();

/* barcos e carros */
function noRio(p: Poly, k: number): [number, number] {
  const L: number[] = [0];
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const s = cl(k) * L[L.length - 1];
  let i = 1;
  while (i < p.length - 1 && L[i] < s) i++;
  const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1);
  return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f];
}

/* interface por cima (em unidades 220x140), com a caixa em degrau do LimpAttack nas cores do Confluência */
function uBox(c: Ctx, x: number, y: number, w: number, h: number, fill: string, border: string, shadow: string, u = 1.6) {
  const r = (a: number, b: number, cw: number, ch: number, col: string) => { c.fillStyle = col; c.fillRect(a, b, cw, ch); };
  r(x + 2 * u, y + h, w - 2 * u, u, shadow); r(x + w, y + 2 * u, u, h - 2 * u, shadow); r(x + w - u, y + h - u, u, u, shadow);
  r(x + u, y, w - 2 * u, h, border); r(x, y + u, w, h - 2 * u, border); r(x + 2 * u, y + u, w - 4 * u, h - 2 * u, fill); r(x + u, y + 2 * u, w - 2 * u, h - 4 * u, fill);
}
function uText(c: Ctx, x: number, y: number, size: number, str: string, fill: string, a: CanvasTextAlign = "left", wt = 700) {
  c.font = `${wt} ${size}px 'Pixelify Sans', monospace`; c.textAlign = a; c.fillStyle = fill; c.fillText(str, x, y);
}

/* ===== a cena ===== */
export function drawConfluenciaMapa(cv: Cv, t: number, tr: Tr) {
  const out = cv.getContext("2d");
  if (!out) return;
  const host = cv as Cv & { _lo?: Cv };
  const lo = host._lo ?? (host._lo = Object.assign(document.createElement("canvas"), { width: CW, height: CH }));
  G = lo.getContext("2d")!;
  G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.imageSmoothingEnabled = false; G.clearRect(0, 0, CW, CH);

  const CY = 15, p = (t % CY) / CY;
  G.drawImage(chao(), 0, 0);

  // brilho da água descendo o rio
  const fase = Math.floor(t * 5);
  G.fillStyle = C.brilho;
  for (let k = 0; k < AGUA.length; k++) {
    const i = AGUA[k], x = i % CW, y = (i - x) / CW;
    if ((x * 3 + y * 7 - fase * 2) % 29 === 0 && (x + y) % 2 === 0) G.fillRect(x, y, 2, 1);
  }
  // barcos no rio, com o rastro
  [[JUNTOS, 0.05, 0], [CAPIBARIBE, 0.035, 0.5]].forEach(([poly, vel, off], i) => {
    const k = ((t * (vel as number) + (off as number)) % 1), [u, v] = noRio(poly as Poly, i ? 1 - k : k), [x, y] = S(u, v);
    G.fillStyle = C.brilho; G.fillRect(R(x) - (i ? -6 : 3), R(y) + 1, 3, 1);
    put(BARCO(), x - 3, y - 3);
  });
  // pedestres na calçada do cais
  for (let k = 0; k < 4; k++) {
    const dir = k % 2 ? -1 : 1, s0 = (((t * 0.012 * dir + k * 0.27) % 1) + 1) % 1, [u, v] = noRio(CAPIBARIBE, s0), [nx, ny] = W(0, -1), [ox, oy] = W(0, 0);
    const nu = nx - ox, nv = ny - oy, nn = Math.hypot(nu, nv), [x, y] = S(u + (nu / nn) * 1.42, v + (nv / nn) * 1.42);
    if (Math.abs(x - 36) < 4) continue;
    px(x, y - 3, 1, 1, ["#8f5b3e", "#dca27a", "#4a2a1c", "#c98d64"][k]);
    px(x, y - 2, 1, 1, ["#2aa198", "#e5687c", C.amarelo, "#a98be0"][k]);
    if (Math.floor(t * 4 + k) % 2) px(x, y - 1, 1, 1, "#34406b");
  }
  // carros na avenida beira-rio e numa rua
  for (let k = 0; k < 5; k++) {
    const s = (t * 0.06 + k * 0.21) % 1, [u, v] = noRio(CAPIBARIBE, s), [nx, ny] = W(0, -1), [ox, oy] = W(0, 0);
    const lado = 1.25 + 0.32 + (k % 2 ? 0.45 : 0.95);
    const nu = nx - ox, nv = ny - oy, nn = Math.hypot(nu, nv);
    const [x, y] = S(u + (nu / nn) * lado, v + (nv / nn) * lado);
    if (Math.abs(x - 36) < 3 && p > 0.06) continue;
    px(x, y - 1, 2, 1, ["#e5687c", "#3d5a8c", "#fbf6ea", C.amarelo, "#47443d"][k]);
  }

  // cidade em ordem de profundidade, com as colunas no meio
  const pd = P[0] + P[1];
  const apoio = seg(p, 0.2, 0.42), voto = seg(p, 0.44, 0.6), entregue = p > 0.72;
  const hCol = R(2 + 16 * eo(apoio) + 5 * eo(voto));
  const extra: Spr[] = [];
  if (p > 0.2) extra.push(coluna(P[0], P[1], Math.max(1, hCol), entregue ? C.verde : C.amarelo));
  const fim = seg(p, 0.79, 0.9);
  OUTRAS.forEach(([u, v, h], i) => {
    const k = eo(seg(fim, i * 0.07, i * 0.07 + 0.4));
    if (k > 0) extra.push(coluna(u, v, Math.max(1, R(h * k)), C.amarelo));
  });
  G.globalAlpha = 0.22; G.fillStyle = "#3e3a52";
  for (const e of extra) {
    const h = e.cv.height - 6, bx0 = e.x + e.cv.width - 3, by0 = e.y + e.cv.height - 3;
    for (let k = 0; k < h * 0.7; k++) G.fillRect(R(bx0 + k), R(by0 + k * 0.5), 2, 1);
  }
  G.globalAlpha = 1;
  const todos = [...cidade(), ...extra.map(e => ({ ...e, d: e.d + 0.01 }))].sort((a, b) => a.d - b.d);
  for (const s of todos) G.drawImage(s.cv, s.x, s.y);
  void pd;

  // pinos pequenos no topo das outras colunas
  OUTRAS.forEach(([u, v, h], i) => {
    const k = eo(seg(fim, i * 0.07, i * 0.07 + 0.4));
    if (k <= 0) return;
    const [x, y] = S(u, v);
    put(PIN(), x - 3, y - h * k - 12 - Math.sin(t * 3 + i) * 0.6, k);
  });

  // o relato: o pino cai com sombra, quica e depois sobe com a coluna
  const [sx, sy] = S(P[0], P[1]);
  const queda = seg(p, 0.03, 0.08);
  if (queda > 0) {
    const topo = p > 0.2 ? hCol : 0, alto = (1 - bounce(queda)) * 46;
    if (p < 0.2) { G.globalAlpha = 0.25 + 0.35 * bounce(queda); px(sx - 2, sy, 5, 1, "#8a7a55"); px(sx - 1, sy - 0.5, 3, 1, "#8a7a55"); G.globalAlpha = 1; }
    const flut = queda >= 1 ? Math.round(Math.sin(t * 2.6)) * 0.5 : 0;
    const morph = seg(p, 0.72, 0.74);
    const y = sy - 10 - topo - alto + flut;
    if (morph < 1) put(PIN(), sx - 3, y, 1 - morph);
    if (morph > 0) put(OK(), sx - 3, y + 1, morph);
    // onda no chão quando o pino toca
    const onda = seg(p, 0.08, 0.13);
    if (onda > 0 && onda < 1) {
      G.globalAlpha = 1 - onda;
      const r = 2 + onda * 7;
      for (let a = 0; a < 16; a++) { const an = (a / 16) * PI * 2; px(sx + Math.cos(an) * r, sy + Math.sin(an) * r * 0.5, 1, 1, C.amarelo); }
      G.globalAlpha = 1;
    }
  }

  // apoios: corações saem das janelas e entram na coluna
  const fontes: [number, number][] = [[18, 30], [52, 26], [30, 22], [64, 34], [10, 40], [44, 34], [24, 38]];
  fontes.forEach(([fx, fy], i) => {
    const a = 0.2 + i * 0.03, v = seg(p, a, a + 0.06);
    if (v <= 0 || v >= 1) return;
    const k = eio(v), tx = sx, ty = sy - 6 - hCol;
    put(CORACAO(), fx + (tx - fx) * k - 2, fy + (ty - fy) * k - Math.sin(k * PI) * 10 - 2);
  });
  // votos: cédulas voam de outros prédios
  const fontesV: [number, number][] = [[78, 30], [58, 18], [16, 22], [70, 40], [40, 28]];
  fontesV.forEach(([fx, fy], i) => {
    const a = 0.45 + i * 0.025, v = seg(p, a, a + 0.06);
    if (v <= 0 || v >= 1) return;
    const k = eio(v), tx = sx, ty = sy - 6 - hCol;
    put(VOTO(), fx + (tx - fx) * k - 2, fy + (ty - fy) * k - Math.sin(k * PI) * 8 - 2);
  });
  // entregue: faíscas verdes e amarelas
  const fx2 = seg(p, 0.72, 0.8);
  if (fx2 > 0 && fx2 < 1) {
    G.globalAlpha = 1 - fx2;
    const cy = sy - 6 - hCol;
    for (let k = 0; k < 12; k++) { const an = (k * PI) / 6, r = 2 + 9 * eo(fx2); px(sx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.8, 1, 1, k % 2 ? C.amareloL : C.verde); }
    G.globalAlpha = 1;
  }

  const fade = Math.max(seg(p, 0.965, 1), 1 - seg(p, 0, 0.03));
  if (fade > 0) { G.globalAlpha = fade; px(0, 0, CW, CH, C.creme); G.globalAlpha = 1; }

  // compõe: cena ampliada sem suavização e a interface nítida por cima
  out.setTransform(1, 0, 0, 1, 0, 0); out.imageSmoothingEnabled = false; out.clearRect(0, 0, cv.width, cv.height);
  out.drawImage(lo, 0, 0, cv.width, cv.height);
  out.setTransform(cv.width / 220, 0, 0, cv.height / 140, 0, 0);
  out.globalAlpha = 1 - fade;

  // caixa de diálogo, com as falas digitando
  const msgs: [number, string][] = [
    [0, tr("Recife, onde os|rios se encontram.", "Recife, where the|rivers meet.")],
    [0.07, tr("Poste apagado na|Rua da Aurora!", "Broken streetlight|on Rua da Aurora!")],
    [0.2, tr("Os vizinhos|apoiaram o relato.", "The neighbors|backed the report.")],
    [0.34, tr("Virou coluna|no mapa 3D.", "It became a column|on the 3D map.")],
    [0.44, tr("Virou projeto|em consulta.", "It became a|public vote.")],
    [0.62, tr("O órgão respondeu|e fez a obra.", "The agency replied|and did the work.")],
    [0.72, tr("Obra entregue|no prazo!", "Work delivered|on time!")],
    [0.8, tr("Sua cidade|tem voz.", "Your city|has a voice.")],
  ];
  let mi = 0;
  msgs.forEach(([a], i) => { if (p >= a) mi = i; });
  const [m0, full] = msgs[mi], sh = full.slice(0, R(full.length * seg(p, m0, m0 + 0.05))), [l1, l2 = ""] = sh.split("|");
  uBox(out, 118, 104, 90, 29, C.creme, C.amarelo, C.dourado);
  uText(out, 123, 116.6, 7.4, l1, C.grafite, "left", 500);
  uText(out, 123, 127.6, 7.4, l2, C.grafite, "left", 500);
  if (sh.length === full.length && Math.floor(t * 3) % 2 === 0) { out.fillStyle = C.amarelo; out.beginPath(); out.moveTo(200, 126); out.lineTo(205, 126); out.lineTo(202.5, 129.5); out.fill(); }
  out.globalAlpha = 1;
}
