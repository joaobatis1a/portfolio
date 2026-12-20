/* Praxis, card do portfólio: "Quem sai, o saber fica".
   Pixel art no mesmo padrão do Benevo, do PONTE e do Confluência: cena em 132x84 células (5 px cada no canvas
   de 660x420), sprites com sombreado em 4 tons e contorno na cor de cada peça, interface em Pixelify Sans.
   A parede do escritório da Alvorada Verde: o que a Helena e o Rafael fazem vira ficha no arquivo do Praxis;
   o Rafael sai com a caixa e as gavetas dele continuam acesas; dias depois a Lívia senta na mesa dele e recebe tudo. */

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

const WALL = 62; // linha do rodapé: onde se pisa
const DOOR = { x: 2, w: 15, top: 22 };
const WIN = { x: 26, y: 13, w: 12, h: 20 };
const CAB = { x: 98, y: 15, w: 28, h: 47 };
const D2 = { x: 23, w: 33, top: 51 }, D1 = { x: 59, w: 33, top: 51 };
const SEAT2 = 35, SEAT1 = 71;
const DRY = (k: number) => CAB.y + 6 + k * 10; // gaveta k (0 é a de cima)

function wall() {
  return once("q4-wall", CW, CH, () => {
    // parede: azul-acinzentado claro, mais escura nos cantos e com papel de listras finas
    for (let y = 0; y < WALL; y++) for (let x = 0; x < CW; x++) {
      const v = Math.min(1, (Math.abs(x - 66) / 66) ** 2 * 0.6 + (y < 12 ? (12 - y) / 40 : 0));
      let c = mix("#e4eaf7", "#c9d3ea", v);
      if (x % 6 === 0 && y > 5 && y < 43) c = mix(c, "#cbd5ec", 0.5);
      px(x, y, 1, 1, c);
    }
    // sanca
    px(0, 0, CW, 2, "#b7c3df"); px(0, 2, CW, 2, "#eef3ff"); px(0, 4, CW, 1, "#c3cfea");
    // faixa de luz da janela na parede
    alpha(0.16, () => { for (let y = 5; y < WALL; y++) { const k = (y - 5) * 0.55; px(WIN.x + WIN.w + 3 + k, y, 7, 1, "#fff6d8"); } });
    // lambri com almofadas
    px(0, 43, CW, WALL - 43, "#cbd5ec"); px(0, 43, CW, 2, "#f4f7ff"); px(0, 45, CW, 1, "#a9b6d6");
    for (let x = 3; x < CW; x += 13) { px(x, 48, 10, 9, "#bfcae6"); px(x, 48, 10, 1, "#a9b6d6"); px(x, 48, 1, 9, "#a9b6d6"); px(x + 1, 56, 9, 1, "#e2e8f6"); px(x + 9, 49, 1, 8, "#e2e8f6"); }
    px(0, WALL - 3, CW, 3, "#9fadd0"); px(0, WALL - 3, CW, 1, "#c3cfea");
    // piso de tábuas, mais claro perto da parede e com reflexo da janela
    for (let y = WALL; y < CH; y++) {
      const row = Math.floor((y - WALL) / 4), off = (row * 13) % 22;
      for (let x = 0; x < CW; x++) {
        const seam = (y - WALL) % 4 === 3 || (x + off) % 22 === 0;
        let c = row % 2 ? "#c48a50" : "#cf9659";
        const plank = hash(Math.floor((x + off) / 22), row);
        if (plank > 0.75) c = "#d4a066"; else if (plank < 0.18) c = "#bd844c";
        if (hash(x, y) > 0.93) c = mix(c, "#9a6538", 0.4);
        if ((y - WALL) % 4 === 0 && !seam) c = mix(c, "#f0c48e", 0.35);
        c = mix(c, "#6e4628", Math.max(0, (y - WALL - 6) / 60));
        px(x, y, 1, 1, seam ? "#9a6538" : c);
      }
    }
    alpha(0.3, () => px(0, WALL, CW, 1, "#3a2410"));
    alpha(0.16, () => { for (let y = WALL; y < CH; y++) { const k = (y - WALL) * 0.9; px(WIN.x + 2 + k, y, WIN.w + 4, 1, "#fff1c4"); } });
    // tapete com barra e losangos
    px(21, 65, 76, 11, "#24397a"); px(22, 66, 74, 9, "#3a59b4");
    px(23, 67, 72, 1, "#8fb0ff"); px(23, 73, 72, 1, "#8fb0ff");
    for (let x = 27; x < 93; x += 8) { px(x + 2, 69, 1, 1, "#8fb0ff"); px(x + 1, 70, 3, 1, "#8fb0ff"); px(x + 2, 71, 1, 1, "#8fb0ff"); }
    for (let x = 21; x < 97; x += 2) { px(x, 76, 1, 1, "#c9d6f5"); px(x, 64, 1, 1, "#c9d6f5"); }
    // porta: batente com sombra e placa
    px(DOOR.x - 3, DOOR.top - 3, DOOR.w + 6, WALL - DOOR.top + 3, "#a9b6d6");
    px(DOOR.x - 2, DOOR.top - 2, DOOR.w + 4, WALL - DOOR.top + 2, "#f6f8ff"); px(DOOR.x - 2, DOOR.top - 2, DOOR.w + 4, 1, WHITE);
    px(DOOR.x + DOOR.w + 1, DOOR.top - 1, 1, WALL - DOOR.top + 1, "#c3cfea"); px(DOOR.x - 2, DOOR.top - 2, 1, WALL - DOOR.top + 2, WHITE);
    // janela com cortinas, parapeito e vaso
    const { x, y, w, h } = WIN;
    px(x - 3, y - 3, w + 6, h + 6, "#a9b6d6");
    px(x - 2, y - 2, w + 4, h + 4, "#f6f8ff");
    for (let yy = y; yy < y + h; yy++) px(x, yy, w, 1, mix("#7fb6ea", "#d4eafc", (yy - y) / h));
    px(x + 2, y + 3, 3, 1, WHITE); px(x + 1, y + 4, 5, 1, WHITE); px(x + 8, y + 5, 2, 1, WHITE); px(x + 7, y + 6, 4, 1, "#eef6ff");
    for (const [bx, bw, bh] of [[0, 3, 7], [3, 3, 10], [6, 3, 5], [9, 3, 8]]) {
      px(x + bx, y + h - 5 - bh, bw, bh, "#6a83b4"); px(x + bx, y + h - 5 - bh, 1, bh, "#8ea4cc");
      for (let q = y + h - 4 - bh; q < y + h - 6; q += 2) px(x + bx + 1, q, Math.max(1, bw - 2), 1, "#c4d2ec");
    }
    px(x, y + h - 5, w, 5, "#2f8fc0"); px(x, y + h - 5, w, 1, "#7cc8ea"); px(x + 3, y + h - 3, 3, 1, "#7cc8ea"); px(x + 9, y + h - 2, 3, 1, "#7cc8ea");
    px(x + w / 2 - 0.5, y, 1, h, "#f6f8ff"); px(x, y + 9, w, 1, "#f6f8ff");
    px(x - 4, y + h + 2, w + 8, 2, "#f6f8ff"); px(x - 4, y + h + 4, w + 8, 1, "#a9b6d6");
    // cortinas
    px(x - 6, y - 5, w + 12, 2, "#8b95b3"); px(x - 7, y - 5, 1, 2, "#6f7a99"); px(x + w + 6, y - 5, 1, 2, "#6f7a99");
    for (const cx0 of [x - 6, x + w + 2]) for (let k = 0; k < 4; k++) px(cx0 + k, y - 3, 1, h + 8, k % 2 ? "#f3d7a8" : "#e6c08a");
    // quadro branco com moldura e post-its
    px(55, 18, 40, 21, "#6f7a99"); px(56, 19, 38, 19, "#9aa3bf"); px(57, 20, 36, 17, "#f8faff"); px(57, 20, 36, 1, WHITE);
    px(55, 39, 40, 2, "#8b95b3"); px(60, 38, 6, 1, X.azulE); px(68, 38, 4, 1, "#e8457a");
    ([[60, 23, "#ffe066"], [67, 22, "#ff9ec0"], [74, 24, "#8fe0b0"], [82, 22, "#8fb0ff"], [87, 28, "#ffe066"]] as [number, number, string][]).forEach(([a, b, c]) => {
      px(a + 1, b + 1, 5, 5, "#00000018"); px(a, b, 5, 5, c); px(a, b, 5, 1, ramp(c).l); px(a + 4, b + 4, 1, 1, ramp(c).m); px(a + 1, b + 2, 3, 1, ramp(c).d);
    });
    px(60, 31, 14, 1, "#9aa3bf"); px(60, 33, 10, 1, "#9aa3bf"); px(77, 31, 12, 1, "#9aa3bf"); line(78, 34, 88, 33, X.azulE);
    // quadro do prédio da Alvorada Verde, acima do arquivo
    px(101, 3, 22, 10, "#8a5a3c"); px(102, 4, 20, 8, "#eaf6ee");
    px(102, 9, 20, 3, "#7cc48f"); px(108, 5, 7, 6, "#f6f8ff"); px(108, 5, 7, 1, "#2f8a5a"); for (let q = 0; q < 3; q++) px(109 + q * 2, 7, 1, 3, "#8fb0ff");
    px(104, 7, 2, 3, "#2f8a5a"); px(118, 6, 2, 4, "#2f8a5a");
    alpha(0.25, () => px(102, 13, 22, 1, "#3a4466"));
    // arquivo do Praxis: corpo com contorno, rodapé e gavetas com puxador de metal
    const C = CAB;
    alpha(0.3, () => px(C.x + 2, WALL, C.w, 2, "#3a2410"));
    px(C.x - 1, C.y - 1, C.w + 2, C.h + 1, "#1a2c6e");
    px(C.x, C.y, C.w, C.h, "#3557c4"); px(C.x, C.y, C.w, 3, "#6d94fa"); px(C.x, C.y, C.w, 1, "#9bb7ff"); px(C.x, C.y + 3, C.w, 1, "#2a46a8");
    px(C.x, C.y + 3, 1, C.h - 3, "#5a80ec"); px(C.x + C.w - 2, C.y + 3, 2, C.h - 3, "#26409a");
    for (let k = 0; k < 4; k++) {
      const yy = DRY(k);
      px(C.x + 3, yy, C.w - 6, 9, "#22398f"); px(C.x + 4, yy + 1, C.w - 8, 7, "#3e64d2"); px(C.x + 4, yy + 1, C.w - 8, 1, "#6d94fa"); px(C.x + 4, yy + 7, C.w - 8, 1, "#2f50b8");
      px(C.x + 10, yy + 2, 8, 3, "#eaf1ff"); px(C.x + 11, yy + 3, 5, 1, "#9aa3bf");
      px(C.x + 10, yy + 6, 8, 1, "#c9d6f5"); px(C.x + 10, yy + 6, 8, 0.5, WHITE); px(C.x + 9, yy + 5.5, 1, 1.5, "#8b93ad"); px(C.x + 18, yy + 5.5, 1, 1.5, "#8b93ad");
    }
    px(C.x, C.y + C.h - 2, C.w, 2, "#1f3480");
  });
}

/* ---------- peças ---------- */
const GL: Record<string, string[]> = {
  doc: ["###.", "#.##", "#..#", "####"], ok: ["...#", "..#.", "#.#.", ".#.."], key: ["##..", "#####", "##.#", "...."], bell: [".##.", ".##.", "####", ".#.."],
};
const CHIP = (c: string, g: string) => spr(`q4-chip${c}${g}`, 9, 9, () => {
  const S: Shape[] = [{ t: "r", x: 0.5, y: 1, w: 8, h: 7, c }, { t: "r", x: 1, y: 0.5, w: 7, h: 8, c }];
  GL[g].forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") S.push({ t: "r", x: 2.5 + x, y: 2.5 + y, w: 1, h: 1, c: WHITE }); }));
  return S;
});
const BOXSP = () => spr("q4-box", 14, 14, () => [
  { t: "e", cx: 4, cy: 3.6, rx: 2.4, ry: 3.2, c: "#2f8a5a" }, { t: "e", cx: 6.6, cy: 2.6, rx: 1.8, ry: 2.6, c: "#56c784" },
  { t: "r", x: 8.8, y: 1.2, w: 3, h: 4.6, c: "#f4f6ff" }, { t: "r", x: 8.8, y: 1.2, w: 3, h: 1.1, c: X.azulE },
  { t: "r", x: 0, y: 5.4, w: 14, h: 8.6, c: "#c99a5b" }, { t: "r", x: 0, y: 5.4, w: 14, h: 1.4, c: "#ddb070" }, { t: "r", x: 6, y: 5.4, w: 2, h: 8.6, c: "#e8d2a0" },
], ["#e8d2a0", "#ddb070", "#f4f6ff"]);
const MUG = (c: string) => spr("q4-mug" + c, 7, 6, () => [
  { t: "e", cx: 5.2, cy: 2.8, rx: 1.8, ry: 1.8, c }, { t: "e", cx: 5.2, cy: 2.8, rx: 0.8, ry: 0.8, c: "" },
  { t: "r", x: 0, y: 0.5, w: 5, h: 5.5, c }, { t: "r", x: 0.6, y: 0.5, w: 3.8, h: 0.8, c: "#4a2a16" },
]);
const LAPTOP = (on: boolean) => spr("q4-lap" + on, 13, 10, () => [
  { t: "r", x: 1, y: 0, w: 11, h: 8.4, c: "#c3c9da" }, { t: "r", x: 0, y: 8.4, w: 13, h: 1.6, c: "#8b93ad" },
  { t: "r", x: 5, y: 3, w: 3, h: 3, c: on ? X.azul : "#9aa3bf" }, { t: "r", x: 5.8, y: 3.8, w: 1.4, h: 1.4, c: on ? "#eaf1ff" : "#c3c9da" },
], [X.azul, "#eaf1ff", "#9aa3bf"]);
const CHAIR = () => spr("q4-chair", 18, 25, () => [
  { t: "e", cx: 4, cy: 4, rx: 3.4, ry: 3.4, c: "#56639a" }, { t: "e", cx: 14, cy: 4, rx: 3.4, ry: 3.4, c: "#56639a" },
  { t: "r", x: 0.8, y: 4, w: 16.4, h: 9, c: "#56639a" }, { t: "r", x: 4, y: 0.6, w: 10, h: 4, c: "#56639a" },
  { t: "r", x: 3, y: 3, w: 12, h: 8, c: "#6573ab" }, { t: "r", x: 8.5, y: 13, w: 1, h: 1, c: "#3a4466" },
  { t: "r", x: 0, y: 13.5, w: 18, h: 3.4, c: "#45507c" }, { t: "r", x: 8, y: 17, w: 2, h: 5, c: "#8b93ad" },
  { t: "r", x: 2, y: 21.4, w: 14, h: 1.6, c: "#8b93ad" }, { t: "e", cx: 2.5, cy: 23.6, rx: 1.4, ry: 1.2, c: "#2b3656" }, { t: "e", cx: 15.5, cy: 23.6, rx: 1.4, ry: 1.2, c: "#2b3656" },
  { t: "e", cx: 9, cy: 23.6, rx: 1.4, ry: 1.2, c: "#2b3656" },
], ["#8b93ad", "#6573ab"]);
const PLANT = () => spr("q4-plant", 16, 26, () => [
  { t: "e", cx: 8, cy: 8, rx: 4, ry: 7, c: "#2f8a5a" }, { t: "e", cx: 3.6, cy: 11, rx: 3.4, ry: 5, c: "#3a9a66" }, { t: "e", cx: 12.4, cy: 10.5, rx: 3.4, ry: 5.4, c: "#3a9a66" },
  { t: "e", cx: 5.6, cy: 5, rx: 2.4, ry: 4, c: "#56c784" }, { t: "e", cx: 10.8, cy: 4.4, rx: 2.2, ry: 4, c: "#56c784" },
  { t: "s", x1: 8, y1: 7, x2: 8, y2: 16, r: 0.5, c: "#24704a" },
  { t: "p", p: [[2, 16], [14, 16], [12, 26]], c: "#d07a48" }, { t: "p", p: [[2, 16], [12, 26], [4, 26]], c: "#d07a48" }, { t: "r", x: 1.4, y: 15.4, w: 13.2, h: 2.4, c: "#e08e5c" },
], ["#24704a"]);
const CACTUS = () => spr("q4-cactus", 6, 7, () => [
  { t: "e", cx: 3, cy: 2.4, rx: 1.6, ry: 2.4, c: "#4fa86e" }, { t: "r", x: 1, y: 4, w: 4, h: 3, c: "#e08e5c" },
]);

function chair(cx: number) { put(CHAIR(), cx - 9, 39); }
function desk(d: { x: number; w: number; top: number }, mug: string | null, glow: number, t: number) {
  const { x, w, top } = d;
  alpha(0.25, () => px(x + 1, WALL, w, 2, "#3a2410"));
  // notebook de costas para nós, à direita de quem senta
  const lx = x + w - 14;
  if (glow > 0) alpha(glow * 0.22, () => ell(lx + 6.5, top - 5, 11, 7, X.azulC));
  put(LAPTOP(glow > 0.5), lx, top - 10);
  // tampo de madeira clara
  px(x - 1, top - 1, w + 2, 1, "#8a5a3c");
  px(x - 1, top, w + 2, 3, "#e3c49b"); px(x - 1, top, w + 2, 1, "#f3dcb8"); px(x - 1, top + 2, w + 2, 1, "#c9a273"); px(x - 1, top + 3, w + 2, 1, "#8a5a3c");
  // gaveteiro à esquerda e pés de metal à direita
  px(x + 1, top + 4, 11, WALL - top - 4, "#8a5a3c"); px(x + 2, top + 4, 9, WALL - top - 5, "#d8b48a");
  for (let k = 0; k < 2; k++) { const yy = top + 5 + k * 3.5; px(x + 2, yy, 9, 3, "#e3c49b"); px(x + 2, yy + 3, 9, 0.5, "#a87a50"); px(x + 5, yy + 1, 3, 1, "#8b93ad"); }
  px(x + w - 4, top + 4, 2, WALL - top - 4, "#9aa3bf"); px(x + w - 4, top + 4, 1, WALL - top - 4, "#c3c9da");
  px(x + w - 6, WALL - 1, 6, 1, "#7a83a0");
  // papel e caneca com vapor
  px(x + 3, top - 1, 7, 1, WHITE); px(x + 4, top - 2, 6, 1, "#eef2fb"); px(x + 5, top - 2, 3, 0.5, "#9aa3bf");
  if (mug) {
    const mx = x + 12; put(MUG(mug), mx, top - 6);
    for (let k = 0; k < 2; k++) { const s = (t * 0.6 + k * 0.5) % 1; alpha((1 - s) * 0.55, () => px(mx + 1.5 + k + Math.sin(s * 6 + k), top - 8 - s * 7, 1, 1, WHITE)); }
  }
}

/* ---------- roteiro ---------- */
type Chip = { at: number; from: "h" | "r" | "c" | "l"; to: "c" | "l"; col: string; g: string };
const HC = X.ambar, RC = X.azul, LC = X.verdeE, GLS = ["doc", "ok", "key", "bell"];
const CHIPS: Chip[] = [];
for (let k = 0; k < 8; k++) CHIPS.push({ at: 0.07 + k * 0.032, from: k % 2 ? "r" : "h", to: "c", col: k % 2 ? RC : HC, g: GLS[(k >> 1) % 4] });
for (let k = 0; k < 5; k++) CHIPS.push({ at: 0.7 + k * 0.026, from: "c", to: "l", col: k < 4 ? RC : HC, g: GLS[k % 4] });
CHIPS.push({ at: 0.86, from: "l", to: "c", col: LC, g: "ok" });
const FLY = 0.07;

type St = { x: number; pose: Pose; a: number; seated: boolean };
const DOORX = DOOR.x + DOOR.w / 2;
function rafael(p: number): St | null {
  if (p < 0.38) return { x: SEAT2, pose: CHIPS.some(c => c.from === "r" && p > c.at - 0.05 && p < c.at + 0.01) ? "type" : "idle", a: 1, seated: true };
  if (p < 0.42) return { x: SEAT2, pose: "idle", a: 1, seated: false };
  if (p < 0.52) return { x: lerp(SEAT2, DOORX, eio(seg(p, 0.42, 0.52))), pose: "walk", a: 1, seated: false };
  if (p < 0.56) return { x: DOORX, pose: "hold", a: 1 - seg(p, 0.535, 0.56), seated: false };
  return null;
}
function livia(p: number): St | null {
  if (p < 0.585) return null;
  if (p < 0.6) return { x: DOORX, pose: "idle", a: seg(p, 0.585, 0.6), seated: false };
  if (p < 0.67) return { x: lerp(DOORX, SEAT2, eio(seg(p, 0.6, 0.67))), pose: "walk", a: 1, seated: false };
  if (p < 0.69) return { x: SEAT2, pose: "idle", a: 1, seated: false };
  return { x: SEAT2, pose: p > 0.88 ? "up" : CHIPS.some(c => c.from === "l" && p > c.at - 0.05 && p < c.at + 0.01) ? "type" : "idle", a: 1, seated: true };
}
const lap = (d: { x: number; w: number; top: number }): [number, number] => [d.x + d.w - 12, d.top - 16];
const CABT = (n: number): [number, number] => [CAB.x + 4 + (n % 2) * 11, DRY(3 - (Math.floor(n / 2) % 4)) - 0.5];
const HEADL = (): [number, number] => [SEAT2 - 4, 22];


/* ---------- painel "Saber guardado": um documento por ficha, na cor de quem registrou ---------- */
function docs(c: Ctx, p: number, t: number, tr: Tr) {
  const x0 = 64, y0 = 7, w = 92, h = 22;
  uBox(c, x0, y0, w, h, UI.fill, UI.border, UI.shadow);
  uText(c, x0 + 5, y0 + 8.6, 5.2, tr("SABER GUARDADO", "KNOWLEDGE KEPT"), X.azulE);
  const reg = CHIPS.filter(q => q.to === "c"), n = reg.filter(q => p >= q.at + FLY).length;
  uText(c, x0 + w - 5, y0 + 18.4, 7, `${n}`, UI.ink, "right");
  const DOC = ["####.", "#..##", "#...#", "#.#.#", "#...#", "#####"], FILL = ["####.", "#####", "#####", "#####", "#####", "#####"];
  reg.forEach((q, i) => {
    const x = x0 + 5 + i * 7.6, y = y0 + 11.2, on = p >= q.at + FLY, bump = on ? Math.max(0, 1 - (p - q.at - FLY) / 0.03) : 0;
    const keep = q.col === RC && p > 0.47 && p < 0.66;
    c.save(); c.translate(x + 2.6, y + 3.2); c.scale(1 + bump * 0.4, 1 + bump * 0.4); c.translate(-x - 2.6, -y - 3.2);
    if (on) { uGrid(c, FILL, x, y, 1.05, q.col); uGrid(c, ["....", "....", ".##.", "....", ".##."], x + 0.4, y, 1.05, "#ffffff"); }
    else uGrid(c, DOC, x, y, 1.05, "#c9d6f5");
    if (keep) { const ga = c.globalAlpha; c.globalAlpha = ga * (0.4 + 0.4 * Math.sin(t * 7)); c.strokeStyle = X.azulC; c.lineWidth = 0.8; c.strokeRect(x - 1, y - 1, 7.2, 8.4); c.globalAlpha = ga; }
    c.restore();
  });
}

const CY = 16;
export function drawPraxisEscritorio(cv: HTMLCanvasElement, t: number, tr: Tr) {
  frame(cv, t, CY, "#dfe6f5", (p) => {
    put(wall(), 0, 0);
    const f = Math.floor(t * 6);
    // gavetas acendem conforme as fichas chegam; quando o Rafael sai, as dele pulsam
    const arrived = CHIPS.filter(c => c.to === "c" && p >= c.at + FLY);
    const pulse = seg(p, 0.44, 0.48) * (1 - seg(p, 0.62, 0.66));
    for (let k = 0; k < 4; k++) {
      const got = arrived.slice(k * 2, k * 2 + 2);
      if (!got.length) continue;
      const yy = DRY(3 - k), hasR = got.some(c => c.col === RC);
      alpha(0.5 + (hasR ? pulse * (0.3 + 0.3 * Math.sin(t * 7)) : 0), () => { px(CAB.x + 4, yy + 1, CAB.w - 8, 7, X.azulC); px(CAB.x + 10, yy + 2, 8, 3, "#eaf1ff"); });
      got.forEach((c, i) => { px(CAB.x + 5 + i * 15, yy + 2, 3, 5, c.col); px(CAB.x + 5 + i * 15, yy + 2, 3, 1, ramp(c.col).l); });
    }
    alpha(0.55 + 0.45 * Math.sin(t * 2.4), () => px(CAB.x + 2, CAB.y + 1, CAB.w - 4, 1, "#eaf1ff"));
    if (pulse > 0) alpha(pulse * (0.5 + 0.4 * Math.sin(t * 7)), () => { px(CAB.x - 1, CAB.y - 1, CAB.w + 2, 1, X.azulC); px(CAB.x - 1, CAB.y + CAB.h, CAB.w + 2, 1, X.azulC); px(CAB.x - 1, CAB.y, 1, CAB.h, X.azulC); px(CAB.x + CAB.w, CAB.y, 1, CAB.h, X.azulC); });
    put(PLANT(), 124, WALL - 26); put(CACTUS(), WIN.x + WIN.w - 6, WIN.y + WIN.h - 3);
    // relógio e calendário: o tempo corre enquanto a mesa está vazia
    const fast = p > 0.545 && p < 0.6;
    { const cx = DOORX, cy = 13; ell(cx, cy + 0.6, 4.4, 4.4, "#a9b6d6"); ell(cx, cy, 4.4, 4.4, "#3a4466"); ell(cx, cy, 3.4, 3.4, "#f6f8ff"); px(cx - 0.5, cy - 3, 1, 1, "#9aa3bf"); px(cx - 0.5, cy + 2, 1, 1, "#9aa3bf"); px(cx - 3, cy - 0.5, 1, 1, "#9aa3bf"); px(cx + 2, cy - 0.5, 1, 1, "#9aa3bf");
      const a1 = fast ? t * 30 : t * 0.5, a2 = fast ? t * 3 : 0.9;
      line(cx, cy, cx + Math.cos(a1) * 2.6, cy + Math.sin(a1) * 2.6, EYE); line(cx, cy, cx + Math.cos(a2) * 1.6, cy + Math.sin(a2) * 1.6, X.verm); }
    { const kx = 46, ky = 24; px(kx, ky, 8, 10, "#f6f8ff"); px(kx, ky, 8, 3, "#e8457a"); px(kx + 1, ky - 1, 1, 2, "#3a4466"); px(kx + 6, ky - 1, 1, 2, "#3a4466");
      for (let q = 0; q < 3; q++) px(kx + 1, ky + 4 + q * 2, q === 1 ? 4 : 6, 1, "#9aa3bf");
      if (fast) { const k = (t * 5) % 1; alpha(1 - k, () => px(kx, ky + 3 - R(k * 7), 8, R(7 - k * 5), "#e9eef8")); } }
    // porta: abre quando alguém passa
    const open = Math.max(seg(p, 0.5, 0.52) * (1 - seg(p, 0.56, 0.58)), seg(p, 0.565, 0.585) * (1 - seg(p, 0.615, 0.635)));
    px(DOOR.x, DOOR.top, DOOR.w, WALL - DOOR.top, "#2b3656");
    if (open > 0) { px(DOOR.x + 1, DOOR.top + 1, DOOR.w - 2, WALL - DOOR.top - 1, "#3a4670"); alpha(0.5, () => px(DOOR.x + 2, WALL - 8, DOOR.w - 4, 8, "#f6e3b0")); }
    const lw = R(DOOR.w * (1 - 0.72 * eo(open)));
    px(DOOR.x, DOOR.top, lw, WALL - DOOR.top, "#9a6a46"); px(DOOR.x, DOOR.top, lw, 1, "#b8845a");
    if (lw > 6) { px(DOOR.x + 2, DOOR.top + 3, lw - 4, 16, "#8a5a3c"); px(DOOR.x + 2, DOOR.top + 23, lw - 4, 18, "#8a5a3c"); px(DOOR.x + 3, DOOR.top + 4, lw - 6, 14, "#a8744e"); px(DOOR.x + 3, DOOR.top + 24, lw - 6, 16, "#a8744e"); px(DOOR.x + lw - 3, DOOR.top + 22, 2, 2, "#f2c94c"); }
    else px(DOOR.x + lw - 1, DOOR.top, 1, WALL - DOOR.top, "#6e4628");
    // Helena: cadeira, ela e a mesa
    chair(SEAT1);
    const busyH = CHIPS.some(c => c.from === "h" && p > c.at - 0.05 && p < c.at + 0.01);
    const bye = p > 0.49 && p < 0.545;
    put(person("helena", bye ? "wave" : busyH ? "type" : p > 0.9 ? "up" : "idle", f, p > 0.88 || bye ? "happy" : t % 3.1 < 0.12 ? "blink" : "n"), SEAT1 - 11, WALL - 35);
    desk(D1, "#f2994a", 1, t);
    // mesa do Rafael (depois da Lívia)
    chair(SEAT2);
    const rf = rafael(p), lv = livia(p);
    const rFace: Face = p > 0.5 && p < 0.545 ? "happy" : t % 2.7 < 0.12 ? "blink" : "n";
    const lFace: Face = p > 0.78 ? "happy" : t % 2.9 < 0.12 ? "blink" : "n";
    const drawWho = (who: Who, st: St, carry: boolean, face: Face) => {
      const bob = st.pose === "walk" && f % 2 ? -1 : 0, y = st.seated ? WALL - 35 : WALL - 32;
      alpha(st.a, () => {
        put(person(who, carry ? "hold" : st.pose, f, face), st.x - 11, y + bob);
        if (carry) put(BOXSP(), st.x - 7, y + 16 + bob);
      });
    };
    if (rf) drawWho("rafael", rf, !rf.seated && rf.x < D2.x - 2, rFace);
    if (lv) drawWho("livia", lv, false, lFace);
    const ocupada = !!(rf && rf.seated) || !!(lv && lv.seated);
    desk(D2, p < 0.355 ? "#8fb3f0" : p > 0.74 ? "#4ade80" : null, ocupada ? (lv ? seg(p, 0.69, 0.72) : 1) : 0, t);
    // a caixa aparece na mesa antes de ele levantar
    // a caixa espera no chão, ao lado da mesa, e ele a pega quando passa
    const pegou = !!rf && !rf.seated && rf.x < D2.x - 2;
    if (p > 0.355 && p < 0.56 && !pegou) put(BOXSP(), D2.x - 14, WALL - 14 - R((1 - eo(seg(p, 0.355, 0.37))) * 5));
    sparks(D2.x + 13, D2.top - 4, seg(p, 0.74, 0.78), 8, 5, [X.verde, WHITE]);
    // fichas voando com rastro
    let ci = 0;
    CHIPS.forEach((c, n) => {
      const idx = c.to === "c" ? ci++ : -1;
      const k = seg(p, c.at, c.at + FLY);
      if (k <= 0 || k >= 1) return;
      const a = c.from === "h" ? lap(D1) : c.from === "c" ? CABT((n - 8) * 2 % 8) : lap(D2);
      const b = c.to === "c" ? CABT(idx) : HEADL();
      const hgt = c.from === "r" || c.to === "l" ? 16 : 10;
      for (let s = 3; s >= 0; s--) {
        const kk = Math.max(0, k - s * 0.045), e = eio(kk), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - Math.sin(kk * PI) * hgt;
        if (s) alpha(0.3 / s, () => px(x + 3, y + 3, 3, 3, c.col)); else put(CHIP(c.col, c.g), x, y);
      }
    });
    CHIPS.forEach(c => { if (c.to === "l") sparks(SEAT2, 26, seg(p, c.at + FLY, c.at + FLY + 0.035), 10, 8, [c.col, WHITE]); });
    arrived.forEach((c, i) => { const [x, y] = CABT(i); sparks(x + 4, y + 4, seg(p, c.at + FLY, c.at + FLY + 0.03), 8, 5, [c.col, WHITE]); });
    if (p > 0.88) for (let q = 0; q < 5; q++) twinkle(30 + q * 20, 12 + (q % 2) * 8, Math.max(0, Math.sin(t * 4 + q * 1.6)) * seg(p, 0.88, 0.91));
    void hash; void CW; void CH;
  }, (c: Ctx, p) => {
    docs(c, p, p * CY, tr);
    balloon(c, p * CY, p, [
      [0, tr("Cada um sabe|uma parte.", "Everyone knows|a piece.")],
      [0.07, tr("Tudo vira registro|no Praxis.", "It all becomes a|record in Praxis.")],
      [0.36, tr("Um dia, o Rafael|muda de emprego.", "One day, Rafael|moves on.")],
      [0.47, tr("Ele vai. O que|ele sabia, fica.", "He leaves. What|he knew stays.")],
      [0.575, tr("Dias depois,|chega a Lívia.", "Days later,|Lívia arrives.")],
      [0.7, tr("No 1º dia, ela já|tem tudo à mão.", "On day one, it's|all at hand.")],
      [0.86, tr("O que a equipe|sabe, fica.", "What the team|knows, stays.")],
    ], [12, 104]);
  });
}
