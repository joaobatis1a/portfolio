/* PONTE, card do portfólio: "Pass carimbado".
   Pixel art no mesmo padrão do LimpAttack e do Benevo: cena em 132x84 células (5 px cada no canvas de 660x420),
   sprites montados com formas simples, sombreado em 4 tons e contorno na cor de cada peça.
   Vista de cima da mesa: três empresas carimbam o Ponte Pass da Ana, ele sobe de nível e vira para mostrar o QR. */

type Tr = (pt: string, en: string) => string;
type Shape =
  | { t: "e"; cx: number; cy: number; rx: number; ry: number; c: string }
  | { t: "s"; x1: number; y1: number; x2: number; y2: number; r: number; c: string }
  | { t: "r"; x: number; y: number; w: number; h: number; c: string }
  | { t: "p"; p: [number, number][]; c: string };
type Ctx = CanvasRenderingContext2D;

const CW = 132, CH = 84, PI = Math.PI, R = Math.round;
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (p: number, a: number, b: number) => cl((p - a) / (b - a));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const eio = (x: number) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

/* paleta Frevo do PONTE */
const K = { choco: "#2B140A", creme: "#FFF4E8", lar: "#F05A1C", larTx: "#C2410C", ama: "#FFC21C", verde: "#1FA35B", azul: "#2F6FDB", rosa: "#E8457A" };
const EYE = "#2a1712", WHITE = "#ffffff";

let G: Ctx;
const px = (x: number, y: number, w: number, h: number, c: string) => { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); };
function ell(cx: number, cy: number, rx: number, ry: number, c: string) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const yy = y + 0.5 - cy, k = 1 - (yy * yy) / (ry * ry);
    if (k <= 0) continue;
    const w = rx * Math.sqrt(k), x0 = R(cx - w), x1 = R(cx + w);
    if (x1 > x0) px(x0, y, x1 - x0, 1, c);
  }
}

/* rampa de sombreado: luz puxa pro quente, sombra pro frio */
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
function hsl2h([h, s, l]: number[]) {
  h = ((h % 360) + 360) % 360; s = cl(s); l = cl(l);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map(v => R((v + m) * 255).toString(16).padStart(2, "0")).join("");
}
const hueTo = (h: number, t: number, a: number) => { const d = ((t - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), a); };
const RMP: Record<string, { l: string; m: string; d: string; o: string }> = {};
function ramp(c: string) {
  if (RMP[c]) return RMP[c];
  const [h, s, l] = r2hsl(h2r(c));
  return (RMP[c] = {
    l: hsl2h([hueTo(h, 50, 8), s * 0.95, l + (1 - l) * 0.3]),
    m: hsl2h([hueTo(h, 250, 8), Math.min(1, s * 1.04), l * 0.86]),
    d: hsl2h([hueTo(h, 250, 16), Math.min(1, s * 1.1), l * 0.7]),
    o: hsl2h([hueTo(h, 260, 26), Math.min(1, s * 1.05 + 0.08), l * 0.34]),
  });
}

/* motor de sprite: c "" recorta (é assim que a pinça abre) */
function bx(s: Shape): [number, number, number, number] {
  if (s.t === "e") return [s.cx - s.rx, s.cy - s.ry, s.cx + s.rx, s.cy + s.ry];
  if (s.t === "s") return [Math.min(s.x1, s.x2) - s.r, Math.min(s.y1, s.y2) - s.r, Math.max(s.x1, s.x2) + s.r, Math.max(s.y1, s.y2) + s.r];
  if (s.t === "r") return [s.x, s.y, s.x + s.w, s.y + s.h];
  const xs = s.p.map(q => q[0]), ys = s.p.map(q => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function hit(s: Shape, x: number, y: number) {
  if (s.t === "e") { const dx = (x - s.cx) / s.rx, dy = (y - s.cy) / s.ry; return dx * dx + dy * dy <= 1; }
  if (s.t === "r") return x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h;
  if (s.t === "s") {
    const vx = s.x2 - s.x1, vy = s.y2 - s.y1, l2 = vx * vx + vy * vy || 1e-6, k = cl(((x - s.x1) * vx + (y - s.y1) * vy) / l2);
    const qx = s.x1 + vx * k - x, qy = s.y1 + vy * k - y;
    return qx * qx + qy * qy <= s.r * s.r;
  }
  const [a, b, c] = s.p, sg = (u: number[], v: number[]) => (x - v[0]) * (u[1] - v[1]) - (u[0] - v[0]) * (y - v[1]);
  const d1 = sg(a, b), d2 = sg(b, c), d3 = sg(c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
const SP: Record<string, HTMLCanvasElement> = {};
function spr(key: string, W: number, H: number, make: () => Shape[], flatExtra: string[] = []) {
  if (SP[key]) return SP[key];
  const g: (string | null)[] = new Array(W * H).fill(null);
  for (const s of make()) {
    const b = bx(s);
    for (let y = Math.max(0, Math.floor(b[1])); y <= Math.min(H - 1, Math.ceil(b[3])); y++)
      for (let x = Math.max(0, Math.floor(b[0])); x <= Math.min(W - 1, Math.ceil(b[2])); x++)
        if (hit(s, x + 0.5, y + 0.5)) g[y * W + x] = s.c || null;
  }
  const flat = new Set([EYE, WHITE, ...flatExtra]), base = g.slice();
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && base[y * W + x] !== null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, c = base[i];
    if (!c || flat.has(c)) continue;
    const r = ramp(c);
    if (!solid(x + 1, y) || !solid(x, y + 1)) g[i] = r.d;
    else if (!solid(x + 2, y) || !solid(x, y + 2)) g[i] = r.m;
    else if (!solid(x - 1, y) || !solid(x, y - 1)) g[i] = r.l;
  }
  const out = g.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (base[i]) continue;
    let nb: string | null = null;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (solid(x + dx, y + dy)) { nb = base[(y + dy) * W + x + dx]; break; }
    if (nb) out[i] = nb === WHITE ? "#6a5560" : flat.has(nb) ? EYE : ramp(nb).o;
  }
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  out.forEach((col, i) => { if (col) { c.fillStyle = col; c.fillRect(i % W, Math.floor(i / W), 1, 1); } });
  return (SP[key] = cv);
}
function put(s: HTMLCanvasElement, x: number, y: number) { G.drawImage(s, R(x), R(y)); }
function clip(x: number, y: number, w: number, h: number, fn: () => void) { G.save(); G.beginPath(); G.rect(x, y, w, h); G.clip(); fn(); G.restore(); }

/* Manguelito em pixel: pinças em meia-lua com o corte por dentro, casco amarelo com a estrela */
function mang(face: "n" | "blink") {
  return spr(`M${face}`, 26, 19, () => {
    const S: Shape[] = [], O = K.lar;
    S.push({ t: "s", x1: 8, y1: 12, x2: 3, y2: 15, r: 1, c: O }, { t: "s", x1: 3, y1: 15, x2: 2.4, y2: 17.4, r: 0.9, c: O });
    S.push({ t: "s", x1: 9.5, y1: 13, x2: 6, y2: 16, r: 1, c: O }, { t: "s", x1: 6, y1: 16, x2: 5.6, y2: 18, r: 0.9, c: O });
    S.push({ t: "s", x1: 18, y1: 12, x2: 23, y2: 15, r: 1, c: O }, { t: "s", x1: 23, y1: 15, x2: 23.6, y2: 17.4, r: 0.9, c: O });
    S.push({ t: "s", x1: 16.5, y1: 13, x2: 20, y2: 16, r: 1, c: O }, { t: "s", x1: 20, y1: 16, x2: 20.4, y2: 18, r: 0.9, c: O });
    S.push({ t: "s", x1: 8.5, y1: 10, x2: 5.6, y2: 6.6, r: 1.1, c: O }, { t: "s", x1: 17.5, y1: 10, x2: 20.4, y2: 6.6, r: 1.1, c: O });
    S.push({ t: "e", cx: 5, cy: 4.6, rx: 3.7, ry: 3.9, c: O }, { t: "e", cx: 21, cy: 4.6, rx: 3.7, ry: 3.9, c: O });
    S.push({ t: "p", p: [[5.2, 4.8], [6.4, -0.6], [9.6, 1.4]], c: "" }, { t: "p", p: [[20.8, 4.8], [19.6, -0.6], [16.4, 1.4]], c: "" });
    S.push({ t: "e", cx: 13, cy: 11.4, rx: 8.4, ry: 4.4, c: O });
    S.push({ t: "e", cx: 13, cy: 10.8, rx: 6.2, ry: 2.6, c: K.ama });
    S.push({ t: "r", x: 12, y: 10, w: 3, h: 1, c: WHITE }, { t: "r", x: 13, y: 9, w: 1, h: 3, c: WHITE });
    if (face === "blink") S.push({ t: "r", x: 9, y: 6.6, w: 3, h: 1, c: EYE }, { t: "r", x: 14, y: 6.6, w: 3, h: 1, c: EYE });
    else S.push({ t: "r", x: 9, y: 5, w: 3, h: 3, c: WHITE }, { t: "r", x: 14, y: 5, w: 3, h: 3, c: WHITE }, { t: "r", x: 10, y: 6, w: 2, h: 2, c: EYE }, { t: "r", x: 15, y: 6, w: 2, h: 2, c: EYE });
    return S;
  }, [K.ama]);
}

/* interface em 220x140, nas cores do PONTE */
function uBox(c: Ctx, x: number, y: number, w: number, h: number, fill: string, border: string, shadow: string, u = 1.6) {
  const r = (a: number, b: number, cw: number, ch: number, col: string) => { c.fillStyle = col; c.fillRect(a, b, cw, ch); };
  r(x + 2 * u, y + h, w - 2 * u, u, shadow); r(x + w, y + 2 * u, u, h - 2 * u, shadow); r(x + w - u, y + h - u, u, u, shadow);
  r(x + u, y, w - 2 * u, h, border); r(x, y + u, w, h - 2 * u, border); r(x + 2 * u, y + u, w - 4 * u, h - 2 * u, fill); r(x + u, y + 2 * u, w - 2 * u, h - 4 * u, fill);
}
/* a Pixelify junta "fi" e "fl" numa ligadura que parece outra letra: um separador invisível evita */
function uText(c: Ctx, x: number, y: number, size: number, str: string, fill: string, a: CanvasTextAlign = "left", wt = 700) {
  c.font = `${wt} ${size}px 'Pixelify Sans', monospace`; c.textAlign = a; c.fillStyle = fill;
  c.fillText(str.replace(/f(?=[il])/g, "f‌"), x, y);
}
const STAR = ["...#...", "..###..", "#######", ".#####.", ".##.##.", "##...##"];
function uGrid(c: Ctx, grid: string[], x: number, y: number, s: number, col: string) {
  c.fillStyle = col;
  grid.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") c.fillRect(x + i * s, y + j * s, s + 0.03, s + 0.03); }));
}
function sparks(x: number, y: number, b: number, n: number, r: number, cols: string[]) {
  if (b <= 0 || b >= 1) return;
  G.globalAlpha = 1 - b;
  for (let k = 0; k < n; k++) { const a = (k * 2 * PI) / n, rr = 1.2 + r * eo(b); px(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8, 1, 1, cols[k % cols.length]); }
  G.globalAlpha = 1;
}

/* mesa de estudo: madeira, caderno, lápis, café, celular e uma folha de planta */
let STAGE: HTMLCanvasElement | null = null;
function stage() {
  if (STAGE) return STAGE;
  const cv = document.createElement("canvas");
  cv.width = CW; cv.height = CH;
  const prev = G;
  G = cv.getContext("2d")!;
  for (let y = 0; y < CH; y += 7) { px(0, y, CW, 7, (y / 7) % 2 ? "#9a6a42" : "#8f6039"); px(0, y + 6, CW, 1, "#6e4728"); }
  for (let k = 0; k < 60; k++) { const x = (k * 37) % CW, y = (k * 23) % CH; px(x, y, 3 + (k % 3), 1, "#7d5232"); }
  px(5, 7, 27, 22, "#5a3a5e"); px(7, 8, 24, 20, K.creme); for (let y = 11; y < 27; y += 3) px(9, y, 20, 1, "#e6d2bd");
  for (let y = 9; y < 28; y += 3) px(5, y, 3, 1, "#c9c2cf");
  px(12, 12, 10, 1, "#c96f86"); px(12, 15, 14, 1, "#b9a89a");
  px(8, 33, 18, 3, K.ama); px(8, 33, 18, 1, "#ffe08a"); px(26, 33, 3, 3, "#f3d3a8"); px(29, 34, 1, 1, "#3a2a20"); px(6, 33, 2, 3, K.rosa);
  ell(114, 15, 10, 10, "#f4ede0"); ell(114, 15, 8.4, 8.4, "#d9cbb8"); ell(114, 15, 7, 7, "#5a3420"); ell(112.6, 13.6, 2.2, 1.4, "#7a4a2e");
  px(123, 13, 4, 5, "#f4ede0"); px(124, 14, 2, 3, "#9a6a42");
  px(104, 30, 20, 28, "#1e1830"); px(106, 33, 16, 21, "#2b2440"); px(106, 33, 16, 5, K.lar);
  for (let y = 40; y < 52; y += 4) { px(108, y, 12, 3, "#3b3352"); px(109, y + 1, 5, 1, K.ama); }
  px(112, 55, 4, 1, "#4a4262");
  [[4, 70, 9, 5], [12, 76, 8, 4], [2, 79, 7, 4], [18, 72, 6, 3]].forEach(([x, y, rx, ry]) => { ell(x, y, rx, ry, "#2f8a4f"); ell(x - 1, y - 1, rx * 0.6, ry * 0.4, "#4fb06a"); });
  STAGE = cv; G = prev;
  return cv;
}

const PC = { x: 38, y: 20, w: 56, h: 38 };
const STAMPS = [K.lar, K.azul, K.rosa];
const SEALS = [[73, 51], [81, 51], [89, 51]];
const A = [0.12, 0.32, 0.52]; // quando cada empresa carimba
const LO = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();

export function drawPonteCarimbo(cv: HTMLCanvasElement, t: number, tr: Tr) {
  let lo = LO.get(cv);
  if (!lo) { lo = document.createElement("canvas"); lo.width = CW; lo.height = CH; LO.set(cv, lo); }
  G = lo.getContext("2d")!;
  G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.imageSmoothingEnabled = false;

  const CY = 15, p = (t % CY) / CY;
  G.drawImage(stage(), 0, 0);
  // vapor do café
  for (let k = 0; k < 3; k++) { const yy = 8 - ((t * 6 + k * 4) % 12); G.globalAlpha = 0.5 * (1 - (8 - yy) / 12); px(112 + k * 2 + Math.sin(t * 2 + k) * 1.5, yy, 1, 2, "#fff6e8"); }
  G.globalAlpha = 1;

  const n = A.filter(a => p > a + 0.06).length;
  // tremida do cartão a cada carimbada
  const shake = A.some(a => p > a + 0.06 && p < a + 0.075);
  const sx = shake ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
  // virada do cartão no fim: frente, quina e verso
  const flip = seg(p, 0.72, 0.8), wK = Math.abs(Math.cos(flip * PI)), verso = flip > 0.5;
  const cw = Math.max(1, R(PC.w * wK)), cx = PC.x + (PC.w - cw) / 2 + sx, o = cx - PC.x;
  G.globalAlpha = 0.35; px(cx + 2, PC.y + 3, cw, PC.h, "#3a2414"); G.globalAlpha = 1;
  px(cx + 1, PC.y, cw - 2, PC.h, K.choco); px(cx, PC.y + 1, cw, PC.h - 2, K.choco);
  if (!verso && wK > 0.3) clip(cx, PC.y, cw, PC.h, () => {
    for (let x = 0; x < PC.w; x++) px(PC.x + x + o, PC.y + 14 + R(Math.sin((x + t * 4) / 4) * 1.4), 1, 1, "#4a2a1c");
    put(mang(t % 3 < 0.12 ? "blink" : "n"), PC.x + 3 + o, PC.y + 7);
    px(PC.x + 32 + o, PC.y + 5, 20, 2, K.ama);
    // barra de nível: cada selo enche um terço
    px(PC.x + 32 + o, PC.y + 20, 20, 2, "#4a2a1c"); px(PC.x + 32 + o, PC.y + 20, R((20 * n) / 3), 2, n === 3 ? K.verde : K.ama);
    SEALS.forEach(([x, y], k) => {
      const on = p > A[k] + 0.06, col = on ? STAMPS[k] : "#4a2a1c";
      for (let i = 0; i < 16; i++) { const an = (i / 16) * 2 * PI; px(x + o - 0.5 + Math.cos(an) * 3.4, y - 0.5 + Math.sin(an) * 3.4, 1, 1, col); }
      if (on) { ell(x + o, y, 1.9, 1.9, col); px(x + o - 0.5, y - 1, 1, 1, WHITE); }
    });
  });
  if (verso && wK > 0.3) clip(cx, PC.y, cw, PC.h, () => {
    // QR em pixel, gerado por uma regra fixa
    const qx = PC.x + 6 + o, qy = PC.y + 7;
    px(qx - 1, qy - 1, 24, 24, K.creme);
    for (let j = 0; j < 22; j++) for (let i = 0; i < 22; i++) {
      const corner = (i < 7 && j < 7) || (i > 14 && j < 7) || (i < 7 && j > 14);
      const ring = corner && (i % 15 === 0 || i % 15 === 6 || j % 15 === 0 || j % 15 === 6 || (i % 15 > 1 && i % 15 < 5 && j % 15 > 1 && j % 15 < 5));
      if (corner ? ring : (i * 7 + j * 13 + i * j) % 5 < 2) px(qx + i, qy + j, 1, 1, K.choco);
    }
    px(PC.x + 34 + o, PC.y + 9, 16, 2, K.ama); px(PC.x + 34 + o, PC.y + 14, 12, 1, "#a07a62"); px(PC.x + 34 + o, PC.y + 17, 14, 1, "#a07a62");
    STAMPS.forEach((c, k) => ell(PC.x + 37 + o + k * 6, PC.y + 26, 2, 2, c));
  });
  sparks(PC.x + PC.w / 2, PC.y + PC.h / 2, seg(p, 0.8, 0.88), 14, 26, [K.ama, WHITE]);
  // carimbos: descem do alto (maiores, mais perto), batem e sobem
  A.forEach((a, k) => {
    const life = seg(p, a, a + 0.12);
    const [x, sy] = SEALS[k];
    if (life > 0 && life < 1) {
      const down = eio(seg(p, a, a + 0.06)), up = eio(seg(p, a + 0.075, a + 0.12)), h = down < 1 ? 1 - down : up;
      const y = sy - h * 44, r = 4 + h * 4;
      G.globalAlpha = 0.3 * (1 - h); ell(x + 2, sy + 2, 5, 4, "#2a160a"); G.globalAlpha = 1;
      ell(x, y + 2, r + 1, r + 1, "#5a3a24"); ell(x, y, r + 1, r + 1, "#a06a3e"); ell(x - 1, y - 1, r * 0.7, r * 0.7, "#c48a52");
      ell(x, y, r * 0.42, r * 0.42, STAMPS[k]); ell(x - 0.6, y - 0.6, r * 0.18, r * 0.18, WHITE);
    }
    sparks(x, sy, seg(p, a + 0.06, a + 0.1), 10, 8, [STAMPS[k], K.ama, WHITE]);
  });

  const fade = Math.max(seg(p, 0.965, 1), 1 - seg(p, 0, 0.03));
  if (fade > 0) { G.globalAlpha = fade; px(0, 0, CW, CH, "#6e4728"); G.globalAlpha = 1; }
  const out = cv.getContext("2d")!;
  out.setTransform(1, 0, 0, 1, 0, 0); out.imageSmoothingEnabled = false; out.clearRect(0, 0, cv.width, cv.height);
  out.drawImage(lo, 0, 0, cv.width, cv.height);
  out.setTransform(cv.width / 220, 0, 0, cv.height / 140, 0, 0);
  out.globalAlpha = 1 - fade;
  const U = 220 / CW, V = 140 / CH;

  if (!verso && wK > 0.6) {
    uText(out, (PC.x + 32) * U, (PC.y + 12) * V, 5.4, "ANA SOUZA", K.creme);
    uText(out, (PC.x + 32) * U, (PC.y + 18) * V, 4.4, n === 3 ? tr("NÍVEL 4", "LEVEL 4") : tr("NÍVEL 3", "LEVEL 3"), n === 3 ? "#5fd68e" : K.ama);
    uText(out, (PC.x + 4) * U, (PC.y + 34) * V, 4.4, "PONTE PASS", "#a07a62");
  }
  if (verso && wK > 0.6) uText(out, (PC.x + 34) * U, (PC.y + 35) * V, 4.4, tr("CONFERIR", "VERIFY"), K.creme);

  // contador no alto
  uBox(out, 70, 8, 80, 21, K.creme, K.lar, K.larTx);
  uText(out, 75, 16.6, 5.4, tr("SELOS DE EMPRESA", "COMPANY STAMPS"), K.larTx);
  for (let i = 0; i < 3; i++) uGrid(out, STAR, 75 + i * 9.4, 19.6, 1.05, i < n ? K.ama : "#ecd9c9");
  uText(out, 145, 26, 7, String(n), K.choco, "right");

  // balão com digitação
  const msgs: [number, string][] = [
    [0, tr("O Ponte Pass|da Ana.", "Ana's|Ponte Pass.")],
    [0.12, tr("A Pão de Mel|aprovou a entrega!", "Pão de Mel|approved her work!")],
    [0.32, tr("Vitrine PE|carimbou também.", "Vitrine PE|stamped it too.")],
    [0.52, tr("Nordeste Labs deu|o terceiro selo.", "Nordeste Labs gave|the third stamp.")],
    [0.72, tr("Nível 4! Vira|o cartão...", "Level 4! Flip|the card...")],
    [0.84, tr("...e qualquer empresa|confere no QR.", "...and any company|can check the QR.")],
  ];
  let mi = 0;
  msgs.forEach(([a], i) => { if (p >= a) mi = i; });
  const [m0, full] = msgs[mi], shown = full.slice(0, R(full.length * seg(p, m0, m0 + 0.05))), [l1, l2 = ""] = shown.split("|");
  const bx0 = 118, by0 = 104, bw = 90;
  uBox(out, bx0, by0, bw, 29, K.creme, K.lar, K.larTx);
  uText(out, bx0 + 5, by0 + 12.6, 7.4, l1, K.choco, "left", 500);
  uText(out, bx0 + 5, by0 + 23.6, 7.4, l2, K.choco, "left", 500);
  if (shown.length === full.length && Math.floor(t * 3) % 2 === 0) {
    out.fillStyle = K.lar; out.beginPath(); out.moveTo(bx0 + bw - 8, by0 + 22); out.lineTo(bx0 + bw - 3, by0 + 22); out.lineTo(bx0 + bw - 5.5, by0 + 25.5); out.fill();
  }
  out.globalAlpha = 1;
}
