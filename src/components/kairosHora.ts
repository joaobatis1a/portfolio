/* Kairos, card do portfólio: "A hora é agora".
   Mesmo motor de pixel do Praxis (132x84 células), com os blocos chapados do sistema: preto, dourado e osso.
   No domingo à noite o Bruno marca pelo celular; a hora que ele toca cresce e vira a barbearia, a agenda do
   Marcos se preenche sozinha e, na segunda, ele chega na hora certa e senta. A hora gigante conduz tudo. */
import { CW, CH, R, EYE, WHITE, alpha, clip, eio, eo, frame, lerp, mix, px, put, ramp, seg, sparks, spr, uBox, uText } from "./praxisEscritorio";
import type { Ctx, Face, Shape, Tr } from "./praxisEscritorio";

const OURO = "#b8893b", OSSO = "#e9e1cf", TINTA = "#0e0d0b";
const CHAO = 62;

/* ---------- pessoas ---------- */
const Q = {
  bruno: { pele: "#8a5434", cabelo: "#21150f", camisa: "#d8563f", calca: "#33415f", tenis: "#f2eee6" },
  marcos: { pele: "#e3a882", cabelo: "#5a3018", camisa: "#f6f1e4", calca: "#4a4238", tenis: "#2a2420" },
};
const AVENTAL = "#26221c", BOCA = "#9c3b4a", TELA = "#ffe7b3";
/* o Marcos é adulto: 26 x 42, pisa na linha 42 */
function barbeiro(gesto: "parado" | "celular" | "acena" | "braços", f: number, rosto: Face) {
  const o = Q.marcos, luz = ramp(o.cabelo).l;
  return spr(`Kbarb${gesto}${f % 2}${rosto}`, 26, 42, () => {
    const S: Shape[] = [], bt = 19, ey = 12, ponto = (x: number, y: number, c = EYE, w = 1): Shape => ({ t: "r", x, y, w, h: 1, c });
    for (const x of [8, 13.6]) S.push({ t: "r", x, y: 32, w: 4.4, h: 8, c: o.calca }, { t: "r", x: x - 0.6, y: 39.6, w: 5.6, h: 2.4, c: o.tenis });
    S.push({ t: "e", cx: 13, cy: bt + 3.4, rx: 7.4, ry: 4, c: o.camisa }, { t: "r", x: 5.8, y: bt + 3.4, w: 14.4, h: 10, c: o.camisa });
    S.push({ t: "r", x: 8, y: bt + 3, w: 10, h: 14, c: AVENTAL }, { t: "r", x: 8.6, y: bt - 0.4, w: 1.2, h: 4, c: AVENTAL }, { t: "r", x: 16.2, y: bt - 0.4, w: 1.2, h: 4, c: AVENTAL }, { t: "r", x: 10.6, y: bt + 8.4, w: 4.8, h: 1, c: OURO });
    const v = f % 2, M: [number, number][] = { parado: [[4.6, bt + 12], [21.4, bt + 12]], celular: [[9.8, bt + 6.4], [16.2, bt + 6 - v]], acena: [[4.6, bt + 12], [23, bt - 5 + v]], braços: [[3, bt - 5 + v], [23, bt - 5 + v]] }[gesto] as [number, number][];
    M.forEach(([x, y], k) => S.push({ t: "s", x1: k ? 19.6 : 6.4, y1: bt + 2.6, x2: x, y2: y, r: 1.8, c: o.camisa }, { t: "e", cx: x, cy: y + 0.8, rx: 1.7, ry: 1.7, c: o.pele }));
    if (gesto === "celular") S.push({ t: "r", x: 10.6, y: bt + 2.4, w: 5, h: 6.6, c: "#15120e" }, { t: "r", x: 11.6, y: bt + 3.2, w: 3, h: 4.4, c: TELA });
    S.push({ t: "e", cx: 13, cy: 12.5, rx: 7, ry: 6.8, c: o.pele });
    if (rosto === "happy") S.push(ponto(9, ey + 1), ponto(10, ey), ponto(11, ey + 1), ponto(15, ey + 1), ponto(16, ey), ponto(17, ey + 1));
    else if (rosto === "blink") S.push(ponto(9, ey + 1, EYE, 2), ponto(15, ey + 1, EYE, 2));
    else S.push({ t: "r", x: 9, y: ey, w: 2, h: 2, c: EYE }, { t: "r", x: 15, y: ey, w: 2, h: 2, c: EYE }, ponto(9, ey, WHITE), ponto(15, ey, WHITE));
    S.push({ t: "e", cx: 13, cy: 18, rx: 5.8, ry: 3, c: o.cabelo }, { t: "r", x: 6, y: 12.4, w: 1.8, h: 5, c: o.cabelo }, { t: "r", x: 18.2, y: 12.4, w: 1.8, h: 5, c: o.cabelo });
    S.push(rosto === "happy" ? ponto(11, ey + 4, WHITE, 4) : ponto(12, ey + 4, BOCA, 2));
    S.push({ t: "e", cx: 13, cy: 8, rx: 7.6, ry: 3.6, c: o.cabelo }, { t: "p", p: [[5.6, 9], [17, 2.4], [20.6, 8.2]], c: o.cabelo }, ponto(10, 5, luz, 5), ponto(16, 4, luz));
    return S;
  }, [BOCA, TELA, luz, OURO]);
}
/* cabeça do Bruno, a mesma em pé, no sofá e na cadeira */
function cabeca(cx: number, cy: number, rosto: Face): Shape[] {
  const o = Q.bruno, luz = ramp(o.cabelo).l, S: Shape[] = [], X = (d: number) => cx + d, p = (x: number, y: number, c = EYE, w = 1): Shape => ({ t: "r", x: X(x), y: cy + y, w, h: 1, c });
  S.push({ t: "e", cx, cy, rx: 5.6, ry: 5.2, c: o.pele });
  if (rosto === "happy") S.push(p(-4, 1), p(-3, 0), p(-2, 1), p(1, 1), p(2, 0), p(3, 1), p(-2, 3, BOCA, 3));
  else { if (rosto === "blink") S.push(p(-3, 1, EYE, 2), p(1, 1, EYE, 2)); else S.push({ t: "r", x: X(-3), y: cy, w: 2, h: 2, c: EYE }, { t: "r", x: X(1), y: cy, w: 2, h: 2, c: EYE }, p(-3, 0, WHITE), p(1, 0, WHITE)); S.push(p(-1, 3, BOCA, 2)); }
  for (const [x, y, q] of [[-4.6, -3.4, 1.9], [-2.4, -5, 2.1], [0, -5.5, 2.3], [2.4, -5, 2.1], [4.6, -3.4, 1.9], [0, -3.6, 2.7]]) S.push({ t: "e", cx: X(x), cy: cy + y, rx: q, ry: q, c: o.cabelo });
  S.push(p(-3, -6, luz), p(0, -7, luz), p(-5, -4, luz));
  return S;
}
function bruno(gesto: "parado" | "anda", f: number) {
  const o = Q.bruno;
  return spr(`Kbruno${gesto}${f % 2}`, 20, 28, () => {
    const S: Shape[] = [], d = gesto === "anda" ? (f % 2 ? [1, 0] : [0, 1]) : [0, 0];
    [6.4, 10.4].forEach((x, k) => S.push({ t: "r", x, y: 21.6, w: 3.2, h: 4.8 - d[k], c: o.calca }, { t: "r", x: x - 0.4, y: 26 - d[k], w: 4, h: 2, c: o.tenis }));
    S.push({ t: "e", cx: 10, cy: 17.4, rx: 4.8, ry: 2.8, c: o.camisa }, { t: "r", x: 5.2, y: 17.2, w: 9.6, h: 5, c: o.camisa });
    for (const [x, m] of [[5, 4], [15, 16]]) S.push({ t: "s", x1: x, y1: 17, x2: m, y2: 21, r: 1.3, c: o.camisa }, { t: "e", cx: m, cy: 22, rx: 1.3, ry: 1.3, c: o.pele });
    return [...S, ...cabeca(10, 10, "happy")];
  }, [BOCA, ramp(o.cabelo).l]);
}

/* ---------- móveis ---------- */
const SOFA_FUNDO = () => spr("k-sofa1", 46, 20, () => [
  { t: "e", cx: 6, cy: 5, rx: 5.5, ry: 4.6, c: "#6b5b45" }, { t: "e", cx: 40, cy: 5, rx: 5.5, ry: 4.6, c: "#6b5b45" }, { t: "r", x: 5, y: 0.6, w: 36, h: 18, c: "#6b5b45" }, { t: "r", x: 0.6, y: 5, w: 44.8, h: 14, c: "#6b5b45" },
]);
const SOFA_FRENTE = () => spr("k-sofa2", 50, 13, () => [
  { t: "r", x: 4, y: 11, w: 3, h: 2, c: "#3a3024" }, { t: "r", x: 43, y: 11, w: 3, h: 2, c: "#3a3024" },
  { t: "r", x: 6, y: 4, w: 38, h: 7, c: "#7d6b52" }, { t: "e", cx: 4, cy: 3.6, rx: 3.6, ry: 3.4, c: "#8a775c" }, { t: "e", cx: 46, cy: 3.6, rx: 3.6, ry: 3.4, c: "#8a775c" },
  { t: "r", x: 0.6, y: 3.6, w: 7, h: 7.6, c: "#8a775c" }, { t: "r", x: 42.4, y: 3.6, w: 7, h: 7.6, c: "#8a775c" },
]);
/* cadeira de barbeiro em três camadas: atrás de quem senta, a pessoa e os braços na frente (30 x 35, pisa na linha 35) */
const ACO = "#c4c8d0", COURO = "#7a332d";
const CADEIRA_FUNDO = () => spr("k-cad1", 30, 36, () => [
  { t: "r", x: 13, y: 25, w: 4, h: 8, c: ACO }, { t: "e", cx: 15, cy: 34, rx: 8.5, ry: 1.6, c: "#8b909c" },
  { t: "r", x: 10.4, y: 3, w: 9.2, h: 6, c: "#5a2521" }, { t: "r", x: 13, y: 8, w: 4, h: 3, c: ACO },
  { t: "e", cx: 9, cy: 14, rx: 4, ry: 4, c: COURO }, { t: "e", cx: 21, cy: 14, rx: 4, ry: 4, c: COURO }, { t: "r", x: 9, y: 10, w: 12, h: 6, c: COURO }, { t: "r", x: 5, y: 14, w: 20, h: 10, c: COURO },
], [ACO]);
const CADEIRA_ASSENTO = () => spr("k-cad2", 30, 36, () => [
  { t: "r", x: 5, y: 22, w: 20, h: 4.6, c: "#93423a" }, { t: "r", x: 8, y: 31, w: 14, h: 1.6, c: ACO }, { t: "r", x: 9, y: 26, w: 1.4, h: 5, c: "#8b909c" }, { t: "r", x: 19.6, y: 26, w: 1.4, h: 5, c: "#8b909c" },
], [ACO, "#8b909c"]);
const CADEIRA_BRACOS = () => spr("k-cad3", 30, 36, () => [
  { t: "r", x: 1, y: 20.6, w: 5.4, h: 2.6, c: "#e9e1cf" }, { t: "r", x: 23.6, y: 20.6, w: 5.4, h: 2.6, c: "#e9e1cf" },
  { t: "r", x: 2.6, y: 23, w: 2, h: 4, c: ACO }, { t: "r", x: 25.4, y: 23, w: 2, h: 4, c: ACO },
], [ACO]);
/* sentado de frente: coxas vindo para nós, canelas descendo e os tênis no chão ou no apoio (pisa na linha 32) */
function sentado(modo: "celular" | "cadeira" | "vibra", f: number, rosto: Face) {
  const o = Q.bruno, coxa = "#4a5c86", v = f % 2;
  return spr(`Ksenta${modo}${v}${rosto}`, 30, 34, () => {
    const S: Shape[] = [{ t: "e", cx: 15, cy: 19, rx: 4.9, ry: 2.9, c: o.camisa }, { t: "r", x: 10.2, y: 19, w: 9.6, h: 5, c: o.camisa }];
    for (const x of [10, 15.8]) S.push({ t: "r", x: x + 0.4, y: 26, w: 3.2, h: 4.4, c: o.calca }, { t: "r", x, y: 22.8, w: 4.2, h: 4, c: coxa }, { t: "r", x: x + 0.4, y: 22.8, w: 3, h: 1, c: "#6377a6" }, { t: "r", x: x - 0.4, y: 29.8, w: 4.8, h: 2.2, c: o.tenis });
    S.push({ t: "r", x: 14.2, y: 23.4, w: 1.6, h: 9, c: "" });
    const M: [number, number][] = modo === "celular" ? [[12.8, 21], [17.2, 21 - v * 0.8]] : modo === "vibra" ? [[6.4, 12 + v], [23.6, 12 + v]] : [[5, 19.8], [25, 19.8]];
    M.forEach(([x, y], i) => S.push({ t: "s", x1: i ? 19.4 : 10.6, y1: 18.4, x2: x, y2: y, r: 1.4, c: o.camisa }, { t: "e", cx: x, cy: y, rx: 1.4, ry: 1.4, c: o.pele }));
    if (modo === "celular") S.push({ t: "r", x: 13, y: 18, w: 4, h: 5.4, c: "#15120e" }, { t: "r", x: 14, y: 18.6, w: 2, h: 3.6, c: TELA });
    return [...S, ...cabeca(15, 11.4, rosto)];
  }, [BOCA, TELA, ramp(o.cabelo).l, coxa, "#6377a6"]);
}

/* ---------- a hora ---------- */
/* algarismos altos e estreitos, como os do sistema: 11 x 24 com traço de 4 */
const TRACO: Record<string, string> = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abfgcd" };
function algarismo(ch: string, x: number, y: number, c: string) {
  if (ch === ":") { px(x, y + 7, 4, 4, c); px(x, y + 15, 4, 4, c); return; }
  if (ch === "1") { px(x + 4, y, 4, 24, c); px(x + 2, y + 1, 2, 4, c); px(x + 1, y + 2, 1, 3, c); return; }
  const s = TRACO[ch];
  if (s.includes("a")) px(x + 1, y, 9, 4, c);
  if (s.includes("g")) px(x + 1, y + 10, 9, 4, c);
  if (s.includes("d")) px(x + 1, y + 20, 9, 4, c);
  if (s.includes("f")) px(x, y + 1, 4, 12, c);
  if (s.includes("b")) px(x + 7, y + 1, 4, 12, c);
  if (s.includes("e")) px(x, y + 12, 4, 11, c);
  if (s.includes("c")) px(x + 7, y + 12, 4, s.includes("d") ? 11 : 12, c);
}
const HORAS: [number, string][] = [[0, "22:47"], [0.415, "23:30"], [0.437, "02:15"], [0.459, "05:40"], [0.481, "07:55"], [0.503, "09:20"], [0.527, "09:59"], [0.56, "10:00"]];
const HX = 51, HY = 2;
function horaGigante(p: number, c: string) {
  let i = 0;
  HORAS.forEach(([a], k) => { if (p >= a) i = k; });
  const agora = HORAS[i][1], antes = HORAS[Math.max(0, i - 1)][1];
  let x = HX;
  [...agora].forEach((ch, k) => {
    const w = ch === ":" ? 4 : 11, u = ch === antes[k] ? 1 : eo(seg(p, HORAS[i][0] + k * 0.002, HORAS[i][0] + 0.018 + k * 0.002));
    clip(x, HY, w, 24, () => { algarismo(ch, x, HY + R((1 - u) * 26), c); if (u < 1) algarismo(antes[k], x, HY - R(u * 26), c); });
    x += w + 2;
  });
}
const MINI: Record<string, string[]> = {
  0: ["###", "#.#", "#.#", "#.#", "###"], 1: [".#.", "##.", ".#.", ".#.", "###"], 9: ["###", "#.#", "###", "..#", "###"], ":": [".", "#", ".", "#", "."],
};
function miniHora(s: string, x: number, y: number, c: string) {
  for (const ch of s) { MINI[ch].forEach((l, j) => [...l].forEach((q, i) => { if (q === "#") px(x + i, y + j, 1, 1, c); })); x += MINI[ch][0].length + 1; }
}

/* ---------- roteiro ---------- */
const VAGAS = ["09:00", "10:00", "11:00"], VX = 68, VY = 33, VW = 58, VH = 8;
const TOQUE = 0.245, ABRE = 0.275, FIM = 0.85;
const CX = 85, MX = 117, PORTA = { x: 3, w: 15, top: 22 };
const LINHAS = [["09:00", "Igor"], ["10:00", "Bruno"], ["11:00", "Leo"]], LX = 23, LY = 32, LW = 40, LH = 7;

function casa(p: number, t: number) {
  px(0, 0, CW, CHAO, TINTA); px(0, CHAO, CW, CH - CHAO, "#1b1813"); px(0, CHAO, CW, 1, "#2c261d");
  horaGigante(p, OSSO);
  // a luz do celular respira na parede
  alpha(0.05 + 0.02 * Math.sin(t * 2.2), () => { px(14, 24, 42, 38, OURO); px(20, 18, 30, 6, OURO); });
  put(SOFA_FUNDO(), 12, 38);
  put(SOFA_FRENTE(), 10, 50);
  put(sentado("celular", p > TOQUE - 0.012 && p < TOQUE + 0.012 ? 1 : 0, p > TOQUE ? "happy" : t % 2.9 < 0.12 ? "blink" : "n"), 20, CHAO - 32);
  // os horários livres entram um a um; o toque passa por eles e fica no das dez
  const foco = p < 0.17 ? -1 : p < 0.205 ? 0 : 1;
  VAGAS.forEach((h, k) => {
    const e = eo(seg(p, 0.075 + k * 0.02, 0.115 + k * 0.02));
    if (e <= 0) return;
    const y = VY + k * (VH + 1), w = R(VW * e), liga = k === 0 ? eo(seg(p, 0.17, 0.185)) * (1 - eo(seg(p, 0.205, 0.22))) : k === 1 ? eo(seg(p, 0.205, 0.225)) : 0;
    px(VX, y, w, VH, "#2a251d");
    if (liga > 0) px(VX, y, R(w * liga), VH, OURO);
    if (e > 0.8) miniHora(h, VX + 3 + (foco === k ? 2 : 0), y + 2, liga > 0.5 ? TINTA : OSSO);
  });
}

function barbearia(p: number, t: number, f: number) {
  const fim = seg(p, FIM, FIM + 0.05), parede = OURO, piso = "#9c722d";
  px(0, 0, CW, CHAO, parede); px(0, CHAO, CW, CH - CHAO, piso); px(0, CHAO, CW, 1, "#8a6426");
  // o fim chega em faixas que se empurram, da direita para a esquerda
  if (fim > 0) for (let k = 0; k < 4; k++) { const e = eio(seg(fim, k * 0.12, 0.64 + k * 0.12)), h = CHAO / 4; px(CW - R(CW * e), R(k * h), CW, Math.ceil(h), OSSO); px(CW - R(CW * e), CHAO, CW, CH - CHAO, "#d3c8b0"); }
  horaGigante(p, TINTA);
  // porta
  const abre = seg(p, 0.545, 0.565) * (1 - seg(p, 0.605, 0.625));
  px(PORTA.x - 1, PORTA.top - 1, PORTA.w + 2, CHAO - PORTA.top + 1, TINTA);
  px(PORTA.x, PORTA.top, PORTA.w, CHAO - PORTA.top, "#ffe7b3");
  const lw = R(PORTA.w * (1 - 0.78 * eo(abre)));
  px(PORTA.x, PORTA.top, lw, CHAO - PORTA.top, "#2c261d"); px(PORTA.x, PORTA.top, 1, CHAO - PORTA.top, "#4a4030");
  if (lw > 6) { px(PORTA.x + 3, PORTA.top + 3, lw - 6, 14, "#d9b36a"); px(PORTA.x + 4, PORTA.top + 4, 2, 12, "#f0d49a"); px(PORTA.x + lw - 3, PORTA.top + 22, 2, 3, OURO); }
  // agenda na parede: a linha das dez se preenche quando a marcação chega
  LINHAS.forEach((_, k) => {
    const y = R(LY + k * (LH + 1)), cheio = k === 1 ? eio(seg(p, 0.35, 0.385)) : 1;
    px(LX, y, LW, 7, k === 1 ? mix(OURO, TINTA, 0.16) : mix(OURO, TINTA, 0.34));
    if (k === 1 && cheio > 0) px(LX, y, R(LW * cheio), 7, TINTA);
  });
  sparks(LX + LW / 2, LY + 12, seg(p, 0.38, 0.42), 14, 14, [OSSO, TINTA]);
  // cadeira, Bruno e Marcos
  const senta = p > 0.685, andando = p > 0.585 && !senta, bob = f % 2 ? -1 : 0;
  const desce = R((1 - eo(seg(p, 0.685, 0.705))) * -4), kx = CX - 15, ky = CHAO - 35;
  put(CADEIRA_FUNDO(), kx, ky); put(CADEIRA_ASSENTO(), kx, ky);
  if (senta) put(sentado(p > FIM + 0.03 ? "vibra" : "cadeira", f, "happy"), kx, ky + desce);
  put(CADEIRA_BRACOS(), kx, ky);
  const avisado = p > 0.345 && p < 0.42, acena = p > 0.575 && p < 0.66;
  put(barbeiro(p > FIM + 0.03 ? "braços" : avisado ? "celular" : acena ? "acena" : "parado", f, avisado || acena || p > 0.7 ? "happy" : t % 3.1 < 0.12 ? "blink" : "n"), MX - 13, CHAO - 42);
  if (andando) { const e = eio(seg(p, 0.595, 0.68)); alpha(seg(p, 0.585, 0.597), () => put(bruno(e > 0 && e < 1 ? "anda" : "parado", f), lerp(PORTA.x + 7.5, CX, e) - 10, CHAO - 28 + (e > 0 && e < 1 ? bob : 0))); }
  if (p > 0.7) sparks(CX, 32, seg(p, 0.7, 0.75), 14, 14, [OSSO, TINTA]);
}

function fala(c: Ctx, t: number, p: number, falas: [number, string][], borda = TINTA, x = 108) {
  let i = 0;
  falas.forEach(([a], q) => { if (p >= a) i = q; });
  const [a0, txt] = falas[i], dito = txt.slice(0, R(txt.length * seg(p, a0, a0 + 0.045))), [l1, l2 = ""] = dito.split("|");
  uBox(c, x, 104, 100, 29, OSSO, borda, "#6e4f1d");
  uText(c, x + 5, 116.6, 7.4, l1, TINTA, "left", 500); uText(c, x + 5, 127.6, 7.4, l2, TINTA, "left", 500);
  if (dito.length === txt.length && Math.floor(t * 3) % 2 === 0) { c.fillStyle = OURO; c.beginPath(); c.moveTo(x + 92, 126); c.lineTo(x + 97, 126); c.lineTo(x + 94.5, 129.5); c.fill(); }
}

const CICLO = 16;
export function drawKairosHora(cv: HTMLCanvasElement, t: number, tr: Tr) {
  frame(cv, t, CICLO, TINTA, (p) => {
    const f = Math.floor(t * 6), k = eio(seg(p, ABRE, ABRE + 0.055));
    if (k < 1) casa(p, t);
    if (k > 0) {
      // a hora escolhida cresce até virar a barbearia
      const x = lerp(VX, 0, k), y = lerp(VY + VH + 1, 0, k), w = lerp(VW, CW, k), h = lerp(VH, CH, k);
      clip(R(x), R(y), R(w), R(h), () => { if (k < 0.55) px(0, 0, CW, CH, OURO); else barbearia(p, t, f); });
    }
  }, (c: Ctx, p) => {
    const loja = p > ABRE + 0.045, U = 220 / CW, V = 140 / CH;
    if (loja) LINHAS.forEach(([h, n], k) => {
      const y = (R(LY + k * (LH + 1)) + 5.3) * V, a = k === 1 ? seg(p, 0.375, 0.39) : 1, o = c.globalAlpha;
      uText(c, (LX + 2) * U, y, 6.6, h, k === 1 && p < 0.37 ? TINTA : OSSO);
      c.globalAlpha = o * a; uText(c, (LX + LW - 2) * U, y, 6.6, n, k === 1 ? "#f0c777" : OSSO, "right"); c.globalAlpha = o;
    });
    const FALAS: [number, string][] = [
      [0, tr("Domingo à noite,|ele quer um horário.", "Sunday night,|he wants a slot.")],
      [0.1, tr("Ele marca pelo link,|sem chamar ninguém.", "He books by link,|no calls needed.")],
      [0.335, tr("O barbeiro vê|na mesma hora.", "The barber sees it|right away.")],
      [0.44, tr("A agenda cuida|do resto.", "The schedule does|the rest.")],
      [0.565, tr("Segunda, dez horas.|Ele chega.", "Monday, ten a.m.|He walks in.")],
      [0.7, tr("Sem fila.|Sem espera.", "No line.|No waiting.")],
      [FIM, tr("A hora|é agora.", "The time|is now.")],
    ];
    fala(c, t, p, FALAS, loja ? TINTA : OURO);
  });
}
