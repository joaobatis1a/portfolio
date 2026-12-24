/* PONTE, card do portfólio: o Ponte Pass da Ana ocupa a tela inteira.
   Cada coisa que ela já sabe recebe um selo, a barra enche e o cartão vira para mostrar o QR.
   Exemplos e habilidades são os que o próprio site responde no chat. */
import { CW, CH, PI, R, WHITE, alpha, clip, eio, ell, eo, frame, hash, px, seg, sparks, uBox, uText } from "./praxisEscritorio";
import type { Ctx, Tr } from "./praxisEscritorio";

/* paleta Frevo do PONTE */
const K = { choco: "#2B140A", creme: "#FFF4E8", lar: "#F05A1C", larTx: "#C2410C", ama: "#FFC21C", verde: "#1FA35B", azul: "#2F6FDB", rosa: "#E8457A" };
const O1 = "#d94c12", O2 = "#ff7a3a", U = 220 / CW, V = 140 / CH;

/* Manguelito: os pixels saem do desenho oficial do sistema, peça por peça, para as pinças e as patas se mexerem.
   Cada linha é um número em base 16, um bit por pixel. */
const MANG = {
  grande: { w: 50, pata: "                       600000000018 e0000000001c f0000000003c 1e0000000001e 1c0000000000e 3c0000000000f 3800000000007 3800000000007 3000000000003 1000000000002", pata2: "                            e00000001c0 f80000007c0 1f00000003e0 1c00000000e0 1c00000000e0 180000000060 180000000060 180000000060 100000000020", corpo: "                     70000000380 1c00000000e0 c00000000c0 e00000001c0 70000000380 38000000700 1e000001e00 7c0000f800 1fffffe000", casco: "                   1fffe0000 1fffffe000 7ffffff800 fffffffc00 fffffffc00 7ffffff800 3ffffff000 1fffffe000 3ffff0000", pinca: "    6000000000 1c000000000 3c000000000 78000000000 f8080000000 f8180000000 1f8380000000 1f8f80000000 3fff00000000 3fff00000000 3ffe00000000 3ffe00000000 3ffc00000000 3ff000000000 3fc000000000 3e0000000000 380000000000", pinca2: "     80000000000 180000000000 381000000000 781000000000 783800000000 f87800000000 fcf800000000 fdf800000000 1fff000000000 1fff000000000 1ffe000000000 1ffe000000000 1ff8000000000 ff0000000000 fe0000000000 f80000000000 700000000000 400000000000" },
  mini: { w: 30, pata: "              18000006 1c00000e 38000007 30000003 20000001 20000001", pata2: "                 3000030 7000038 6000018 4000008 4000008", corpo: "             6000018 3000030 3000030 c000c0 7fff80", casco: "           7f800 7fff80 ffffc0 ffffc0 7fff80 ffc00", pinca: "   1800000 3800000 3880000 7980000 7f80000 ff00000 ff00000 fc00000 f000000 4000000", pinca2: "   4000000 c000000 c600000 1c600000 1fe00000 1fc00000 1fc00000 1f800000 1f000000 1c000000 8000000" },
};
const ESTRELA = ["..##..", "######", ".####.", ".#..#."];
function mang(x: number, y: number, tam: keyof typeof MANG, passo: number, pinca: boolean, pisca: boolean) {
  const M = MANG[tam], w = M.w, ler = (s: string) => s.split(" ").map((h) => (h ? parseInt(h.padStart(1, "0"), 16) : 0)), bit = (v: number, i: number) => Math.floor(v / 2 ** (w - 1 - i)) % 2 === 1;
  // face lisa, com a borda de baixo mais escura para dar volume
  const pinta = (s: string, cor: string, base: string, dy = 0, espelho = false) => {
    const L = ler(s);
    L.forEach((v, j) => { for (let i = 0; i < w; i++) if (bit(v, i)) px(x + (espelho ? w - 1 - i : i), y + j + dy, 1, 1, !L[j + 1] || !bit(L[j + 1], i) ? base : cor); });
  };
  pinta(M.pata, K.lar, O1, passo ? -1 : 0); pinta(M.pata2, K.lar, O1, passo ? 0 : -1);
  pinta(M.corpo, K.lar, K.lar); pinta(M.casco, K.ama, "#eaa80c");
  for (const e of [false, true]) pinta(pinca ? M.pinca2 : M.pinca, K.lar, O1, 0, e);
  if (tam === "grande") {
    ESTRELA.forEach((l, b) => [...l].forEach((q, a) => { if (q === "#") px(x + 22 + a, y + 21 + b, 1, 1, WHITE); }));
    for (const o of [19, 28]) if (pisca) px(x + o, y + 16, 3, 1, K.lar); else { px(x + o, y + 14, 3, 3, K.lar); px(x + o, y + 14, 1, 1, O2); }
  } else { px(x + 14, y + 13, 2, 2, WHITE); for (const o of [11, 17]) px(x + o, y + 9, 2, pisca ? 1 : 2, K.lar); }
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
  const A = [0.13, 0.29, 0.45], X = [74, 94, 114], vira = (p: number) => eio(seg(p, 0.64, 0.73));
  frame(cv, t, 16, K.lar, (p) => {
    const g = vira(p), wk = Math.max(0.01, Math.abs(Math.cos(g * PI))), verso = g > 0.5, w = R(CW * wk), x0 = R((CW - w) / 2), bate = A.some(a => p > a + 0.045 && p < a + 0.057), sh = bate ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0, f = Math.floor(t * 6);
    px(0, 0, CW, CH, K.choco);
    clip(x0, 0, w, CH, () => {
      px(0, 0, CW, CH, verso ? K.ama : K.lar);
      for (let l = 0; l < 3; l++) for (let x = 0; x < CW; x++) px(x, 20 + l * 21 + R(Math.sin((x + t * 7) / 11 + l * 1.4) * 4), 1, 2, verso ? "#f5b30a" : O1);
      if (!verso) {
        ell(33, 37, 31, 30, K.ama); ell(33, 37, 29, 28, K.creme);
        mang(8 + sh, 18 + sh - (bate ? 1 : 0), "grande", bate || p > 0.6 ? f % 2 : 0, bate || (p > 0.6 ? f % 4 < 2 : t % 3.4 < 0.22), t % 4.1 < 0.14);
        px(66, 33, 58, 5, "#a93a0b"); const cheio = A.reduce((s, a) => s + eo(seg(p, a + 0.05, a + 0.085)), 0) / 3; px(66, 33, R(58 * cheio), 5, cheio > 0.99 ? K.creme : K.ama); px(66, 33, R(58 * cheio), 1, "#ffe08a");
        A.forEach((a, k) => { if (p > a + 0.045) selo(k, X[k] + sh, 50 + sh, 8); else seloVazio(X[k], 50, 7.6); });
      } else {
        px(8, 12, 46, 46, K.creme);
        for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) { const q = (i < 7 && j < 7) || (i > 13 && j < 7) || (i < 7 && j > 13), a = i % 14, b = j % 14, an = q && (a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5)); if (q ? an : !((i === 7 && j < 8) || (j === 7 && i < 8)) && hash(i, j) > 0.52) px(10 + i * 2, 14 + j * 2, 2, 2, K.choco); }
        const s = eio(seg(p, 0.8, 0.9)); if (s > 0 && s < 1) px(8, 12 + 45 * s, 46, 1, K.lar);
        [0, 1, 2].forEach(k => selo(k, 69 + k * 15, 50, 6)); ell(109, 27, 19, 17, K.creme); mang(94, 15 + (p > 0.88 ? -(f % 2) : 0), "mini", f % 2, p > 0.88 && f % 4 < 2, t % 3.7 < 0.14);
      }
    });
    if (wk < 0.98) { px(x0, 0, 1, CH, verso ? "#ffe08a" : O2); px(x0 + w - 1, 0, 1, CH, verso ? "#c98a10" : "#a93a0b"); }
    A.forEach((a, k) => { const l = seg(p, a, a + 0.1); if (l > 0 && l < 1) { const d = eio(seg(p, a, a + 0.045)), s = eio(seg(p, a + 0.06, a + 0.1)), h = d < 1 ? 1 - d : s, y = 50 - h * 66, q = R(9 + h * 5); alpha(0.35 * (1 - h), () => ell(X[k] + 2, 54, q, q * 0.8, "#7a2606")); px(X[k] - 3, y - 20, 6, 14, "#8a5228"); ell(X[k], y - 20, 5, 4, "#a86a38"); px(X[k] - q, y - 7, q * 2, 8, "#6e3f1c"); px(X[k] - q, y - 7, q * 2, 2, "#a86a38"); px(X[k] - q, y + 1, q * 2, 2, SABE[k].cor); } sparks(X[k], 50, seg(p, a + 0.047, a + 0.1), 14, 17, [K.ama, K.creme]); });
  }, (c, p) => {
    const g = vira(p); if (Math.abs(Math.cos(g * PI)) > 0.93) { if (g < 0.5) { uText(c, 66 * U, 18 * V, 6, "PONTE PASS", K.ama); uText(c, 66 * U, 27.5 * V, 13, "ANA SOUZA", K.creme); } else { uText(c, 62 * U, 26 * V, 8, tr("CONFERE", "CHECK"), K.choco); uText(c, 62 * U, 33 * V, 8, tr("AQUI", "HERE"), K.larTx); } }
    fala(c, t, p, [[0, tr("O Ponte Pass|da Ana.", "Ana's|Ponte Pass.")], [A[0], tr("Repor prateleira|é Organização.", "Stocking shelves|is Organization.")], [A[1], tr("Editar vídeo|é Criatividade.", "Editing videos|is Creativity.")], [A[2], tr("Atender cliente|é Atendimento.", "Serving customers|is Service.")], [0.6, tr("Tudo provado.|Vira o cartão...", "All proven.|Flip the card...")], [0.75, tr("...e qualquer empresa|confere no QR.", "...and any company|can check the QR.")]]);
  });
}
