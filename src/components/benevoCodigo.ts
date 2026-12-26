/* Benevo, card do portfólio: o código abre a porta.
   Quem reservou uma peça chega com o código de retirada: os números giram, travam um a um e a porta entrega a peça.
   Cada volta traz um código e uma categoria do site: brinquedo, roupa e calçado. */
import { CH, CW, EYE, G, PI, WHITE, alpha, cl, eio, eo, frame, px, seg, sparks, spr, uText } from "./praxisEscritorio";
import type { Shape, Tr } from "./praxisEscritorio";

/* paleta do Benevo */
const K = { navy: "#1f365c", navyC: "#33507f", sol: "#f5b93c", ceu: "#9cc8f0", ceuC: "#dfeefc", coral: "#ee6a4d", papel: "#fff4dc" };
const r = (x: number, y: number, w: number, h: number, c: string): Shape => ({ t: "r", x, y, w, h, c });
const e = (cx: number, cy: number, rx: number, ry: number, c: string): Shape => ({ t: "e", cx, cy, rx, ry, c });
const s = (x1: number, y1: number, x2: number, y2: number, q: number, c: string): Shape => ({ t: "s", x1, y1, x2, y2, r: q, c });
const p = (a: number[], b: number[], d: number[], c: string): Shape => ({ t: "p", p: [a, b, d] as [number, number][], c });

/* ---------- as peças ---------- */
const PELO = "#c98a4b", PELO_L = "#dca468", PELO_D = "#8f5a2c", CLARO = "#f6dcae";
/* parte com um fio escuro em volta, para braço e perna se destacarem do corpo */
const solta = (cx: number, cy: number, rx: number, ry: number): Shape[] => [e(cx, cy, rx + 1, ry + 1, PELO_D), e(cx, cy, rx, ry, PELO), e(cx - rx * 0.25, cy - ry * 0.35, rx * 0.5, ry * 0.4, PELO_L)];
const urso = () => spr("bcUrso", 48, 52, () => [
  e(11, 9, 6.4, 6.4, PELO), e(37, 9, 6.4, 6.4, PELO), e(11.4, 9.6, 3.4, 3.4, CLARO), e(36.6, 9.6, 3.4, 3.4, CLARO),
  e(24, 37, 13, 13, PELO), e(24, 39, 8, 9, CLARO),
  ...solta(9.5, 34, 4.6, 7), ...solta(38.5, 34, 4.6, 7), ...solta(12, 46, 7, 5), ...solta(36, 46, 7, 5),
  e(12, 46.6, 3.4, 2.6, CLARO), e(36, 46.6, 3.4, 2.6, CLARO),
  e(24, 16, 15.4, 12.4, PELO), e(17, 8.6, 5, 2.6, PELO_L), e(24, 20.4, 6.6, 5, CLARO),
  r(16, 13, 3, 4, EYE), r(29, 13, 3, 4, EYE), r(17, 13, 1, 2, WHITE), r(30, 13, 1, 2, WHITE),
  r(21, 17, 6, 3, EYE), r(22, 17, 2, 1, WHITE), r(23, 20, 2, 2, EYE), r(20, 22, 3, 1, EYE), r(25, 22, 3, 1, EYE),
  r(11, 19, 3, 2, "#e9896f"), r(34, 19, 3, 2, "#e9896f"),
  s(13, 28, 35, 28, 2.8, K.coral), r(28, 29, 6, 13, K.coral), r(28, 38, 6, 2, K.papel), ...[28, 30, 32].map((x) => r(x, 42, 1, 2, K.coral)), r(13, 28, 22, 1, "#c94a33"), r(27, 30, 1, 10, "#a93a28"),
], [CLARO, PELO_L, PELO_D, "#e9896f", K.papel, "#c94a33", "#a93a28"]);
const jaqueta = () => spr("bcJaqueta", 56, 50, () => [
  s(13, 11, 6, 35, 5, K.ceu), s(43, 11, 50, 35, 5, K.ceu), r(1, 36, 10, 5, K.papel), r(45, 36, 10, 5, K.papel),
  r(13, 6, 30, 38, K.ceu), r(12, 43, 32, 5, K.papel), ...[15, 19, 23, 32, 36, 40].map((x) => r(x, 44, 1, 3, "#d9c08a")),
  r(13, 17, 1, 25, "#5e93c9"), r(42, 17, 1, 25, "#5e93c9"),
  p([17, 4], [39, 4], [28, 17], K.papel), p([21, 4], [35, 4], [28, 12], K.navy), r(17, 3, 22, 3, K.papel),
  r(27, 15, 2, 33, K.navy), ...[18, 22, 26, 30, 34, 38].map((y) => r(27, y, 2, 1, K.sol)),
  r(16, 21, 9, 1, "#5e93c9"), r(31, 21, 9, 1, "#5e93c9"),
  r(16, 31, 8, 7, "#84b6e4"), r(16, 31, 8, 1, "#5e93c9"), r(32, 31, 8, 7, "#84b6e4"), r(32, 31, 8, 1, "#5e93c9"),
  r(33, 24, 5, 4, K.coral), r(35, 24, 1, 4, K.papel),
], [K.papel, "#d9c08a", "#5e93c9", "#84b6e4", K.navy, K.sol, K.coral]);
const tenis = () => spr("bcTenis", 60, 40, () => [
  p([7, 4], [28, 6], [7, 32], K.coral), p([28, 6], [45, 21], [7, 32], K.coral), r(7, 20, 38, 12, K.coral), e(44, 26, 11, 7, K.coral),
  e(12, 5, 6, 3.6, K.coral), r(7, 5, 19, 3, K.navy), r(6, 3, 3, 9, K.papel), r(6, 6, 3, 2, K.coral),
  e(49, 27.4, 7, 5.6, K.papel), r(46, 27, 10, 6, K.papel),
  ...[0, 1, 2, 3].flatMap((i) => [r(25 + i * 4, 9 + i * 4, 7, 2, WHITE), r(24 + i * 4, 10 + i * 4, 1, 2, "#a93a28")]),
  e(16, 20, 6, 6, K.papel), p([16, 15], [21, 21], [12, 23], K.navy), r(8, 28, 32, 1, "#a93a28"),
  r(5, 31, 51, 5, WHITE), r(5, 35, 51, 2, K.navy), r(5, 32, 51, 1, K.coral), ...[9, 15, 21, 27, 33, 39, 45, 51].map((x) => r(x, 36, 2, 1, K.ceu)),
], [K.papel, K.navy, "#a93a28", K.ceu]);

/* ---------- o fundo: manhã em dunas de amarelo ---------- */
const DUNAS: [string, number, number, number, number][] = [["#ffd877", 30, 6, 17, 3], ["#fbc954", 43, 5, 23, -4], ["#f5b93c", 55, 4, 19, 5], ["#eba426", 68, 3, 27, -6]];
function manha(t: number) {
  ["#fff0c4", "#ffeab2", "#ffe39c"].forEach((c, i) => px(0, i * 13, CW, i === 2 ? 40 : 13, c));
  for (let x = 0; x < CW; x += 2) { px(x, 13, 1, 1, "#fff0c4"); px(x + 1, 26, 1, 1, "#ffeab2"); }
  DUNAS.forEach(([c, y0, a, l, v], i) => {
    for (let x = 0; x < CW; x++) {
      const y = Math.round(y0 + Math.sin((x + t * v) / l + i * 1.7) * a + Math.sin((x - t * v) / (l * 0.6)) * a * 0.35);
      px(x, y, 1, CH - y, c); px(x, y, 1, 1, i ? "#ffe39c" : WHITE);
      if ((x + y) % 2) px(x, y + 4, 1, 1, i ? DUNAS[i - 1][0] : "#ffe39c");
    }
  });
}

/* ---------- roteiro, em segundos ---------- */
const VOLTA = 10, TRAVA = [1.6, 2.3, 3, 3.7], ABRE = 4.5, LEVA = 8.35, FECHA = 9.05;
const RODADAS = [{ cod: "4821", peca: urso }, { cod: "3307", peca: jaqueta }, { cod: "2954", peca: tenis }];
const mola = (k: number) => { const q = cl(k) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };

export function drawBenevoCodigo(cv: HTMLCanvasElement, tempo: number, tr: Tr) {
  const t = tempo % VOLTA, { cod, peca } = RODADAS[Math.floor(tempo / VOLTA) % RODADAS.length];
  const ab = mola(seg(t, ABRE, ABRE + 0.8)) * (1 - eio(seg(t, FECHA, FECHA + 0.65))), treme = t > 3.9 && t < 4.4 ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0, certo = t > 3.85;
  frame(cv, 5e5, 1e6, K.navy, () => {
    if (ab <= 0) { px(0, 0, CW, CH, K.navy); return; }
    manha(tempo);
    // a peça salta de trás da duna, pula no lugar e sai por cima quando é retirada
    const sp = peca(), sobe = mola(seg(t, ABRE + 0.25, ABRE + 0.95)), leva = seg(t, LEVA, LEVA + 0.55), ritmo = ((t - ABRE) * 1.25) % 1, pulo = leva || t < ABRE + 1 ? 0 : Math.max(0, Math.sin(ritmo * 2 * PI)) * 5;
    const agacha = leva > 0 && leva < 0.25 ? Math.sin((leva / 0.25) * PI) * 0.14 : !pulo && t > ABRE + 1 ? Math.max(0, -Math.sin(ritmo * 2 * PI)) * 0.05 : 0, base = 72 + (1 - sobe) * 60 - pulo - (leva > 0.25 ? Math.pow((leva - 0.25) / 0.75, 2) * 130 : 0);
    G.save(); G.translate(66, Math.round(base)); G.scale(1 + agacha, 1 - agacha); G.drawImage(sp, -Math.round(sp.width / 2), -sp.height); G.restore();
    sparks(66, 46, seg(t, ABRE + 0.5, ABRE + 1.4), 18, 50, [WHITE, K.navy, K.coral]);
    if (leva > 0.25) alpha(1 - leva, () => { for (let k = 0; k < 7; k++) px(48 + k * 6, 72 - leva * (18 + (k % 3) * 12), 1, 8, WHITE); });
  }, (c) => {
    // duas folhas de porta com o código escrito por cima das duas
    for (const m of [0, 1]) {
      if (ab >= 0.999) break;
      const dy = (m ? 1 : -1) * 70 * ab;
      c.save(); c.beginPath(); c.rect(0, m ? 70 + dy : 0, 220, m ? 70 - dy + 1 : Math.max(0, 70 + dy)); c.clip(); c.translate(treme, dy);
      c.fillStyle = K.navy; c.fillRect(-4, -20, 228, 180);
      uText(c, 110, 33, 13, certo ? tr("CÓDIGO CERTO", "CODE ACCEPTED") : tr("CÓDIGO DE RETIRADA", "PICKUP CODE"), certo ? K.sol : K.ceu, "center");
      for (let i = 0; i < 4; i++) {
        const x = 18 + i * 47, solto = t < TRAVA[i], pos = solto ? t * 9 + i * 3 : +cod[i] + (1 - mola(seg(t, TRAVA[i], TRAVA[i] + 0.3))) * 0.5, d = Math.floor(pos);
        c.save(); c.beginPath(); c.rect(x, 44, 43, 56); c.clip(); c.fillStyle = solto ? K.navyC : K.sol; c.fillRect(x, 44, 43, 56);
        for (let q = -1; q < 2; q++) uText(c, x + 21.5, 91 + (q - (pos - d)) * 50, 52, String((((d + q) % 10) + 10) % 10), solto ? K.ceuC : K.navy, "center");
        c.restore();
      }
      c.restore();
    }
    const w = eo(seg(t, ABRE + 1, ABRE + 1.3)) * (1 - seg(t, FECHA - 0.15, FECHA));
    if (w > 0) { c.globalAlpha = w; uText(c, 211, 132 + (1 - w) * 6, 15, tr("RETIRADO!", "PICKED UP!"), K.navy, "right"); c.globalAlpha = 1; }
  });
}
