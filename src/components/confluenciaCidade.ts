/* Confluência, card do portfólio: "A cidade amarela".
   Um terreno escuro no meio do bairro recebe um pino. Cada vizinho que apoia acende e empurra o problema
   para cima, até ficar alto demais para não ver. A obra chega, o terreno vira praça e a cidade comemora. */
import { CH, CW, G, PI, R, WHITE, eio, ell, eo, frame, hash, lerp, mix, px, seg, sparks } from "./praxisEscritorio";
import type { Cv, Tr } from "./praxisEscritorio";
import { LETRA } from "./praxisPontos";

const COR = { rua: "#e3a400", faixa: "#ffe08a", lote: "#ffd04a", amarelo: "#f5b800", sombra: "#b57f00", tinta: "#1a1400", creme: "#fff8e1", agua: "#2f9aa6", agua2: "#8ad6d6", verde: "#16a34a", verde2: "#4fcf80", verde3: "#0f7a37", telha: "#e2703a", telha2: "#b9501f", coracao: "#d9433b" };
/* meio passo entre lotes e meia largura do que é construído: a diferença é a rua */
const PX = 20, PY = 10, LOTE = 16, CASA = 12, X0 = 66, Y0 = 67;
/* os seis vizinhos que apoiam, na ordem, e quando */
const APOIO: [number, number, number][] = [[-1, 0, 0.2], [0, 1, 0.25], [0, -1, 0.3], [1, 0, 0.345], [-1, -1, 0.385], [1, 1, 0.42]];
const OBRA = 0.6, FESTA = 0.76;

/* losango chato */
function chao(x: number, y: number, w: number, c: string) { for (let i = 0; i < w; i++) { const o = Math.floor(i / 2); px(x - w + i, y - o, 1, o * 2 + 1, c); px(x + w - 1 - i, y - o, 1, o * 2 + 1, c); } }
function bloco(x: number, y: number, w: number, h: number, topo: string, esq: string, dir: string) {
  for (let i = 0; i < w; i++) { const o = Math.floor(i / 2); px(x - w + i, y - h + o, 1, h + 1, esq); px(x + w - 1 - i, y - h + o, 1, h + 1, dir); }
  chao(x, y - h, w, topo);
}
function telhado(x: number, y: number, w: number, alto: number, esq: string, dir: string) {
  for (let i = 0; i < w; i++) { const a = R((i / (w - 1)) * alto), b = Math.floor(i / 2); px(x - w + i, y - a, 1, a + b + 1, esq); px(x + w - 1 - i, y - a, 1, a + b + 1, dir); }
}
/* janelas acompanhando a inclinação das duas faces */
function janelas(x: number, y: number, w: number, h: number, acesa: (n: number) => number) {
  let n = 0;
  for (let l = 3; l < h - 3; l += 5) for (const c of [2, 5, 8]) for (const lado of [0, 1]) {
    const k = acesa(n++), cor = mix(lado ? "#8a5c00" : "#a87200", "#fffbe6", k);
    px(lado ? x + w - 2 - c : x - w + c, y - h + Math.floor(c / 2) + l, 2, 3, cor);
  }
}
function arvore(x: number, y: number, k: number) { if (k <= 0) return; const r = 3.4 * k; px(x, y - 3 * k, 1, 3 * k + 1, "#6b4a12"); ell(x, y - 3 * k - r + 1, r, r, COR.verde); ell(x - 1, y - 3 * k - r, r * 0.55, r * 0.55, COR.verde2); }
function pino(x: number, y: number, r: number, cor: string) { for (let q = -Math.ceil(r); q <= r * 1.95; q++) { const w = q < r * 0.35 ? Math.sqrt(Math.max(0, r * r - q * q)) : r * 0.937 * (1 - (q - r * 0.35) / (r * 1.6)); if (w > 0.4) px(x - w, y + q, w * 2, 1, cor); } }
function certo(x: number, y: number) { for (let i = 0; i < 3; i++) px(x - 4 + i, y - 1 + i, 1, 2, WHITE); for (let i = 0; i < 6; i++) px(x - 1 + i, y + 1 - i, 1, 2, WHITE); }
function coracao(x: number, y: number) { ["01010", "11111", "11111", "01110", "00100"].forEach((l, j) => [...l].forEach((q, i) => { if (q === "1") px(R(x) - 2 + i, R(y) - 2 + j, 1, 1, COR.coracao); })); }
function carro(x: number, y: number, dir: number, cor: string) {
  const baixo = mix(cor, COR.tinta, 0.35);
  for (let i = 0; i < 10; i++) { const o = Math.floor(i / 2) * dir; px(x - 5 + i, y - 4 + o, 1, 3, cor); px(x - 5 + i, y - 1 + o, 1, 2, i === 2 || i === 7 ? COR.tinta : baixo); if (i > 2 && i < 8) { px(x - 5 + i, y - 7 + o, 1, 1, cor); px(x - 5 + i, y - 6 + o, 1, 2, COR.tinta); } }
}

/* o texto é um letreiro da cidade: cada letra se levanta de trás das casas e afunda quando a história anda */
const ACENTO: Record<string, [string, [number, number][]]> = { "É": ["E", [[2.5, -2], [3.5, -2.5]]], "Ê": ["E", [[1, -1.5], [2, -2.5], [3, -1.5]]], "Ç": ["C", [[2, 7.5]]] };
function letreiro(frase: string, entra: number, sai: number, p: number, t: number, face: string, lado: string) {
  const larg = (l: string) => (l === " " ? 4 : l === "I" ? 4 : 6), total = [...frase].reduce((q, l) => q + larg(l), 0) * 2 - 1, n = frase.length;
  let x = R((CW - total) / 2);
  [...frase].forEach((l, k) => {
    if (l !== " ") {
      const [base, sinal] = ACENTO[l] ?? [l, []], fino = base === "I" ? 1 : 0, a = entra + (k / n) * 0.022, b = sai - 0.03 + (k / n) * 0.014;
      const sobe = seg(p, a, a + 0.03), y = R(15 + 34 * (1 - eo(sobe)) - Math.sin(sobe * PI) * 2 + 34 * Math.pow(seg(p, b, b + 0.016), 2) + (sobe >= 1 ? (Math.sin(t * 2.2 - k * 0.55) > 0.9 ? -1 : 0) : 0));
      const pontos: [number, number][] = [...sinal];
      for (let q = 0; q < 7; q++) { const v = parseInt(LETRA[base].slice(q * 2, q * 2 + 2), 16); for (let c = 0; c < 5; c++) if (v & (16 >> c)) pontos.push([c, q]); }
      for (const [c, q] of pontos) px(x + (c - fino) * 2 + 1, y + q * 2 + 1, 3, 3, lado);
      for (const [c, q] of pontos) px(x + (c - fino) * 2, y + q * 2, 3, 3, face);
    }
    x += larg(l) * 2;
  });
}

export function drawConfluenciaCidade(cv: Cv, t: number, tr: Tr) {
  const falas: [number, string][] = [
    [0.01, tr("NINGUÉM VÊ", "NO ONE SEES")], [0.1, tr("VOCÊ MARCA", "YOU PIN IT")], [0.225, tr("A RUA APOIA", "WE AGREE")],
    [0.44, tr("TODOS VEEM", "ALL CAN SEE")], [OBRA, tr("VIRA PRAÇA", "NOW A PARK")], [0.79, tr("TEMOS VOZ", "OUR VOICE")],
  ];
  frame(cv, t, 17, COR.amarelo, (p) => {
    const chega = (a: number) => a + 0.035;
    const passos = APOIO.reduce((s, [, , a]) => s + eo(seg(p, chega(a), chega(a) + 0.025)), 0);
    const obra = eio(seg(p, OBRA + 0.035, OBRA + 0.075)), alto = passos * 4.2 * (1 - eio(seg(p, OBRA - 0.02, OBRA + 0.035))), bairro = seg(p, 0.45, 0.56);
    // a câmera desce junto com a coluna, para o pino nunca sair do quadro
    const cam = alto * 0.95, onda = (d: number) => { const u = seg(p, FESTA + d * 0.012, FESTA + d * 0.012 + 0.05); return u > 0 && u < 1 ? Math.sin(u * PI) : 0; };
    const tela = (i: number, j: number): [number, number] => [X0 + (i - j) * PX, Y0 + (i + j) * PY + cam];
    // céu, letreiro e só então a cidade, que esconde o pé das letras
    const claro = seg(p, 0.42, 0.58), borda = 43 + cam;
    px(0, 0, CW, CH, mix("#e9aa00", "#ffc81a", claro));
    for (let k = 0; k < 4; k++) { const x = ((t * (1.2 + k * 0.4) + k * 47) % 170) - 30, y = 5 + ((k * 11) % 26); px(x, y, 20 - k * 2, 2, mix("#f3ba14", "#ffdb63", claro)); px(x + 5, y - 2, 9, 2, mix("#f3ba14", "#ffdb63", claro)); }
    falas.forEach(([a, frase], k) => { const fim = falas[k + 1]?.[0] ?? 1.1; if (p >= a && p < fim) letreiro(frase, a, fim, p, t, COR.tinta, COR.creme); });
    px(0, borda, CW, CH, COR.rua);
    // faixas no meio das ruas
    for (let a = -7; a <= 7; a++) for (let b = -28; b <= 28; b++) {
      if (((b % 4) + 4) % 4 > 1) continue;
      for (const [i, j] of [[b / 4, a + 0.5], [a + 0.5, b / 4]]) { const [x, y] = tela(i, j); if (x > -3 && x < CW + 3 && y > borda + 1 && y < CH + 2) px(x, y, 2, 1, COR.faixa); }
    }
    const fila: [number, () => void][] = [];
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
      const [x, y] = tela(i, j), d = Math.max(Math.abs(i), Math.abs(j));
      if (x < -PX || x > CW + PX || y - cam < 46 || y > CH + 34) continue;
      // o rio corta o bairro em diagonal
      if (i === -2) {
        fila.push([-99, () => { chao(x, y, PX + 1, COR.agua);  for (let q = 0; q < 3; q++) if (Math.sin(t * 1.8 + j * 2.1 + q * 2) > 0) px(x - 9 + q * 7, y - 3 + q * 3, 5, 1, COR.agua2); }]);
        continue;
      }
      if (d === 0) {
        fila.push([0, () => {
          chao(x, y, LOTE, mix(COR.lote, "#ffe48a", obra));
          if (p < OBRA + 0.035) { const h = R(alto) + 2; bloco(x, y, 13, h, "#3d3010", "#2a2008", COR.tinta); chao(x, y - h, 8, COR.tinta); }
          if (obra > 0) {
            chao(x, y, R(13 * obra), COR.verde2); chao(x, y, R(5 * obra), COR.creme); chao(x, y, R(3 * obra), COR.agua2);
            const nasce = (n: number) => { const u = seg(p, OBRA + 0.06 + n * 0.012, OBRA + 0.09 + n * 0.012); return eo(u) * (1 + Math.sin(u * PI) * 0.35); };
            arvore(x - 8, y, nasce(0)); arvore(x + 8, y, nasce(1)); arvore(x, y + 6, nasce(2));
          }
        }]);
        continue;
      }
      const tipo = hash(i + 20, j + 9), baixo = i === 1 && j === 1, fundo = y - cam < 60, casa = !baixo && ((i + j > 0 && d === 1) || fundo || tipo < 0.36), meu = APOIO.find(([a, b]) => a === i && b === j);
      const acende = meu ? seg(p, meu[2], meu[2] + 0.02) : seg(bairro, (d - 1) / 6, (d - 1) / 6 + 0.25);
      const pulo = meu ? Math.sin(seg(p, meu[2], meu[2] + 0.035) * PI) * 4 : Math.sin(acende * PI) * 3, h = R((baixo ? 4 : casa ? 7 : 11 + tipo * 11) + pulo + onda(d) * 6);
      fila.push([i + j, () => {
        chao(x, y, LOTE, mix("#f7c02e", COR.lote, acende));
        const quente = hash(i, j, 8) < 0.4, topo = mix("#f3c64a", "#fff3c4", acende), esq = mix("#d79a08", "#ffd24a", acende), dir = mix("#a87200", "#d99a06", acende);
        bloco(x, y, CASA, h, topo, esq, dir);
        janelas(x, y, CASA, casa ? h + 1 : h, (n) => (hash(n, i, j) < 0.8 ? seg(acende, hash(j, n, i) * 0.6, hash(j, n, i) * 0.6 + 0.4) : 0));
        if (casa) telhado(x, y - h, CASA + 1, 9, ...(quente ? [mix("#c9622f", COR.telha, acende), mix("#94401a", COR.telha2, acende)] : [mix("#e8b428", "#ffe693", acende), mix("#b98207", "#e8a90c", acende)]) as [string, string]);
        else { chao(x, y - h, CASA - 3, mix("#e0ae2c", "#ffe48a", acende)); if (tipo > 0.7 && !baixo) bloco(x - 1, y - h, 4, 4, COR.creme, COR.lote, COR.sombra); }
        // na festa, cada calçada ganha a sua árvore
        const k = eo(seg(p, FESTA + d * 0.012, FESTA + d * 0.012 + 0.03)); if (hash(i, j, 4) > 0.35) arvore(x - 13, y + 2, k); if (hash(i, j, 5) > 0.5) arvore(x + 12, y + 2, k);
      }]);
    }
    // o trânsito anda pelas ruas e passa por trás dos prédios
    ([[0.5, 0, 1, COR.creme, 0.42, 0], [-0.5, 1, 1, COR.agua, 0.34, 5], [0, -0.5, 0, COR.telha, 0.38, 3], [1.5, 0, 1, COR.agua, 0.3, 8]] as [number, number, number, string, number, number][]).forEach(([a, b, eixo, cor, vel, ini]) => {
      const u = ((t * vel + ini) % 9) - 4.5, [i, j] = eixo ? [a, -u] : [u, b]; if (!eixo && i < -1.4) return;
      const [x, y] = tela(i, j); if (y < borda + 6) return; fila.push([i + j + 0.02, () => carro(x, y, eixo ? -1 : 1, cor)]);
    });
    fila.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());

    // o pino fica sempre à frente
    const [cx, cy] = tela(0, 0), cai = eio(seg(p, 0.07, 0.13)), bate = APOIO.some(([, , a]) => p > chega(a) && p < chega(a) + 0.012) ? 2 : 0;
    const r = 7 + passos * 0.2, py = lerp(-24, cy - alto - (obra > 0.5 ? 9 : 3) - r * 1.95, cai) - bate + Math.sin(t * 2.6) * 0.8, pronto = obra > 0.5;
    pino(cx + 1, py + 1, r, COR.sombra); pino(cx, py, r, pronto ? COR.verde : COR.tinta);
    if (pronto) certo(cx, R(py)); else { const e = r * 0.42; ell(cx, py, e, e, COR.lote); }
    for (const [i, j, a] of APOIO) { const u = seg(p, a + 0.004, chega(a)); if (u <= 0 || u >= 1) continue; const [hx, hy] = tela(i, j), e = eio(u); coracao(lerp(hx, cx, e), lerp(hy - 20, py, e) - Math.sin(e * PI) * 9); }
    if (p > 0.12 && p < 0.2) { G.save(); const u = seg(p, 0.125, 0.19); G.globalAlpha *= 1 - u; for (let i = 0; i < 48; i++) { const a = (i / 48) * PI * 2; px(cx + Math.cos(a) * u * 34, cy + Math.sin(a) * u * 17, 1, 1, COR.tinta); } G.restore(); }
    if (p > OBRA) sparks(cx, py, seg(p, OBRA + 0.03, OBRA + 0.11), 20, 26, [COR.creme, COR.verde2]);
  }, () => {});
}
