/* PONTE, card do portfólio: o Ponte Pass da Ana ocupa a tela inteira.
   Cada coisa que ela já sabe recebe um selo, a barra enche e o cartão vira para mostrar o QR.
   Exemplos e habilidades são os que o próprio site responde no chat. */
import { CW, CH, PI, R, EYE, WHITE, alpha, clip, eio, ell, eo, frame, hash, px, put, seg, sparks, spr, uBox, uText } from "./praxisEscritorio";
import type { Ctx, Shape, Tr } from "./praxisEscritorio";

/* paleta Frevo do PONTE */
const K = { choco: "#2B140A", creme: "#FFF4E8", lar: "#F05A1C", larTx: "#C2410C", ama: "#FFC21C", verde: "#1FA35B", azul: "#2F6FDB", rosa: "#E8457A" };
const O1 = "#d94c12", O2 = "#ff7a3a", U = 220 / CW, V = 140 / CH;

/* Manguelito: pinças em meia-lua, casco amarelo com a estrela */
function mang(f: number, pinca: "baixa" | "alta", cara: "n" | "happy", z = 1) {
  return spr(`Pm${f % 2}${pinca}${cara}${z}`, Math.ceil(28 * z), Math.ceil(24 * z), () => {
    const S: Shape[] = [], O = K.lar, d = f % 2 ? 1 : 0, y0 = 5, py = pinca === "alta" ? 4 : 9.6;
    [[9, 3, 2.4], [10.5, 6.4, 6], [19, 25, 25.6], [17.5, 21.6, 22]].forEach(([a, b, c], i) => { const l = i % 2 ? d : 1 - d; S.push({ t: "s", x1: a, y1: y0 + 12.4, x2: b, y2: y0 + 15 - l, r: 1, c: O }, { t: "s", x1: b, y1: y0 + 15 - l, x2: c, y2: y0 + 17.4 - l * 0.6, r: 0.9, c: O }); });
    S.push({ t: "s", x1: 9.5, y1: y0 + 10, x2: 6, y2: py + 2, r: 1.1, c: O }, { t: "s", x1: 18.5, y1: y0 + 10, x2: 22, y2: py + 2, r: 1.1, c: O });
    S.push({ t: "e", cx: 5.4, cy: py, rx: 3.7, ry: 3.9, c: O }, { t: "e", cx: 22.6, cy: py, rx: 3.7, ry: 3.9, c: O });
    S.push({ t: "p", p: [[5.6, py + 0.2], [6.8, py - 5.2], [10, py - 3.2]], c: "" }, { t: "p", p: [[22.4, py + 0.2], [21.2, py - 5.2], [18, py - 3.2]], c: "" });
    S.push({ t: "e", cx: 14, cy: y0 + 11.4, rx: 8.4, ry: 4.6, c: O }, { t: "e", cx: 14, cy: y0 + 11, rx: 6.2, ry: 2.8, c: K.ama });
    S.push({ t: "r", x: 13, y: y0 + 10, w: 3, h: 1, c: WHITE }, { t: "r", x: 14, y: y0 + 9, w: 1, h: 3, c: WHITE });
    for (const x of [10, 15]) if (cara === "happy") S.push({ t: "r", x, y: y0 + 5, w: 3, h: 3, c: WHITE }, { t: "r", x, y: y0 + 7, w: 3, h: 1, c: O }, { t: "r", x: x + 1, y: y0 + 5, w: 1, h: 2, c: EYE });
    else S.push({ t: "r", x, y: y0 + 5, w: 3, h: 3, c: WHITE }, { t: "r", x: x + 1, y: y0 + 6, w: 2, h: 2, c: EYE });
    if (z !== 1) S.forEach((s) => { const o = s as unknown as Record<string, number | number[][]>; for (const q of Object.keys(o)) { const v = o[q]; if (typeof v === "number") o[q] = v * z; else if (q === "p") o[q] = (v as number[][]).map((n) => n.map((m) => m * z)); } });
    return S;
  }, [K.ama]);
}

const SABE = [
  { cor: K.azul, i: ["#######", "#..#..#", "#..#..#", "#.....#", "#######"] },
  { cor: K.rosa, i: [".#.....", ".###...", ".#####.", ".###...", ".#....."] },
  { cor: K.verde, i: [".#####.", "#######", ".#####.", ".##....", ".#....."] },
];
function fala(c: Ctx, t: number, p: number, F: [number, string][], borda = K.choco) {
  let i = 0; F.forEach(([a], q) => { if (p >= a) i = q; }); const [a0, txt] = F[i], d = txt.slice(0, R(txt.length * seg(p, a0, a0 + 0.045))), [a, b = ""] = d.split("|");
  uBox(c, 108, 104, 100, 29, K.creme, borda, "#8f2f08"); uText(c, 113, 116.6, 7.4, a, K.choco, "left", 500); uText(c, 113, 127.6, 7.4, b, K.choco, "left", 500);
  if (d.length === txt.length && Math.floor(t * 3) % 2 === 0) { c.fillStyle = K.lar; c.beginPath(); c.moveTo(200, 126); c.lineTo(205, 126); c.lineTo(202.5, 129.5); c.fill(); }
}
function selo(k: number, x: number, y: number, r: number) { ell(x, y, r, r, K.creme); ell(x, y, r - 1, r - 1, SABE[k].cor); SABE[k].i.forEach((l, b) => [...l].forEach((q, a) => { if (q === "#") px(R(x) - 3 + a, R(y) - 2 + b, 1, 1, WHITE); })); }
const seloVazio = (x: number, y: number, r: number) => { for (let i = 0; i < 24; i++) if (i % 2) { const a = i / 24 * 2 * PI; px(x - 0.5 + Math.cos(a) * r, y - 0.5 + Math.sin(a) * r, 1, 1, "#ffb48a"); } };

export function drawPontePass(cv: HTMLCanvasElement, t: number, tr: Tr) {
  const A = [0.13, 0.29, 0.45], X = [74, 94, 114], vira = (p: number) => eio(seg(p, 0.64, 0.73)), n = (p: number) => A.filter(a => p > a + 0.045).length;
  frame(cv, t, 16, K.lar, (p) => {
    const g = vira(p), wk = Math.max(0.01, Math.abs(Math.cos(g * PI))), verso = g > 0.5, w = R(CW * wk), x0 = R((CW - w) / 2), bate = A.some(a => p > a + 0.045 && p < a + 0.057), sh = bate ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0, f = Math.floor(t * 6);
    px(0, 0, CW, CH, K.choco);
    clip(x0, 0, w, CH, () => {
      px(0, 0, CW, CH, verso ? K.ama : K.lar);
      for (let l = 0; l < 3; l++) for (let x = 0; x < CW; x++) px(x, 20 + l * 21 + R(Math.sin((x + t * 7) / 11 + l * 1.4) * 4), 1, 2, verso ? "#f5b30a" : O1);
      if (!verso) {
        ell(33, 35, 28, 26, K.ama); ell(33, 35, 24, 22, "#ffcf4d");
        put(mang(n(p) && p < 0.64 && bate ? 1 : 0, bate || p > 0.6 ? "alta" : "baixa", bate || p > 0.58 ? "happy" : "n", 2), 5 + sh, 11 + sh);
        px(66, 33, 58, 5, "#a93a0b"); const cheio = A.reduce((s, a) => s + eo(seg(p, a + 0.05, a + 0.085)), 0) / 3; px(66, 33, R(58 * cheio), 5, cheio > 0.99 ? K.creme : K.ama); px(66, 33, R(58 * cheio), 1, "#ffe08a");
        A.forEach((a, k) => { if (p > a + 0.045) selo(k, X[k] + sh, 50 + sh, 8); else seloVazio(X[k], 50, 7.6); });
      } else {
        px(8, 12, 46, 46, K.creme);
        for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) { const q = (i < 7 && j < 7) || (i > 13 && j < 7) || (i < 7 && j > 13), a = i % 14, b = j % 14, an = q && (a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5)); if (q ? an : !((i === 7 && j < 8) || (j === 7 && i < 8)) && hash(i, j) > 0.52) px(10 + i * 2, 14 + j * 2, 2, 2, K.choco); }
        const s = eio(seg(p, 0.8, 0.9)); if (s > 0 && s < 1) px(8, 12 + 45 * s, 46, 1, K.lar);
        [0, 1, 2].forEach(k => selo(k, 69 + k * 15, 50, 6)); put(mang(f, p > 0.88 ? "alta" : "baixa", "happy"), 101, 15 + (p > 0.88 ? -(f % 2) : 0));
      }
    });
    if (wk < 0.98) { px(x0, 0, 1, CH, verso ? "#ffe08a" : O2); px(x0 + w - 1, 0, 1, CH, verso ? "#c98a10" : "#a93a0b"); }
    A.forEach((a, k) => { const l = seg(p, a, a + 0.1); if (l > 0 && l < 1) { const d = eio(seg(p, a, a + 0.045)), s = eio(seg(p, a + 0.06, a + 0.1)), h = d < 1 ? 1 - d : s, y = 50 - h * 66, q = R(9 + h * 5); alpha(0.35 * (1 - h), () => ell(X[k] + 2, 54, q, q * 0.8, "#7a2606")); px(X[k] - 3, y - 20, 6, 14, "#8a5228"); ell(X[k], y - 20, 5, 4, "#a86a38"); px(X[k] - q, y - 7, q * 2, 8, "#6e3f1c"); px(X[k] - q, y - 7, q * 2, 2, "#a86a38"); px(X[k] - q, y + 1, q * 2, 2, SABE[k].cor); } sparks(X[k], 50, seg(p, a + 0.047, a + 0.1), 14, 17, [K.ama, K.creme]); });
  }, (c, p) => {
    const g = vira(p); if (Math.abs(Math.cos(g * PI)) > 0.93) { if (g < 0.5) { uText(c, 66 * U, 18 * V, 6, "PONTE PASS", K.ama); uText(c, 66 * U, 27.5 * V, 13, "ANA SOUZA", K.creme); } else { uText(c, 62 * U, 26 * V, 8, tr("CONFERE", "CHECK"), K.choco); uText(c, 62 * U, 33 * V, 8, tr("AQUI", "HERE"), K.larTx); } }
    fala(c, t, p, [[0, tr("O Ponte Pass|da Ana.", "Ana's|Ponte Pass.")], [A[0], tr("Repor prateleira|é Organização.", "Stocking shelves|is Organization.")], [A[1], tr("Editar vídeo|é Criatividade.", "Editing videos|is Creativity.")], [A[2], tr("Atender cliente|é Atendimento.", "Serving customers|is Service.")], [0.6, tr("Tudo provado.|Vira o cartão...", "All proven.|Flip the card...")], [0.75, tr("...e qualquer empresa|confere no QR.", "...and any company|can check the QR.")]]);
  });
}
