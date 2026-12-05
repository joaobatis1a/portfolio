/* Benevo, card do portfólio: "Varal de janela em janela".
   Pixel art no mesmo padrão do LimpAttack: cena em 132x84 células (5 px cada no canvas de 660x420),
   sprites montados com formas simples, sombreado em 4 tons e contorno na cor de cada peça. */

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
function band(y0: number, cols: string[], h: number) {
  cols.forEach((c, i) => {
    px(0, y0 + i * h, CW, h, c);
    if (i) for (let x = i % 2; x < CW; x += 2) px(x, y0 + i * h, 1, 1, cols[i - 1]);
  });
}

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
function hsl2h([h, s, l]: [number, number, number]) {
  h = ((h % 360) + 360) % 360; s = cl(s); l = cl(l);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map(v => R((v + m) * 255).toString(16).padStart(2, "0")).join("");
}
const hueTo = (h: number, t: number, a: number) => { const d = ((t - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), a); };
type Ramp = { l: string; m: string; d: string; o: string };
const RMP: Record<string, Ramp> = {};
function ramp(c: string): Ramp {
  if (RMP[c]) return RMP[c];
  const [h, s, l] = r2hsl(h2r(c));
  return (RMP[c] = {
    l: hsl2h([hueTo(h, 50, 8), s * 0.95, l + (1 - l) * 0.3]),
    m: hsl2h([hueTo(h, 250, 8), Math.min(1, s * 1.04), l * 0.86]),
    d: hsl2h([hueTo(h, 250, 16), Math.min(1, s * 1.1), l * 0.7]),
    o: hsl2h([hueTo(h, 260, 26), Math.min(1, s * 1.05 + 0.08), l * 0.34]),
  });
}

/* motor de sprite */
function bx(s: Shape): [number, number, number, number] {
  if (s.t === "e") return [s.cx - s.rx, s.cy - s.ry, s.cx + s.rx, s.cy + s.ry];
  if (s.t === "s") return [Math.min(s.x1, s.x2) - s.r, Math.min(s.y1, s.y2) - s.r, Math.max(s.x1, s.x2) + s.r, Math.max(s.y1, s.y2) + s.r];
  if (s.t === "r") return [s.x, s.y, s.x + s.w, s.y + s.h];
  const xs = s.p.map(q => q[0]), ys = s.p.map(q => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function hit(s: Shape, x: number, y: number): boolean {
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
const EYE = "#2b1b2e", WHITE = "#ffffff";
function spr(key: string, W: number, H: number, make: () => Shape[], flatExtra: string[] = []): HTMLCanvasElement {
  if (SP[key]) return SP[key];
  const g: (string | null)[] = new Array(W * H).fill(null);
  for (const s of make()) {
    const b = bx(s);
    for (let y = Math.max(0, Math.floor(b[1])); y <= Math.min(H - 1, Math.ceil(b[3])); y++)
      for (let x = Math.max(0, Math.floor(b[0])); x <= Math.min(W - 1, Math.ceil(b[2])); x++) if (hit(s, x + 0.5, y + 0.5)) g[y * W + x] = s.c;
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
    if (nb) out[i] = nb === WHITE ? "#5a5470" : flat.has(nb) ? EYE : ramp(nb).o;
  }
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  out.forEach((col, i) => { if (col) { c.fillStyle = col; c.fillRect(i % W, Math.floor(i / W), 1, 1); } });
  return (SP[key] = cv);
}
function put(s: HTMLCanvasElement, x: number, y: number, flip = false, a = 1) {
  if (a <= 0) return;
  G.save(); G.globalAlpha = a;
  if (flip) { G.translate(R(x) + s.width, R(y)); G.scale(-1, 1); G.drawImage(s, 0, 0); } else G.drawImage(s, R(x), R(y));
  G.restore();
}

/* elenco */
type Person = { id: string; kid?: boolean; skin: string; hair: string; shirt: string; pants: string; shoes: string; style: "long" | "puffs" };
const ANA: Person = { id: "a", skin: "#dca27a", hair: "#4a2a1c", shirt: "#2aa198", pants: "#34406b", shoes: "#f2eee6", style: "long" };
const CARLA: Person = { id: "c", kid: true, skin: "#8f5b3e", hair: "#24160f", shirt: "#a98be0", pants: "#3d5a8c", shoes: "#f3b73a", style: "puffs" };
type Pose = "idle" | "up" | "wave" | "pull" | "hold";
function person(o: Person, pose: Pose = "idle", f = 0, face: "n" | "happy" | "blink" = "n") {
  const HL = ramp(o.hair).l;
  return spr(`P${o.id}${pose}${f}${face}`, 22, 32, () => {
    const S: Shape[] = [], L = o.kid ? 2 : 5, lt = 30 - L, bt = lt - 7, hy = bt - 5.5, sk = o.skin, hr = o.hair, sh = o.shirt, ey = R(hy);
    if (o.style === "long") S.push({ t: "e", cx: 11, cy: hy + 1, rx: 8, ry: 7.4, c: hr }, { t: "r", x: 3.6, y: hy, w: 14.8, h: bt + 5 - hy, c: hr });
    else S.push({ t: "e", cx: 3.4, cy: hy - 4.4, rx: 3.4, ry: 3.4, c: hr }, { t: "e", cx: 18.6, cy: hy - 4.4, rx: 3.4, ry: 3.4, c: hr });
    const lh = [L, L];
    S.push({ t: "r", x: 7, y: lt, w: 3.6, h: lh[0], c: o.pants }, { t: "r", x: 11.4, y: lt, w: 3.6, h: lh[1], c: o.pants });
    S.push({ t: "r", x: 6.2, y: lt + lh[0], w: 4.6, h: 2, c: o.shoes }, { t: "r", x: 11.2, y: lt + lh[1], w: 4.6, h: 2, c: o.shoes });
    S.push({ t: "e", cx: 11, cy: bt + 3, rx: 5.6, ry: 3.6, c: sh }, { t: "r", x: 5.4, y: bt + 3, w: 11.2, h: lt - bt - 2, c: sh });
    if (o.id === "a") S.push({ t: "r", x: 12, y: bt + 3, w: 2, h: 1, c: "#f3b73a" }, { t: "r", x: 12.5, y: bt + 4, w: 1, h: 1, c: "#f3b73a" });
    const up = f % 2 ? 4 : 1;
    const A: [number, number][] = {
      idle: [[5, bt + 6.4], [17, bt + 6.4]], up: [[3.4, bt - 5], [18.6, bt - 5]], wave: [[5, bt + 6.4], [19, bt - 5 + (f % 2)]], pull: [[4.4, bt - up], [17.6, bt - 5 + up]], hold: [[8.6, bt + 4.2], [13.4, bt + 4.2]],
    }[pose] as [number, number][];
    A.forEach(([ex, eY], i) => {
      const sx = i ? 16.4 : 5.6;
      S.push({ t: "s", x1: sx, y1: bt + 1.6, x2: ex, y2: eY, r: 1.5, c: sh }, { t: "e", cx: ex, cy: eY + 0.8, rx: 1.45, ry: 1.45, c: sk });
    });
    S.push({ t: "e", cx: 11, cy: hy, rx: 6.8, ry: 6.3, c: sk });
    const dot = (x: number, y: number, c = EYE): Shape => ({ t: "r", x, y, w: 1, h: 1, c });
    if (face === "happy") S.push(dot(7, ey + 1), dot(8, ey), dot(9, ey + 1), dot(12, ey + 1), dot(13, ey), dot(14, ey + 1));
    else if (face === "blink") S.push({ t: "r", x: 7, y: ey + 1, w: 2, h: 1, c: EYE }, { t: "r", x: 13, y: ey + 1, w: 2, h: 1, c: EYE });
    else S.push({ t: "r", x: 7, y: ey, w: 2, h: 2, c: EYE }, { t: "r", x: 13, y: ey, w: 2, h: 2, c: EYE }, dot(7, ey, WHITE), dot(13, ey, WHITE));
    S.push({ t: "r", x: 5, y: ey + 2, w: 2, h: 1, c: "#f2939a" }, { t: "r", x: 15, y: ey + 2, w: 2, h: 1, c: "#f2939a" });
    if (face === "happy") S.push({ t: "r", x: 9, y: ey + 3, w: 4, h: 1, c: "#9c3b4a" }, { t: "r", x: 10, y: ey + 4, w: 2, h: 1, c: "#e06a7a" });
    else S.push({ t: "r", x: 10, y: ey + 3, w: 2, h: 1, c: "#9c3b4a" });
    if (o.style === "long")
      S.push({ t: "e", cx: 11, cy: hy - 3.2, rx: 7.5, ry: 3.9, c: hr }, { t: "r", x: 4, y: hy - 3, w: 2.2, h: 7, c: hr }, { t: "r", x: 15.8, y: hy - 3, w: 2.2, h: 7, c: hr },
        { t: "p", p: [[8, hy - 3], [13, hy - 3], [9.5, hy - 0.4]], c: hr }, { t: "r", x: 6, y: ey - 6, w: 3, h: 1, c: HL }, { t: "r", x: 5, y: ey - 5, w: 1, h: 2, c: HL }, dot(14, ey - 6, HL));
    else
      S.push({ t: "e", cx: 11, cy: hy - 3.4, rx: 7.2, ry: 3.6, c: hr }, { t: "r", x: 5.4, y: hy - 5.4, w: 1, h: 2, c: "#f3b73a" }, { t: "r", x: 15.6, y: hy - 5.4, w: 1, h: 2, c: "#f3b73a" },
        { t: "r", x: 8, y: ey - 6, w: 3, h: 1, c: HL }, { t: "r", x: 1, y: ey - 7, w: 2, h: 1, c: HL }, { t: "r", x: 17, y: ey - 7, w: 2, h: 1, c: HL }, dot(9, bt + 2, WHITE), dot(9, bt + 4, WHITE));
    return S;
  }, ["#f2939a", "#9c3b4a", "#e06a7a", "#f3b73a", HL]);
}
const SUN = "#f3b73a", PINK = "#f07fa0", NAVY = "#2c4a78";
const MOLETOM = () => spr("moletom", 20, 19, () => [
  { t: "s", x1: 5, y1: 6, x2: 2.4, y2: 15.5, r: 2.2, c: SUN }, { t: "s", x1: 15, y1: 6, x2: 17.6, y2: 15.5, r: 2.2, c: SUN },
  { t: "r", x: 4, y: 5, w: 12, h: 12, c: SUN }, { t: "e", cx: 10, cy: 6, rx: 6.4, ry: 2.6, c: SUN }, { t: "e", cx: 10, cy: 3.4, rx: 4.2, ry: 3, c: SUN },
  { t: "r", x: 7, y: 5, w: 6, h: 1, c: "#d39424" }, { t: "r", x: 9.5, y: 5, w: 1, h: 11, c: "#d39424" },
  { t: "p", p: [[5, 11], [15, 11], [13.5, 15]], c: "#e6a62c" }, { t: "p", p: [[5, 11], [6.5, 15], [13.5, 15]], c: "#e6a62c" }, { t: "r", x: 9.5, y: 11, w: 1, h: 4, c: "#d39424" },
  { t: "r", x: 4, y: 16, w: 12, h: 1, c: "#d39424" }, { t: "r", x: 1, y: 16, w: 3, h: 1, c: "#d39424" }, { t: "r", x: 16, y: 16, w: 3, h: 1, c: "#d39424" },
], ["#e6a62c", "#d39424"]);
const VESTIDO = () => spr("vestido", 18, 21, () => {
  const S: Shape[] = [{ t: "r", x: 5, y: 0, w: 2, h: 4, c: PINK }, { t: "r", x: 11, y: 0, w: 2, h: 4, c: PINK }, { t: "r", x: 4, y: 4, w: 10, h: 5, c: PINK },
    { t: "r", x: 4, y: 3, w: 3, h: 1, c: PINK }, { t: "r", x: 11, y: 3, w: 3, h: 1, c: PINK },
    { t: "p", p: [[4, 10], [14, 10], [17.6, 19]], c: PINK }, { t: "p", p: [[4, 10], [0.4, 19], [17.6, 19]], c: PINK }];
  for (let x = 1.6; x < 17; x += 3) S.push({ t: "e", cx: x, cy: 19, rx: 1.7, ry: 1.4, c: "#f8b3c6" });
  S.push({ t: "r", x: 4, y: 8, w: 10, h: 2, c: "#f3d36b" }, { t: "r", x: 8, y: 7, w: 2, h: 4, c: "#e5687c" }, { t: "r", x: 7, y: 8, w: 1, h: 1, c: "#e5687c" }, { t: "r", x: 10, y: 8, w: 1, h: 1, c: "#e5687c" });
  [[6, 13], [11, 12], [8, 16], [13, 15], [4, 17], [10, 18], [6, 5], [11, 6], [15, 18], [3, 14]].forEach(([x, y], i) => S.push({ t: "r", x, y, w: 1, h: 1, c: i % 3 ? WHITE : "#ffe08a" }));
  return S;
}, ["#f3d36b", "#e5687c", "#ffe08a", "#f8b3c6"]);
const CAMISETA = () => spr("camiseta", 20, 17, () => {
  const S: Shape[] = [{ t: "p", p: [[6, 1], [0.4, 5.4], [3.6, 9.4]], c: NAVY }, { t: "p", p: [[6, 1], [3.6, 9.4], [6, 7.6]], c: NAVY },
    { t: "p", p: [[14, 1], [19.6, 5.4], [16.4, 9.4]], c: NAVY }, { t: "p", p: [[14, 1], [16.4, 9.4], [14, 7.6]], c: NAVY },
    { t: "r", x: 5, y: 1, w: 10, h: 15, c: "#f4efe4" }, { t: "e", cx: 10, cy: 1, rx: 2.8, ry: 1.8, c: NAVY }, { t: "e", cx: 10, cy: 0.6, rx: 1.8, ry: 1.2, c: "#cfc6b4" }];
  [4, 7, 10, 13].forEach(y => S.push({ t: "r", x: 5, y, w: 10, h: 1, c: "#3d6aa8" }));
  S.push({ t: "r", x: 5, y: 15, w: 10, h: 1, c: NAVY }, { t: "r", x: 10, y: 5, w: 4, h: 4, c: "#f4efe4" }, { t: "r", x: 10, y: 5, w: 4, h: 1, c: "#e2dccd" });
  [[11, 6], [13, 6], [11, 7], [12, 7], [13, 7], [12, 8]].forEach(([x, y]) => S.push({ t: "r", x, y, w: 1, h: 1, c: "#e04d63" }));
  return S;
}, ["#3d6aa8", "#cfc6b4", "#e04d63", "#e2dccd"]);
const CORACAO = () => spr("coracao", 7, 6, () => [{ t: "e", cx: 2, cy: 2, rx: 1.9, ry: 1.9, c: "#ec5a70" }, { t: "e", cx: 5, cy: 2, rx: 1.9, ry: 1.9, c: "#ec5a70" },
  { t: "p", p: [[0, 2.4], [7, 2.4], [3.5, 6]], c: "#ec5a70" }]);
const VASO = (flor: string) => spr("vaso" + flor, 8, 8, () => [{ t: "e", cx: 2, cy: 2.4, rx: 1.6, ry: 1.6, c: flor }, { t: "e", cx: 5.6, cy: 1.8, rx: 1.6, ry: 1.6, c: flor },
  { t: "e", cx: 4, cy: 3.6, rx: 1.4, ry: 1.4, c: flor }, { t: "r", x: 1, y: 3.6, w: 6, h: 1.4, c: "#5aa140" }, { t: "r", x: 1.4, y: 5, w: 5.2, h: 3, c: "#c8643f" }, { t: "r", x: 3, y: 1, w: 1, h: 1, c: WHITE }]);
const PASSARO = (f: number) => spr("ave" + f, 7, 5, () => [{ t: "e", cx: 3.5, cy: 3, rx: 2.4, ry: 1.4, c: "#3a3550" },
  f ? { t: "p", p: [[2, 3], [5, 3], [1, 0]], c: "#3a3550" } : { t: "p", p: [[2, 3], [5, 3], [3, 5]], c: "#3a3550" }, { t: "r", x: 5.6, y: 2.4, w: 1, h: 1, c: SUN }], [SUN]);

/* cenário fixo: céu do entardecer, sobrados do Recife Antigo, rua de pedra, poste e roldanas */
let STAGE: HTMLCanvasElement | null = null;
const L0: [number, number] = [36, 23], L1: [number, number] = [96, 23], GAP0 = 35, GAP1 = 101;
function stage() {
  if (STAGE) return STAGE;
  const cv = document.createElement("canvas");
  cv.width = CW; cv.height = CH;
  const prev = G;
  G = cv.getContext("2d")!;
  band(0, ["#24345f", "#2e3c72", "#3e4683", "#59508f", "#7a5a9a", "#a8648f", "#d57886", "#f29a7c", "#ffc08a"], 6);
  px(0, 54, CW, 30, "#ffc08a");
  ell(66, 9, 3.4, 3.4, "#fff3c4"); ell(67.6, 8.2, 3, 3, "#2e3c72");
  [[36, 44, 8, 16], [44, 40, 5, 20], [50, 36, 4, 24], [55, 40, 10, 20], [66, 38, 4, 22], [71, 34, 3, 26], [75, 42, 9, 18], [85, 39, 8, 21], [93, 44, 6, 16]].forEach(([x, y, w, h]) => {
    px(x, y, w, h, "#5a4a86");
    for (let yy = y + 2; yy < y + h - 2; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) if ((xx * 5 + yy * 3) % 7 < 2) px(xx, yy, 1, 1, "#ffd27a");
  });
  ell(52, 36, 2.4, 2.4, "#5a4a86"); px(51.5, 31, 1, 3, "#5a4a86"); ell(72.5, 34, 2, 2, "#5a4a86"); px(72, 30, 1, 3, "#5a4a86");
  // sobrado rosa (Ana)
  px(0, 6, 35, CH, "#e98fa4"); px(0, 6, 37, 3, "#c96f86"); px(0, 4, 33, 2, "#f4b3c2"); for (let x = 1; x < 34; x += 4) px(x, 9, 2, 2, "#c96f86");
  px(8, 15, 22, 24, "#f4e3cc"); px(11, 18, 16, 18, "#ffcf7a"); px(11, 30, 16, 6, "#f3b25f"); px(18, 18, 2, 12, "#f0bb66");
  [[4, 17], [29, 17]].forEach(([x, y]) => { px(x, y, 5, 20, "#3f9a7a"); for (let yy = y + 2; yy < y + 19; yy += 2) px(x + 1, yy, 3, 1, "#2f7a60"); });
  px(10, 48, 18, 18, "#f4e3cc"); px(11, 49, 16, 16, "#3f9a7a"); for (let yy = 51; yy < 64; yy += 2) px(12, yy, 14, 1, "#2f7a60"); px(18.5, 49, 1, 16, "#2f7a60");
  px(7, 64, 24, 2, "#2b2b3a"); for (let x = 8; x < 30; x += 3) px(x, 60, 1, 4, "#2b2b3a"); px(7, 59, 24, 1, "#2b2b3a");
  // sobrado azul (Carla)
  px(97, 6, 35, CH, "#7fb6e0"); px(95, 6, 37, 3, "#5f97c4"); px(99, 4, 33, 2, "#a9d1ef"); for (let x = 98; x < CW; x += 4) px(x, 9, 2, 2, "#5f97c4");
  px(104, 15, 20, 24, "#f4e3cc"); px(106, 18, 16, 18, "#2c3a5a");
  [[100, 17], [123, 17]].forEach(([x, y]) => { px(x, y, 5, 20, "#f3b73a"); for (let yy = y + 2; yy < y + 19; yy += 2) px(x + 1, yy, 3, 1, "#d99a26"); });
  px(106, 48, 16, 18, "#f4e3cc"); px(107, 49, 14, 16, "#f3b73a"); for (let yy = 51; yy < 64; yy += 2) px(108, yy, 12, 1, "#d99a26");
  // muro, rua e poste
  px(35, 60, 62, 24, "#d98f6a"); for (let x = 36; x < 96; x += 6) px(x, 62, 4, 22, "#cf8460");
  px(0, 74, CW, 10, "#8b7f8f"); for (let y = 75; y < CH; y += 3) for (let x = (y % 2) * 3; x < CW; x += 6) px(x, y, 4, 2, "#9d91a1");
  px(69, 40, 2, 34, "#2b2b3a"); px(66, 36, 8, 5, "#2b2b3a"); px(68, 34, 4, 2, "#2b2b3a");
  ell(L0[0], L0[1] - 1, 1.6, 1.6, "#6b6b7a"); ell(L1[0], L1[1] - 1, 1.6, 1.6, "#6b6b7a");
  G = prev;
  return (STAGE = cv);
}

/* interface por cima (em unidades 220x140), com a mesma caixa em degrau do LimpAttack e o balão em creme e coral */
function uBox(c: Ctx, x: number, y: number, w: number, h: number, fill: string, border: string, shadow: string, u = 1.6) {
  const r = (a: number, b: number, cw: number, ch: number, col: string) => { c.fillStyle = col; c.fillRect(a, b, cw, ch); };
  r(x + 2 * u, y + h, w - 2 * u, u, shadow); r(x + w, y + 2 * u, u, h - 2 * u, shadow); r(x + w - u, y + h - u, u, u, shadow);
  r(x + u, y, w - 2 * u, h, border); r(x, y + u, w, h - 2 * u, border); r(x + 2 * u, y + u, w - 4 * u, h - 2 * u, fill); r(x + u, y + 2 * u, w - 2 * u, h - 4 * u, fill);
}
function uText(c: Ctx, x: number, y: number, size: number, str: string, fill: string, a: CanvasTextAlign = "left", wt = 700) {
  c.font = `${wt} ${size}px 'Pixelify Sans', monospace`; c.textAlign = a; c.fillStyle = fill; c.fillText(str, x, y);
}
const HG = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
function uHeart(c: Ctx, x: number, y: number, fill: string, s: number) {
  HG.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") { c.fillStyle = fill; c.fillRect(x + i * s, y + j * s, s, s); } }));
  if (fill !== "#ecd9c9") { c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(x + s, y + s, s, s); }
}

/* ===== a cena ===== */
export function drawBenevoVaral(cv: HTMLCanvasElement, t: number, tr: Tr) {
  const out = cv.getContext("2d");
  if (!out) return;
  const lo = (cv as HTMLCanvasElement & { _lo?: HTMLCanvasElement })._lo ?? ((cv as HTMLCanvasElement & { _lo?: HTMLCanvasElement })._lo = Object.assign(document.createElement("canvas"), { width: CW, height: CH }));
  G = lo.getContext("2d")!;
  G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.imageSmoothingEnabled = false; G.clearRect(0, 0, CW, CH);

  const CY = 14, p = (t % CY) / CY;
  G.drawImage(stage(), 0, 0);
  for (let k = 0; k < 14; k++) {
    const x = (k * 37) % CW, y = (k * 13) % 26;
    if (x > GAP0 && x < 97) { G.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.7 + k)); px(x, y, 1, 1, "#fff8e0"); }
  }
  G.globalAlpha = 1;
  const lampOn = p > 0.64;
  px(67, 37, 6, 3, lampOn ? "#ffe08a" : "#59607a");
  if (lampOn) { G.globalAlpha = 0.18 * seg(p, 0.64, 0.68); ell(70, 40, 12, 9, "#ffe08a"); ell(70, 74, 14, 2, "#ffe08a"); G.globalAlpha = 1; }
  const lit = seg(p, 0.08, 0.1);
  if (lit > 0) { G.globalAlpha = lit; px(106, 18, 16, 18, "#ffcf7a"); px(106, 30, 16, 6, "#f3b25f"); px(113, 18, 2, 12, "#f0bb66"); G.globalAlpha = 1; }

  // varal de roldana: a linha de baixo faz barriga e leva as peças presas com prendedor
  const shift = 0.42 * eio(seg(p, 0.18, 0.5)), lineY = (u: number) => L0[1] + Math.sin(PI * u) * 4;
  for (let x = L0[0]; x <= L1[0]; x++) { const u = (x - L0[0]) / (L1[0] - L0[0]); px(x, R(lineY(u)), 1, 1, "#f4ede0"); px(x, L0[1] - 2, 1, 1, "#d8cfc4"); }
  const moving = p > 0.18 && p < 0.5, grab = seg(p, 0.5, 0.56), picked = p > 0.56;
  G.save(); G.beginPath(); G.rect(GAP0, 0, GAP1 - GAP0, CH); G.clip();
  ([[CAMISETA(), -0.2], [MOLETOM(), 0.24], [VESTIDO(), 0.5]] as [HTMLCanvasElement, number][]).forEach(([s, s0], i) => {
    const u = s0 + shift;
    if (u < -0.3 || (i === 2 && grab > 0)) return;
    const sway = Math.sin(t * 2.2 + i) * 0.6 + (moving ? -1.2 : 0), x = L0[0] + (L1[0] - L0[0]) * u, y = lineY(cl(u));
    px(x - 3, y, 1, 2, "#c89a5a"); px(x + 2, y, 1, 2, "#c89a5a");
    put(s, x - s.width / 2 + sway, y + 1);
  });
  G.restore();
  [0.5, 0.58].forEach((u, i) => {
    const fl = seg(p, 0.17 + i * 0.02, 0.3 + i * 0.02), x = L0[0] + (L1[0] - L0[0]) * u + fl * 50, y = L0[1] - 6 - fl * 30 - Math.sin(fl * 3) * 3;
    if (fl < 1) put(PASSARO(fl > 0 ? Math.floor(t * 12) % 2 : 0), x, y);
  });

  // Ana e Carla nas janelas
  const anaPose: Pose = moving ? "pull" : p > 0.66 ? "wave" : "idle", anaFace = p > 0.52 ? "happy" : t % 3.3 < 0.14 ? "blink" : "n";
  put(person(ANA, anaPose, Math.floor(t * 6) % 2, anaFace), 8, 13);
  const cUp = eo(seg(p, 0.1, 0.15)), cPose: Pose = picked ? "hold" : p > 0.5 && p < 0.56 ? "wave" : "idle";
  if (cUp > 0) {
    G.save(); G.beginPath(); G.rect(98, 0, 32, 36); G.clip();
    put(person(CARLA, cPose, 0, picked ? "happy" : "n"), 103, 9 + (1 - cUp) * 8, cPose === "wave", cUp);
    G.restore();
  }
  if (grab > 0 && grab < 1) {
    const k = eio(grab), x = 91 + (114 - 91) * k, y = lineY(0.92) + 1 + (28 - lineY(0.92) - 1) * k - Math.sin(k * PI) * 8;
    put(VESTIDO(), x - 9, y);
  }
  if (picked) put(VESTIDO(), 105, 28 + R(Math.sin(t * 3) * 0.5));
  px(8, 36, 22, 3, "#fff3e0"); px(8, 36, 22, 1, WHITE); px(5, 39, 28, 9, "#e98fa4");
  px(104, 36, 20, 3, "#fff3e0"); px(104, 36, 20, 1, WHITE); px(100, 39, 28, 9, "#7fb6e0");
  put(VASO("#e5485f"), 6, 29); put(VASO("#f3b73a"), 120, 29);
  const heart = CORACAO();
  if (p > 0.56 && p < 0.7) for (let h = 0; h < 3; h++) { const v = seg(p, 0.56 + h * 0.03, 0.66 + h * 0.03); put(heart, 118 + h * 3 + Math.sin(v * 7) * 2, 14 - v * 12, false, 1 - v); }
  if (p > 0.78 && p < 0.96) for (let h = 0; h < 3; h++) { const u = 1 - seg(p, 0.78 + h * 0.04, 0.9 + h * 0.04); if (u > 0 && u < 1) put(heart, L0[0] + (L1[0] - L0[0]) * u - 3, lineY(u) - 9, false, 0.9); }

  const fade = Math.max(seg(p, 0.965, 1), 1 - seg(p, 0, 0.03));
  if (fade > 0) { G.globalAlpha = fade; px(0, 0, CW, CH, "#24345f"); G.globalAlpha = 1; }

  // compõe: cena ampliada sem suavização e a interface nítida por cima
  out.setTransform(1, 0, 0, 1, 0, 0); out.imageSmoothingEnabled = false; out.clearRect(0, 0, cv.width, cv.height);
  out.drawImage(lo, 0, 0, cv.width, cv.height);
  out.setTransform(cv.width / 220, 0, 0, cv.height / 140, 0, 0);
  const n = p > 0.58 ? 4 : 3;
  out.globalAlpha = 1 - fade;
  uBox(out, 70, 8, 80, 21, "#fff6e8", "#e5687c", "#b54a5e");
  uText(out, 75, 16.6, 5.4, tr("PESSOAS VESTIDAS", "PEOPLE DRESSED"), "#b54a5e");
  for (let i = 0; i < 5; i++) uHeart(out, 75 + i * 9.4, 19.6, i < n ? "#e5687c" : "#ecd9c9", 1.1);
  uText(out, 145, 26, 7, String(n), "#1f365c", "right");
  const msgs: [number, string][] = [
    [0, tr("Recife Antigo,|fim de tarde.", "Old Recife,|late afternoon.")],
    [0.08, tr("A janela da Carla|acendeu!", "Carla's window|lit up!")],
    [0.18, tr("Ana puxa o varal|da Benevo...", "Ana pulls the|Benevo line...")],
    [0.52, tr("Carla pegou o|vestido rosa!", "Carla got the|pink dress!")],
    [0.66, tr("De janela|em janela.", "From window|to window.")],
    [0.8, tr("Seu guarda-roupa|vestiu 4 pessoas!", "Your closet|dressed 4 people!")],
  ];
  let mi = 0;
  msgs.forEach(([a], i) => { if (p >= a) mi = i; });
  const [m0, full] = msgs[mi], sh = full.slice(0, R(full.length * seg(p, m0, m0 + 0.05))), [l1, l2 = ""] = sh.split("|");
  uBox(out, 118, 104, 90, 29, "#fff6e8", "#e5687c", "#b54a5e");
  uText(out, 123, 116.6, 7.4, l1, "#1f365c", "left", 500);
  uText(out, 123, 127.6, 7.4, l2, "#1f365c", "left", 500);
  if (sh.length === full.length && Math.floor(t * 3) % 2 === 0) { out.fillStyle = "#e5687c"; out.beginPath(); out.moveTo(200, 126); out.lineTo(205, 126); out.lineTo(202.5, 129.5); out.fill(); }
  out.globalAlpha = 1;
}
