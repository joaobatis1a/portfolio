/* Praxis, card do portfólio: "Os pontos escrevem".
   Não há legenda nem gente em cena. Os mesmos pontos escrevem cada frase e desenham o que ela diz:
   o que cada um sabe vira página, alguém sai, a página continua ali e o saber fica. */
import { CH, CW, PI, R, alpha, cl, eio, frame, hash, lerp, px, seg } from "./praxisEscritorio";
import type { Cv, Tr } from "./praxisEscritorio";

type Pt = [number, number];
type Tom = { fundo: string; malha: string; ponto: string; claro: string; sombra: string };
const CLARO: Tom = { fundo: "#edf2f8", malha: "#cfdaec", ponto: "#1f55d6", claro: "#5b86ee", sombra: "#b3c6ee" };
const NOITE: Tom = { fundo: "#050a18", malha: "#17213f", ponto: "#7ea2ff", claro: "#c3d3ff", sombra: "#1f3576" };
const AZUL: Tom = { fundo: "#1f55d6", malha: "#3b6ce4", ponto: "#ffffff", claro: "#ffffff", sombra: "#143c9e" };

/* letras 5x7, cada linha em 5 bits */
export const LETRA: Record<string, string> = {
  A: "0E11111F111111", B: "1E11111E11111E", C: "0E11101010110E", D: "1E11111111111E", E: "1F10101E10101F", F: "1F10101E101010",
  G: "0E11101711110F", I: "0E04040404040E", K: "11121418141211", L: "1010101010101F", M: "111B1515111111", N: "11191515131111",
  O: "0E11111111110E", R: "1E11111E141211", S: "0F10100E01011E", T: "1F040404040404", U: "1111111111110E", V: "11111111110A04",
  W: "11111115151B11", Y: "11110A04040404", Z: "1F01020408101F", P: "1E11111E101010",
};
const Z = 3;
function escrita(linhas: string[]): Pt[] {
  return linhas.flatMap((linha, n) => {
    const p: Pt[] = []; let x = 0;
    for (const letra of linha) {
      if (letra === " ") { x += 4; continue; }
      const base = letra === "É" ? "E" : letra, fino = base === "I" ? 1 : 0;
      for (let j = 0; j < 7; j++) { const v = parseInt(LETRA[base].slice(j * 2, j * 2 + 2), 16); for (let i = 0; i < 5; i++) if (v & (16 >> i)) p.push([x + i - fino, j]); }
      if (letra === "É") p.push([x + 2.4, -2], [x + 3.2, -2.6]);
      x += fino ? 4 : 6;
    }
    const x0 = R(66 - ((x - 1) * Z + 1) / 2), y0 = 13 + n * 27;
    return p.map(([a, b]): Pt => [x0 + a * Z, y0 + R(b * Z)]);
  });
}
function desenho(dentro: (x: number, y: number) => boolean): Pt[] {
  const o: Pt[] = [];
  for (let j = 0; j < 26; j++) for (let i = 0; i < 22; i++) if (dentro(i, j)) o.push([R(66 + (i - 10.5) * 3), R(37 + (j - 12.5) * 2.8)]);
  return o;
}
const PAGINA = desenho((x, y) => x > 1 && x < 20 && y > 1 && y < 24 && !(x + (24 - y) > 37) && !([7, 11, 15, 19].includes(y) && x > 4 && x < (y === 19 ? 11 : 17)));
const CERTO = desenho((x, y) => { const a = x - y + 11, b = x + y - 27; return (Math.abs(a) <= 3 && x >= 0 && x <= 9 && y >= 10) || (Math.abs(b) <= 3 && x >= 6 && y >= 3 && y <= 23); });
/* o (x) da marca */
const MARCA = desenho((x, y) => {
  const par = (c: number, lado: number) => { const d = Math.hypot((x - c) / 6, (y - 12.5) / 12.4); return d <= 1.02 && d >= 0.56 && (x - c) * lado > 1; };
  return par(6.6, -1) || par(14.4, 1) || (Math.min(Math.abs(x - y + 2), Math.abs(x + y - 23)) <= 2 && Math.abs(y - 12.5) <= 4);
});

/* depois de solto, cada momento: quando começa, a forma e o tamanho do ponto */
type Momento = [number, Pt[], number];
const TEMPOS = [0.08, 0.235, 0.365, 0.5, 0.615, 0.765, 0.87], DURA = 0.045;
const roteiros: Record<string, Momento[]> = {};
function roteiro(tr: Tr): Momento[] {
  const lingua = tr("pt", "en");
  if (roteiros[lingua]) return roteiros[lingua];
  const pt = lingua === "pt", formas: [Pt[], number][] = [
    [escrita(pt ? ["CADA UM", "SABE"] : ["WE ALL", "KNOW"]), 4], [PAGINA, 2], [escrita(pt ? ["ALGUÉM", "SAI"] : ["SOMEONE", "LEAVES"]), 4],
    [PAGINA, 2], [escrita(pt ? ["O SABER", "FICA"] : ["IT ALL", "STAYS"]), 4], [CERTO, 2], [MARCA, 2],
  ];
  const n = Math.max(...formas.map(([f]) => f.length));
  const solto = Array.from({ length: n }, (_, i): Pt => [2 + hash(i, 31) * 126, 4 + hash(i, 37) * 74]);
  const casa = (f: Pt[]) => { const o = [...f].sort((a, b) => a[0] + a[1] * 0.35 - b[0] - b[1] * 0.35); return Array.from({ length: n }, (_, i) => o[Math.floor((i * o.length) / n)]); };
  return (roteiros[lingua] = [[0, casa(solto), 2], ...formas.map(([f, z], i): Momento => [TEMPOS[i], casa(f), z])]);
}

const VIRADAS: [number, Tom, Tom][] = [[0.355, CLARO, NOITE], [0.605, NOITE, CLARO], [0.86, CLARO, AZUL]];
/* a cor nova chega em retícula, do centro para as bordas */
function parede(p: number): Tom {
  let v = VIRADAS[0];
  for (const q of VIRADAS) if (p >= q[0]) v = q;
  const k = seg(p, v[0], v[0] + 0.06);
  px(0, 0, CW, CH, k >= 1 ? v[2].fundo : v[1].fundo);
  if (k > 0 && k < 1) for (let y = 0; y < CH; y += 4) for (let x = 0; x < CW; x += 4) {
    const s = R(4 * cl(k * 2 - (Math.hypot(x - 66, (y - 38) * 1.2) / 125) * 1.05));
    if (s > 0) px(x + (4 - s) / 2, y + (4 - s) / 2, s, s, v[2].fundo);
  }
  return k > 0.45 ? v[2] : v[1];
}
/* a malha de pontos da parede: respira sempre e leva um tranco quando uma forma se fecha */
function malha(p: number, t: number, tom: Tom) {
  for (let y = 3; y < CH; y += 6) for (let x = 3; x < CW; x += 6) {
    const d = Math.hypot(x - 66, (y - 38) * 1.25);
    let forca = Math.sin(t * 1.3 - (x + y) * 0.06) * 0.5 + 0.35;
    for (const a of TEMPOS) { const u = seg(p, a + DURA * 0.7, a + DURA * 0.7 + 0.06); if (u > 0 && u < 1) forca += Math.max(0, 1 - Math.abs(d - u * 100) / 11) * 2.4 * (1 - u * 0.5); }
    const s = forca > 1.5 ? 3 : forca > 0.55 ? 2 : 1;
    px(x - (s > 2 ? 1 : 0), y - (s > 2 ? 1 : 0), s, s, tom.malha);
  }
}

export function drawPraxisPontos(cv: Cv, t: number, tr: Tr) {
  frame(cv, t, 16, CLARO.fundo, (p) => {
    const M = roteiro(tr), tom = parede(p), n = M[0][1].length, corpo: [number, number, number, boolean][] = [];
    malha(p, t, tom);
    for (let i = 0; i < n; i++) {
      const bx = Math.sin(t * 0.8 + i) * 3, by = Math.cos(t * 0.7 + i * 1.7) * 3;
      let [x, y] = M[0][1][i], z = M[0][2], voa = false; x += bx; y += by;
      for (let k = 1; k < M.length; k++) {
        const a = M[k][0] + hash(i, 7) * 0.02, m = seg(p, a, a + DURA);
        if (m <= 0) break;
        const A = M[k - 1][1][i], B = M[k][1][i], e = eio(m), arco = Math.sin(e * PI), giro = (hash(i, 11) - 0.5) * 34, solta = k === 1 ? 1 - e : 0;
        x = lerp(A[0], B[0], e) + arco * giro + bx * solta; y = lerp(A[1], B[1], e) - arco * (5 + giro * 0.4) + by * solta;
        z = m < 1 ? Math.max(2, R(lerp(M[k - 1][2], M[k][2], e) - arco * 1.4)) : M[k][2]; voa = m < 1;
      }
      // parado, o desenho ondula: uma crista passa e levanta cada ponto
      if (!voa && p > TEMPOS[0]) y -= Math.sin(t * 2.6 - x * 0.055) > 0.86 ? 1 : 0;
      corpo.push([x, y, z, voa]);
    }
    // primeiro o volume de todos, depois a face, para nenhum ponto sujar o vizinho
    for (const [x, y, z, voa] of corpo) if (voa) alpha(0.5, () => px(x + 1, y + 1, z, z, tom.sombra)); else px(x + (z > 2 ? 2 : 1), y + (z > 2 ? 2 : 1), z, z, tom.sombra);
    for (const [x, y, z] of corpo) px(x, y, z, z, Math.sin(t * 1.6 - (x + y) * 0.045) > 0.975 ? tom.claro : tom.ponto);
  }, () => {});
}
