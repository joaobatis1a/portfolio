/* Praxis, card do portfólio: "Quem sai, o saber fica".
   Pixel art no mesmo padrão do Benevo, do PONTE e do Confluência: cena em 132x84 células (5 px cada no canvas
   de 660x420), sprites com sombreado em 4 tons e contorno na cor de cada peça, interface em Pixelify Sans.
   A parede é cor chapada e quem conta a história são os pontos do Praxis: o que a Helena e o Rafael registram
   forma uma página, a página vira o Rafael quando ele sai, e dias depois a Lívia recebe tudo. */

/* ---------- motor de pixel ---------- */

export type Tr = (pt: string, en: string) => string;
export type Shape =
  | { t: "e"; cx: number; cy: number; rx: number; ry: number; c: string }
  | { t: "s"; x1: number; y1: number; x2: number; y2: number; r: number; c: string }
  | { t: "r"; x: number; y: number; w: number; h: number; c: string }
  | { t: "p"; p: [number, number][]; c: string };
export type Ctx = CanvasRenderingContext2D;
export type Cv = HTMLCanvasElement;

export const CW = 132, CH = 84, PI = Math.PI, R = Math.round;
export const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const seg = (p: number, a: number, b: number) => cl((p - a) / (b - a));
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const eio = (x: number) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (a: number, b: number, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

/* paleta do Praxis: a do sistema no tema escuro */
export const X = {
  noite: "#0b1220", sup: "#111827", card: "#1a2333", borda: "#27313f", borda2: "#384151",
  azul: "#4f7df9", azulH: "#6d94fa", azulC: "#8fb0ff", azulE: "#2563eb", azulP: "#1d3a8a",
  violeta: "#7c3aed", ambar: "#fbbf24", verde: "#4ade80", verdeE: "#16a34a", verm: "#f87171",
  texto: "#eaf1ff", texto2: "#c3c6d7", muted: "#8b90a0",
};
export const EYE = "#1c1530", WHITE = "#ffffff";

export let G: Ctx;
export const setG = (c: Ctx) => { G = c; };
export const px = (x: number, y: number, w: number, h: number, c: string) => { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); };
export function ell(cx: number, cy: number, rx: number, ry: number, c: string) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const yy = y + 0.5 - cy, k = 1 - (yy * yy) / (ry * ry);
    if (k <= 0) continue;
    const w = rx * Math.sqrt(k), x0 = R(cx - w), x1 = R(cx + w);
    if (x1 > x0) px(x0, y, x1 - x0, 1, c);
  }
}
export function line(x0: number, y0: number, x1: number, y1: number, c: string) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 1, 1, c);
}
export function alpha(a: number, fn: () => void) { const o = G.globalAlpha; G.globalAlpha = o * cl(a); fn(); G.globalAlpha = o; }

/* rampa de sombreado: a luz puxa a matiz para o quente e a sombra para o frio */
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
export function ramp(c: string) {
  if (RMP[c]) return RMP[c];
  const [h, s, l] = r2hsl(h2r(c));
  return (RMP[c] = {
    l: hsl2h([hueTo(h, 50, 8), s * 0.95, l + (1 - l) * 0.3]),
    m: hsl2h([hueTo(h, 250, 8), Math.min(1, s * 1.04), l * 0.86]),
    d: hsl2h([hueTo(h, 250, 16), Math.min(1, s * 1.1), l * 0.7]),
    o: hsl2h([hueTo(h, 260, 26), Math.min(1, s * 1.05 + 0.08), l * 0.34]),
  });
}
/* mistura de duas cores (para o céu mudar com a hora) */
export function mix(a: string, b: string, k: number) {
  const A = h2r(a), B = h2r(b);
  return "#" + A.map((v, i) => R(v + (B[i] - v) * cl(k)).toString(16).padStart(2, "0")).join("");
}

/* sprite: formas simples viram pixels, ganham sombreado de 4 tons e contorno; c "" recorta */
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
const SP: Record<string, Cv> = {};
export function spr(key: string, W: number, H: number, make: () => Shape[], flatExtra: string[] = [], outline = true) {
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
  if (outline) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (base[i]) continue;
    let nb: string | null = null;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (solid(x + dx, y + dy)) { nb = base[(y + dy) * W + x + dx]; break; }
    if (nb) out[i] = nb === WHITE ? "#5d6a8a" : flat.has(nb) ? EYE : ramp(nb).o;
  }
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  out.forEach((col, i) => { if (col) { c.fillStyle = col; c.fillRect(i % W, Math.floor(i / W), 1, 1); } });
  return (SP[key] = cv);
}
export function put(s: Cv, x: number, y: number, flip = false) {
  if (!flip) { G.drawImage(s, R(x), R(y)); return; }
  G.save(); G.translate(R(x) + s.width, R(y)); G.scale(-1, 1); G.drawImage(s, 0, 0); G.restore();
}
export function clip(x: number, y: number, w: number, h: number, fn: () => void) { G.save(); G.beginPath(); G.rect(x, y, w, h); G.clip(); fn(); G.restore(); }
/* cena fixa desenhada uma vez */
const ST: Record<string, Cv> = {};
export function once(key: string, w: number, h: number, fn: () => void) {
  if (ST[key]) return ST[key];
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const prev = G; G = cv.getContext("2d")!; fn(); G = prev;
  return (ST[key] = cv);
}
export function sparks(x: number, y: number, b: number, n: number, r: number, cols: string[]) {
  if (b <= 0 || b >= 1) return;
  alpha(1 - b, () => {
    for (let k = 0; k < n; k++) { const a = (k * 2 * PI) / n, rr = 1.2 + r * eo(b); px(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8, 1, 1, cols[k % cols.length]); }
  });
}
export function twinkle(x: number, y: number, k: number, c = WHITE) {
  if (k <= 0) return;
  alpha(k, () => { px(x, y - 2, 1, 5, c); px(x - 2, y, 5, 1, c); });
}

/* interface em 220x140 */
export function uBox(c: Ctx, x: number, y: number, w: number, h: number, fill: string, border: string, shadow: string, u = 1.6) {
  const r = (a: number, b: number, cw: number, ch: number, col: string) => { c.fillStyle = col; c.fillRect(a, b, cw, ch); };
  r(x + 2 * u, y + h, w - 2 * u, u, shadow); r(x + w, y + 2 * u, u, h - 2 * u, shadow); r(x + w - u, y + h - u, u, u, shadow);
  r(x + u, y, w - 2 * u, h, border); r(x, y + u, w, h - 2 * u, border); r(x + 2 * u, y + u, w - 4 * u, h - 2 * u, fill); r(x + u, y + 2 * u, w - 2 * u, h - 4 * u, fill);
}
/* a Pixelify junta "fi" e "fl" numa ligadura que parece outra letra: um separador invisível evita */
export function uText(c: Ctx, x: number, y: number, size: number, str: string, fill: string, a: CanvasTextAlign = "left", wt = 700) {
  c.font = `${wt} ${size}px 'Pixelify Sans', monospace`; c.textAlign = a; c.fillStyle = fill;
  c.fillText(str.replace(/f(?=[il])/g, "f\u200c"), x, y);
}
export function uGrid(c: Ctx, grid: string[], x: number, y: number, s: number, col: string) {
  c.fillStyle = col;
  grid.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") c.fillRect(x + i * s, y + j * s, s + 0.03, s + 0.03); }));
}
export const ICON = {
  check: ["......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."],
  bell: ["..#..", ".###.", ".###.", "#####", "..#.."],
  doc: ["####.", "#..##", "#.###", "#...#", "#.#.#", "#...#", "#####"],
  key: [".##....", "#..####", ".##.#.#"],
  lock: [".###.", "#...#", "#####", "##.##", "#####"],
  sun: ["#.#.#", ".###.", "#####", ".###.", "#.#.#"],
  moon: [".##..", "##...", "##...", "##...", ".##.."],
};

/* contador no alto e balão com digitação, nas cores do Praxis (azul, diferente dos outros cards) */
export const UI = { fill: "#eaf1ff", border: X.azul, shadow: "#2a46a8", ink: X.noite, soft: "#c9d6f5" };
export function counter(c: Ctx, label: string, draw: (x: number, y: number) => void, value: string) {
  uBox(c, 70, 8, 80, 21, UI.fill, UI.border, UI.shadow);
  uText(c, 75, 16.6, 5.4, label, X.azulE);
  draw(75, 19.6);
  uText(c, 145, 26, 7, value, UI.ink, "right");
}
export function balloon(c: Ctx, t: number, p: number, msgs: [number, string][], at: [number, number] = [118, 104]) {
  let mi = 0;
  msgs.forEach(([a], i) => { if (p >= a) mi = i; });
  const [m0, full] = msgs[mi], shown = full.slice(0, R(full.length * seg(p, m0, m0 + 0.045))), [l1, l2 = ""] = shown.split("|");
  const [bx0, by0] = at, bw = 90;
  uBox(c, bx0, by0, bw, 29, UI.fill, UI.border, UI.shadow);
  uText(c, bx0 + 5, by0 + 12.6, 7.4, l1, UI.ink, "left", 500);
  uText(c, bx0 + 5, by0 + 23.6, 7.4, l2, UI.ink, "left", 500);
  if (shown.length === full.length && Math.floor(t * 3) % 2 === 0) {
    c.fillStyle = X.azul; c.beginPath(); c.moveTo(bx0 + bw - 8, by0 + 22); c.lineTo(bx0 + bw - 3, by0 + 22); c.lineTo(bx0 + bw - 5.5, by0 + 25.5); c.fill();
  }
}

/* quadro: cena em baixa resolução ampliada sem suavizar, depois a interface por cima */
const LO = new WeakMap<Cv, Cv>();
export function frame(cv: Cv, t: number, cycle: number, fadeCol: string, scene: (p: number) => void, ui: (c: Ctx, p: number, fade: number) => void) {
  let lo = LO.get(cv);
  if (!lo) { lo = document.createElement("canvas"); lo.width = CW; lo.height = CH; LO.set(cv, lo); }
  G = lo.getContext("2d")!;
  G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.imageSmoothingEnabled = false;
  const p = (t % cycle) / cycle;
  scene(p);
  const fade = Math.max(seg(p, 0.965, 1), 1 - seg(p, 0, 0.03));
  if (fade > 0) alpha(fade, () => px(0, 0, CW, CH, fadeCol));
  const out = cv.getContext("2d")!;
  out.setTransform(1, 0, 0, 1, 0, 0); out.imageSmoothingEnabled = false; out.clearRect(0, 0, cv.width, cv.height);
  out.drawImage(lo, 0, 0, cv.width, cv.height);
  out.setTransform(cv.width / 220, 0, 0, cv.height / 140, 0, 0);
  out.globalAlpha = 1 - fade;
  ui(out, p, fade);
  out.globalAlpha = 1;
}
export const U = 220 / CW, V = 140 / CH;

/* ---------- pessoas da Alvorada Verde ---------- */

export type Pose = "idle" | "walk" | "hold" | "type" | "wave" | "up" | "point";
export type Face = "n" | "happy" | "blink";
export type Who = "livia" | "rafael" | "helena" | "cliente";

const P = {
  livia: { skin: "#a8693f", hair: "#2a1a16", shirt: "#f2994a", pants: "#2f3a66", shoes: "#f2eee6", badge: X.verde },
  rafael: { skin: "#e3a882", hair: "#3b2a22", shirt: "#8fb3f0", pants: "#3a4160", shoes: "#2a2232", badge: X.azulE },
  helena: { skin: "#f1c6a4", hair: "#d4d9e6", shirt: "#6d4bd8", pants: "#262c44", shoes: "#2a2232", badge: X.ambar },
  cliente: { skin: "#c98b62", hair: "#55525e", shirt: "#f4c542", pants: "#7a6a52", shoes: "#4a3426", badge: "" },
};
const BLUSH = "#f2939a", MOUTH = "#9c3b4a", TONGUE = "#e06a7a", GLASS = "#3b3f63", TIE = "#1d3a8a";

export const PW = 22, PH = 32;
export function person(who: Who, pose: Pose = "idle", f = 0, face: Face = "n") {
  const o = P[who], HL = ramp(o.hair).l;
  return spr(`P${who}${pose}${f}${face}`, PW, PH, () => {
    const S: Shape[] = [], L = 5, lt = 30 - L, bt = lt - 7, hy = bt - 5.5, sk = o.skin, hr = o.hair, sh = o.shirt, ey = R(hy);
    const dot = (x: number, y: number, c = EYE): Shape => ({ t: "r", x, y, w: 1, h: 1, c });
    // cabelo de trás
    if (who === "livia") {
      S.push({ t: "e", cx: 11, cy: hy + 0.6, rx: 8.2, ry: 7.2, c: hr });
      for (const [x, y] of [[3.2, hy + 4], [18.8, hy + 4], [4, hy + 6.4], [18, hy + 6.4]]) S.push({ t: "e", cx: x, cy: y, rx: 1.8, ry: 1.8, c: hr });
      S.push({ t: "e", cx: 11, cy: hy - 7.6, rx: 3.4, ry: 2.8, c: hr });
    }
    if (who === "helena") S.push({ t: "e", cx: 11, cy: hy + 1.4, rx: 8.2, ry: 7, c: hr }, { t: "r", x: 3.2, y: hy, w: 15.6, h: 6.4, c: hr });
    // pernas: no passo, uma perna sobe um pixel
    const lh = pose === "walk" ? (f % 2 ? [L, L - 1] : [L - 1, L]) : [L, L];
    S.push({ t: "r", x: 7, y: lt, w: 3.6, h: lh[0], c: o.pants }, { t: "r", x: 11.4, y: lt, w: 3.6, h: lh[1], c: o.pants });
    S.push({ t: "r", x: 6.2, y: lt + lh[0], w: 4.6, h: 2, c: o.shoes }, { t: "r", x: 11.2, y: lt + lh[1], w: 4.6, h: 2, c: o.shoes });
    // tronco
    S.push({ t: "e", cx: 11, cy: bt + 3, rx: 5.6, ry: 3.6, c: sh }, { t: "r", x: 5.4, y: bt + 3, w: 11.2, h: lt - bt - 2, c: sh });
    if (who === "rafael") S.push({ t: "p", p: [[9, bt], [13, bt], [11, bt + 2.6]], c: "#dbe6ff" }, { t: "r", x: 10.4, y: bt + 2, w: 1.4, h: 4.6, c: TIE }, dot(10, bt + 6, TIE), dot(11, bt + 6, TIE));
    if (who === "helena") S.push({ t: "p", p: [[8.6, bt], [13.4, bt], [11, bt + 4.4]], c: WHITE }, dot(11, bt + 5, ramp(sh).d), dot(11, bt + 6.6, ramp(sh).d));
    // braços
    const up = f % 2 ? 4 : 1;
    const A = ({
      idle: [[5, bt + 6.4], [17, bt + 6.4]], walk: [[5 + (f % 2 ? 0.6 : -0.6), bt + 6.4], [17 + (f % 2 ? -0.6 : 0.6), bt + 6.4]],
      hold: [[8.6, bt + 4.2], [13.4, bt + 4.2]], type: [[8 - (f % 2), bt + 4.6 - (f % 2)], [14 + (f % 2), bt + 4.6 - ((f + 1) % 2)]],
      wave: [[5, bt + 6.4], [19, bt - 5 + (f % 2)]], up: [[3.4, bt - 5], [18.6, bt - 5]], point: [[5, bt + 6.4], [20.4, bt + 0.6]],
    } as Record<Pose, [number, number][]>)[pose];
    void up;
    A.forEach(([ex, eY], i) => {
      const sx = i ? 16.4 : 5.6;
      S.push({ t: "s", x1: sx, y1: bt + 1.6, x2: ex, y2: eY, r: 1.5, c: sh }, { t: "e", cx: ex, cy: eY + 0.8, rx: 1.45, ry: 1.45, c: sk });
    });
    // crachá preso no peito
    if (o.badge) S.push({ t: "r", x: 13, y: bt + 3.4, w: 2.4, h: 3, c: o.badge }, dot(13.7, bt + 4, WHITE), dot(14.4, bt + 4, WHITE));
    if (who === "cliente") S.push({ t: "r", x: 9, y: bt, w: 4, h: 1.6, c: "#ffe28a" }, dot(11, bt + 2, "#c98a10"), dot(11, bt + 4, "#c98a10"));
    // cabeça e rosto
    S.push({ t: "e", cx: 11, cy: hy, rx: 6.8, ry: 6.3, c: sk });
    if (face === "happy") S.push(dot(7, ey + 1), dot(8, ey), dot(9, ey + 1), dot(13, ey + 1), dot(14, ey), dot(15, ey + 1));
    else if (face === "blink") S.push({ t: "r", x: 7, y: ey + 1, w: 2, h: 1, c: EYE }, { t: "r", x: 13, y: ey + 1, w: 2, h: 1, c: EYE });
    else S.push({ t: "r", x: 7, y: ey, w: 2, h: 2, c: EYE }, { t: "r", x: 13, y: ey, w: 2, h: 2, c: EYE }, dot(7, ey, WHITE), dot(13, ey, WHITE));
    if (who === "rafael") S.push({ t: "e", cx: 11, cy: hy + 4.6, rx: 5.4, ry: 2.4, c: hr }, { t: "r", x: 4.4, y: hy + 1, w: 1.6, h: 3, c: hr }, { t: "r", x: 16, y: hy + 1, w: 1.6, h: 3, c: hr });
    else if (who === "cliente") S.push({ t: "r", x: 8.6, y: ey + 2.2, w: 4.8, h: 1.2, c: hr }, { t: "r", x: 4.4, y: hy - 1, w: 1.6, h: 3, c: hr }, { t: "r", x: 16, y: hy - 1, w: 1.6, h: 3, c: hr });
    else S.push({ t: "r", x: 5, y: ey + 2, w: 2, h: 1, c: BLUSH }, { t: "r", x: 15, y: ey + 2, w: 2, h: 1, c: BLUSH });
    if (face === "happy") S.push({ t: "r", x: 9, y: ey + 3, w: 4, h: 1, c: MOUTH }, { t: "r", x: 10, y: ey + 4, w: 2, h: 1, c: TONGUE });
    else S.push({ t: "r", x: 10, y: ey + 3, w: 2, h: 1, c: MOUTH });
    if (who === "helena") {
      // armação fina, só o contorno
      for (const gx of [6, 12]) S.push({ t: "r", x: gx, y: ey - 1, w: 4, h: 1, c: GLASS }, { t: "r", x: gx, y: ey + 2, w: 4, h: 1, c: GLASS }, { t: "r", x: gx, y: ey - 1, w: 1, h: 4, c: GLASS }, { t: "r", x: gx + 3, y: ey - 1, w: 1, h: 4, c: GLASS });
      S.push({ t: "r", x: 10, y: ey, w: 2, h: 1, c: GLASS });
    }
    // cabelo da frente
    if (who === "livia")
      S.push({ t: "e", cx: 11, cy: hy - 3.4, rx: 7.4, ry: 3.8, c: hr },
        { t: "e", cx: 5.4, cy: hy - 1.4, rx: 1.8, ry: 2, c: hr }, { t: "e", cx: 16.6, cy: hy - 1.4, rx: 1.8, ry: 2, c: hr }, { t: "e", cx: 8.4, cy: hy - 1.6, rx: 1.6, ry: 1.4, c: hr },
        { t: "r", x: 9, y: hy - 6.2, w: 4, h: 1.2, c: X.ambar },
        { t: "r", x: 7, y: ey - 6, w: 3, h: 1, c: HL }, { t: "r", x: 5, y: ey - 4, w: 1, h: 2, c: HL }, dot(14, ey - 5, HL), dot(10, ey - 9, HL));
    if (who === "cliente")
      S.push({ t: "e", cx: 11, cy: hy - 4, rx: 7, ry: 3, c: hr }, { t: "r", x: 7, y: ey - 6, w: 3, h: 1, c: "#9a98a6" }, dot(14, ey - 6, "#9a98a6"), dot(5, ey - 4, "#9a98a6"));
    if (who === "rafael")
      S.push({ t: "e", cx: 11, cy: hy - 3.6, rx: 7.2, ry: 3.4, c: hr }, { t: "p", p: [[12, hy - 6.8], [18.2, hy - 3.6], [13, hy - 1.8]], c: hr },
        { t: "r", x: 6, y: ey - 6, w: 4, h: 1, c: HL }, dot(5, ey - 5, HL), dot(15, ey - 6, HL));
    if (who === "helena")
      S.push({ t: "e", cx: 10.4, cy: hy - 3.6, rx: 7.6, ry: 3.6, c: hr }, { t: "p", p: [[3.6, hy - 3.6], [12, hy - 4.6], [4.4, hy + 1.6]], c: hr },
        { t: "r", x: 9, y: ey - 7, w: 4, h: 1, c: WHITE }, dot(6, ey - 5, WHITE), dot(15, ey - 6, WHITE));
    return S;
  }, [BLUSH, MOUTH, TONGUE, GLASS, X.ambar, HL, "#ffe28a", "#c98a10", "#9a98a6"]);
}

/* versão pequena (13x17) para cenas com vários andares */
export function mini(who: Who, f = 0, face: Face = "n") {
  const o = P[who];
  return spr(`m${who}${f}${face}`, 13, 17, () => {
    const S: Shape[] = [], hr = o.hair, dot = (x: number, y: number, c = EYE): Shape => ({ t: "r", x, y, w: 1, h: 1, c });
    if (who === "livia") S.push({ t: "e", cx: 6.5, cy: 5.4, rx: 5, ry: 4.4, c: hr }, { t: "e", cx: 6.5, cy: 0.9, rx: 2, ry: 1.5, c: hr });
    if (who === "helena") S.push({ t: "e", cx: 6.5, cy: 5.8, rx: 5, ry: 4.6, c: hr });
    S.push({ t: "r", x: 3.6, y: 13.2, w: 2.4, h: 2.6, c: o.pants }, { t: "r", x: 7, y: 13.2, w: 2.4, h: 2.6, c: o.pants });
    S.push({ t: "e", cx: 6.5, cy: 10.4, rx: 3.8, ry: 2.4, c: o.shirt }, { t: "r", x: 2.8, y: 10.4, w: 7.4, h: 3.2, c: o.shirt });
    const up = f % 2;
    S.push({ t: "e", cx: 3.4 + up * 0.6, cy: 12.6 - up, rx: 1, ry: 1, c: o.skin }, { t: "e", cx: 9.6 - (1 - up) * 0.6, cy: 12.6 - (1 - up), rx: 1, ry: 1, c: o.skin });
    if (o.badge) S.push(dot(8, 11, o.badge));
    S.push({ t: "e", cx: 6.5, cy: 5.6, rx: 4.2, ry: 3.9, c: o.skin });
    if (face === "blink") S.push(dot(4, 6), dot(9, 6)); else if (face === "happy") S.push(dot(4, 5), dot(9, 5), dot(5, 6, "#9c3b4a"), dot(8, 6, "#9c3b4a"));
    else S.push({ t: "r", x: 4, y: 5, w: 1, h: 2, c: EYE }, { t: "r", x: 8, y: 5, w: 1, h: 2, c: EYE });
    if (who === "rafael") S.push({ t: "e", cx: 6.5, cy: 8.6, rx: 3.2, ry: 1.3, c: hr });
    else S.push(dot(2, 7, "#f2939a"), dot(10, 7, "#f2939a"));
    if (who === "livia") S.push({ t: "e", cx: 6.5, cy: 3.2, rx: 4.6, ry: 2.2, c: hr }, dot(6, 0, X.ambar), dot(7, 0, X.ambar));
    if (who === "rafael") S.push({ t: "e", cx: 6.5, cy: 3, rx: 4.6, ry: 2.2, c: hr }, { t: "r", x: 2, y: 3, w: 1.2, h: 3, c: hr }, { t: "r", x: 9.8, y: 3, w: 1.2, h: 3, c: hr });
    if (who === "helena") S.push({ t: "e", cx: 6, cy: 3, rx: 4.8, ry: 2.2, c: hr }, { t: "r", x: 3, y: 4.6, w: 3, h: 1, c: "#3b3f63" }, { t: "r", x: 7, y: 4.6, w: 3, h: 1, c: "#3b3f63" });
    return S;
  }, ["#f2939a", "#9c3b4a", X.ambar, "#3b3f63", X.verde, X.azulE]);
}

/* ---------- cena ---------- */

/* A parede é cor chapada. Quem conta a história são os pontos: o que a equipe registra forma uma página,
   a página vira o Rafael quando ele sai, e o mesmo desenho passa para a Lívia. */
const WALL = 62; // linha do piso: onde se pisa
const DOOR = { x: 3, w: 15, top: 22 };
const D2 = { x: 22, w: 28, top: 51 }, D1 = { x: 52, w: 28, top: 51 };
const SEAT2 = 34, SEAT1 = 64;

type Tom = { wall: string; floor: string; edge: string; dot: string; dot2: string };
const CLARO: Tom = { wall: "#edf2f8", floor: "#dbe4f1", edge: "#c3d0e4", dot: "#1f55d6", dot2: "#7ea2f2" };
const NOITE: Tom = { wall: "#050a18", floor: "#0b1430", edge: "#1a2850", dot: "#6d94fa", dot2: "#38549f" };
const AZUL: Tom = { wall: "#1f55d6", floor: "#1a48b8", edge: "#3f70e6", dot: "#ffffff", dot2: "#a9c3ff" };

/* troca de cor em retícula: quadradinhos crescem da direita, de onde estão os pontos, até fechar a parede */
function ambiente(de: Tom, para: Tom, k: number) {
  const chao = (m: Tom) => { px(0, 0, CW, WALL, m.wall); px(0, WALL, CW, CH - WALL, m.floor); px(0, WALL, CW, 1, m.edge); };
  if (k >= 1) { chao(para); return; }
  chao(de);
  if (k <= 0) return;
  for (let y = 0; y < CH; y += 4) for (let x = 0; x < CW; x += 4) {
    const d = Math.hypot(x - 106, (y - 32) * 1.2) / 125, s = R(4 * cl(k * 2 - d * 1.05));
    if (s > 0) px(x + (4 - s) / 2, y + (4 - s) / 2, s, s, y >= WALL ? para.floor : para.wall);
  }
}

/* ---------- pontos ---------- */
type Pt = [number, number];
const OX = 84, OY = 6;
function forma(dentro: (x: number, y: number) => boolean): Pt[] {
  const o: Pt[] = [];
  for (let j = 0; j < 26; j++) for (let i = 0; i < 22; i++) if (dentro(i, j)) o.push([OX + i * 2, OY + j * 2]);
  return o;
}
const elip = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const busto = (x: number, y: number, cx: number, top: number, k: number) =>
  elip(x, y, cx, top + 5 * k, 4.4 * k, 5 * k) || (y > top + 11.4 * k && y <= top + 23 * k && elip(x, y, cx, top + 23 * k, 9.6 * k, 11.6 * k));
const FORMAS = {
  pagina: forma((x, y) => x > 2 && x < 19 && y > 1 && y < 24 && !(x + (24 - y) > 36) && !([6, 9, 12, 15].includes(y) && x > 5 && x < (y === 15 ? 12 : 16))),
  rafael: forma((x, y) => busto(x, y, 10.5, 1, 1)),
  certo: forma((x, y) => { const a = (x - 2) - (y - 13), b = (x - 8) + (y - 19); return (Math.abs(a) <= 2.4 && x >= 1 && x <= 9 && y >= 11) || (Math.abs(b) <= 2.4 && x >= 7 && y >= 4 && y <= 22); }),
  // o (x) da marca
  marca: forma((x, y) => {
    const par = (px0: number, lado: number) => { const d = Math.hypot((x - px0) / 5.4, (y - 12.5) / 12.2); return d <= 1.02 && d >= 0.62 && (x - px0) * lado > 1; };
    return par(6.6, -1) || par(14.4, 1) || ((Math.abs((x - 10.5) - (y - 12.5)) <= 2 || Math.abs((x - 10.5) + (y - 12.5)) <= 2) && Math.abs(y - 12.5) <= 3.6);
  }),
};
/* todas as formas com o mesmo número de pontos: os que sobram se empilham e somem dentro do desenho */
const N = Math.max(...Object.values(FORMAS).map(f => f.length));
const LUG = Object.fromEntries(Object.entries(FORMAS).map(([k, f]) => {
  const o = [...f].sort((a, b) => a[0] + a[1] * 0.35 - b[0] - b[1] * 0.35);
  return [k, Array.from({ length: N }, (_, i) => o[Math.floor((i * o.length) / N)])];
})) as Record<keyof typeof FORMAS, Pt[]>;

const ENTRA = 0.07, SAI = 0.35, VOO = 0.075; // janela em que os pontos nascem nos notebooks
const nasce = (i: number) => ENTRA + hash(i, 3) * (SAI - ENTRA - VOO);
const doRafael = (i: number) => hash(i, 9) < 0.5;
const TROCAS: [number, keyof typeof FORMAS, keyof typeof FORMAS][] = [[0.43, "pagina", "rafael"], [0.735, "rafael", "certo"], [0.865, "certo", "marca"]];

function pontos(p: number, t: number, tom: Tom) {
  for (let i = 0; i < N; i++) {
    const n = nasce(i), k = seg(p, n, n + VOO);
    if (k <= 0) continue;
    let [x, y] = LUG.pagina[i], px0 = x, py0 = y, voa = false;
    if (k < 1) {
      const d = doRafael(i) ? D2 : D1, sx = d.x + d.w - 8, sy = d.top - 7, e = eio(k), e0 = eio(Math.max(0, k - 0.07)), h = 12 + hash(i, 5) * 14;
      px0 = lerp(sx, x, e0); py0 = lerp(sy, y, e0) - Math.sin(e0 * PI) * h;
      const tx = x, ty = y; x = lerp(sx, tx, e); y = lerp(sy, ty, e) - Math.sin(e * PI) * h; voa = true;
    } else for (const [a, de, para] of TROCAS) {
      const m = seg(p, a + hash(i, 7) * 0.022, a + 0.036 + hash(i, 7) * 0.022);
      if (m <= 0) break;
      const A = LUG[de][i], B = LUG[para][i], giro = (hash(i, 11) - 0.5) * 16;
      const em = (u: number): Pt => { const e = eio(u), s = Math.sin(e * PI); return [lerp(A[0], B[0], e) + s * giro, lerp(A[1], B[1], e) - s * (4 + giro * 0.5)]; };
      px0 = em(Math.max(0, m - 0.1))[0]; py0 = em(Math.max(0, m - 0.1))[1]; [x, y] = em(m); voa = m < 1;
    }
    if (voa) alpha(0.35, () => px(px0, py0, 1, 1, tom.dot));
    // uma onda de brilho passa pelo desenho parado, na diagonal
    const onda = Math.sin(t * 1.7 - (x + y) * 0.11);
    px(x, y, 1, 1, voa || onda > -0.35 ? tom.dot : tom.dot2);
  }
}

/* ---------- peças ---------- */
const BOXSP = () => spr("q4-box", 14, 14, () => [
  { t: "e", cx: 4, cy: 3.6, rx: 2.4, ry: 3.2, c: "#2f8a5a" }, { t: "e", cx: 6.6, cy: 2.6, rx: 1.8, ry: 2.6, c: "#56c784" },
  { t: "r", x: 8.8, y: 1.2, w: 3, h: 4.6, c: "#f4f6ff" }, { t: "r", x: 8.8, y: 1.2, w: 3, h: 1.1, c: X.azulE },
  { t: "r", x: 0, y: 5.4, w: 14, h: 8.6, c: "#c99a5b" }, { t: "r", x: 0, y: 5.4, w: 14, h: 1.4, c: "#ddb070" }, { t: "r", x: 6, y: 5.4, w: 2, h: 8.6, c: "#e8d2a0" },
], ["#e8d2a0", "#ddb070", "#f4f6ff"]);
const LAPTOP = (on: boolean) => spr("q4-lap" + on, 13, 10, () => [
  { t: "r", x: 1, y: 0, w: 11, h: 8.4, c: "#c3c9da" }, { t: "r", x: 0, y: 8.4, w: 13, h: 1.6, c: "#8b93ad" },
  { t: "r", x: 5, y: 3, w: 3, h: 3, c: on ? X.azul : "#9aa3bf" }, { t: "r", x: 5.8, y: 3.8, w: 1.4, h: 1.4, c: on ? "#eaf1ff" : "#c3c9da" },
], [X.azul, "#eaf1ff", "#9aa3bf"]);
const CHAIR = () => spr("q4-chair", 18, 25, () => [
  { t: "e", cx: 4, cy: 4, rx: 3.4, ry: 3.4, c: "#56639a" }, { t: "e", cx: 14, cy: 4, rx: 3.4, ry: 3.4, c: "#56639a" },
  { t: "r", x: 0.8, y: 4, w: 16.4, h: 9, c: "#56639a" }, { t: "r", x: 4, y: 0.6, w: 10, h: 4, c: "#56639a" },
  { t: "r", x: 3, y: 3, w: 12, h: 8, c: "#6573ab" }, { t: "r", x: 0, y: 13.5, w: 18, h: 3.4, c: "#45507c" }, { t: "r", x: 8, y: 17, w: 2, h: 5, c: "#8b93ad" },
  { t: "r", x: 2, y: 21.4, w: 14, h: 1.6, c: "#8b93ad" }, { t: "e", cx: 2.5, cy: 23.6, rx: 1.4, ry: 1.2, c: "#2b3656" }, { t: "e", cx: 15.5, cy: 23.6, rx: 1.4, ry: 1.2, c: "#2b3656" },
], ["#8b93ad", "#6573ab"]);
const DESK = () => spr("q5-desk", 32, 13, () => [
  { t: "r", x: 3, y: 3, w: 2.6, h: 9, c: "#b9c4dc" }, { t: "r", x: 26.4, y: 3, w: 2.6, h: 9, c: "#b9c4dc" },
  { t: "r", x: 1, y: 1, w: 30, h: 3, c: "#f7f9fd" },
], ["#f7f9fd"]);
function mesa(d: { x: number; w: number; top: number }, ligado: boolean) {
  put(LAPTOP(ligado), d.x + d.w - 14, d.top - 9);
  put(DESK(), d.x - 2, d.top - 1);
}

/* ---------- roteiro ---------- */
type St = { x: number; pose: Pose; a: number; seated: boolean };
const DOORX = DOOR.x + DOOR.w / 2;
const digita = (p: number, a: number, b: number): Pose => (p > a && p < b ? "type" : "idle");
function rafael(p: number): St | null {
  if (p < 0.38) return { x: SEAT2, pose: digita(p, 0.05, 0.32), a: 1, seated: true };
  if (p < 0.41) return { x: SEAT2, pose: "idle", a: 1, seated: false };
  if (p < 0.51) return { x: lerp(SEAT2, DOORX, eio(seg(p, 0.41, 0.51))), pose: "walk", a: 1, seated: false };
  if (p < 0.55) return { x: DOORX, pose: "hold", a: 1 - seg(p, 0.525, 0.55), seated: false };
  return null;
}
function livia(p: number): St | null {
  if (p < 0.585) return null;
  if (p < 0.6) return { x: DOORX, pose: "idle", a: seg(p, 0.585, 0.6), seated: false };
  if (p < 0.67) return { x: lerp(DOORX, SEAT2, eio(seg(p, 0.6, 0.67))), pose: "walk", a: 1, seated: false };
  if (p < 0.69) return { x: SEAT2, pose: "idle", a: 1, seated: false };
  return { x: SEAT2, pose: p > 0.88 ? "up" : digita(p, 0.79, 0.86), a: 1, seated: true };
}

const CY = 16;
export function drawPraxisEscritorio(cv: HTMLCanvasElement, t: number, tr: Tr) {
  frame(cv, t, CY, CLARO.wall, (p) => {
    const f = Math.floor(t * 6);
    // claro no trabalho, noite quando ele vai embora, claro de novo com a Lívia, azul no fim
    const M: [number, Tom, Tom][] = [[0.45, CLARO, NOITE], [0.6, NOITE, CLARO], [0.86, CLARO, AZUL]];
    let atual = M[0];
    for (const m of M) if (p >= m[0]) atual = m;
    const k = seg(p, atual[0], atual[0] + 0.06), tom = k > 0.45 ? atual[2] : atual[1];
    ambiente(atual[1], atual[2], k);
    // porta: abre quando alguém passa
    const open = Math.max(seg(p, 0.49, 0.51) * (1 - seg(p, 0.55, 0.57)), seg(p, 0.565, 0.585) * (1 - seg(p, 0.615, 0.635)));
    px(DOOR.x - 1, DOOR.top - 1, DOOR.w + 2, WALL - DOOR.top + 1, tom.edge);
    px(DOOR.x, DOOR.top, DOOR.w, WALL - DOOR.top, open > 0 ? "#ffe7b3" : tom.floor);
    const lw = R(DOOR.w * (1 - 0.78 * eo(open)));
    px(DOOR.x, DOOR.top, lw, WALL - DOOR.top, "#3a63d8"); px(DOOR.x, DOOR.top, 1, WALL - DOOR.top, "#5d84ee"); px(DOOR.x + lw - 1, DOOR.top, 1, WALL - DOOR.top, "#2b4db4");
    if (lw > 6) px(DOOR.x + lw - 4, DOOR.top + 21, 2, 2, "#ffffff");
    pontos(p, t, tom);
    // o que ficou desce do desenho para a Lívia, ponto a ponto
    if (p > 0.685 && p < 0.8) for (let i = 0; i < 70; i++) {
      const a = 0.69 + hash(i, 21) * 0.06, u = seg(p, a, a + 0.045);
      if (u <= 0 || u >= 1) continue;
      const o = LUG.rafael[Math.floor(hash(i, 23) * N)];
      for (let s = 1; s >= 0; s--) {
        const e = eio(Math.max(0, u - s * 0.07)), x = lerp(o[0], SEAT2 + 2, e), y = lerp(o[1], 32, e) - Math.sin(e * PI) * (14 + hash(i, 25) * 10);
        alpha(s ? 0.35 : 1, () => px(x, y, 1, 1, tom.dot));
      }
    }
    // Helena
    const bye = p > 0.48 && p < 0.54, busyH = p > 0.05 && p < 0.33;
    put(CHAIR(), SEAT1 - 9, 39);
    put(person("helena", bye ? "wave" : busyH ? "type" : p > 0.9 ? "up" : "idle", f, p > 0.88 || bye ? "happy" : t % 3.1 < 0.12 ? "blink" : "n"), SEAT1 - 11, WALL - 35);
    mesa(D1, true);
    // a mesa do Rafael, depois da Lívia
    put(CHAIR(), SEAT2 - 9, 39);
    const rf = rafael(p), lv = livia(p);
    const pega = D2.x - 1, leva = !!rf && !rf.seated && rf.x < pega;
    const mostra = (who: Who, st: St, carry: boolean, face: Face) => {
      const bob = st.pose === "walk" && f % 2 ? -1 : 0, y = st.seated ? WALL - 35 : WALL - 32;
      alpha(st.a, () => {
        put(person(who, carry ? "hold" : st.pose, f, face), st.x - 11, y + bob);
        if (carry) put(BOXSP(), st.x - 7, y + 16 + bob);
      });
    };
    if (rf?.seated) mostra("rafael", rf, false, t % 2.7 < 0.12 ? "blink" : "n");
    if (lv?.seated) mostra("livia", lv, false, p > 0.78 ? "happy" : t % 2.9 < 0.12 ? "blink" : "n");
    mesa(D2, !!rf?.seated || (!!lv?.seated && p > 0.7));
    // a caixa espera no chão, ao lado da mesa, e ele a pega quando passa; de pé, todos passam na frente da mesa
    if (p > 0.355 && p < 0.55 && !leva && rf) put(BOXSP(), D2.x - 16, WALL - 12 - R((1 - eo(seg(p, 0.355, 0.37))) * 5));
    if (rf && !rf.seated) mostra("rafael", rf, leva, p > 0.49 && p < 0.54 ? "happy" : "n");
    if (lv && !lv.seated) mostra("livia", lv, false, "n");
    if (p > 0.745) sparks(SEAT2, 24, seg(p, 0.745, 0.79), 12, 9, [tom.dot, tom.dot2]);
  }, (c: Ctx, p) => {
    balloon(c, p * CY, p, [
      [0, tr("Cada um sabe|uma parte.", "Everyone knows|a piece.")],
      [0.07, tr("Tudo vira registro|no Praxis.", "It all becomes a|record in Praxis.")],
      [0.36, tr("Um dia, o Rafael|muda de emprego.", "One day, Rafael|moves on.")],
      [0.47, tr("Ele vai. O que|ele sabia, fica.", "He leaves. What|he knew stays.")],
      [0.575, tr("Dias depois,|chega a Lívia.", "Days later,|Lívia arrives.")],
      [0.7, tr("No 1º dia, ela já|tem tudo à mão.", "On day one, it's|all at hand.")],
      [0.86, tr("O que a equipe|sabe, fica.", "What the team|knows, stays.")],
    ], [118, 104]);
  });
}
