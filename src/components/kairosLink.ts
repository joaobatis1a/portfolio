/* Kairos, card do portfólio: sem conversa.
   As perguntas de sempre lotam a tela, o dourado passa por cima e o cliente marca sozinho pelo link.
   Usa a letra condensada da landing do Kairos, reduzida a pixels na grade da cena. */
import { CH, CW, G, cl, clip, eio, eo, frame, px, seg } from "./praxisEscritorio";
import type { Tr } from "./praxisEscritorio";

const OURO = "#b8893b", OURO2 = "#ad8036", OSSO = "#e9e1cf", APAGADO = "#5d5442", TINTA = "#0e0d0b", TINTA2 = "#1a1712";
const mola = (k: number) => { const q = cl(k) - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; };

/* ---------- a letra da landing em pixel: H é a altura da maiúscula em células ---------- */
const FAMILIA = "'Big Shoulders'", FONTE = (z: number) => `800 ${z}px ${FAMILIA}, Impact, sans-serif`;
let medidor: CanvasRenderingContext2D | null = null;
const med = () => (medidor ??= document.createElement("canvas").getContext("2d")!);
// as medidas só valem para a fonte que já carregou; quando ela chega, tudo é refeito
let pronta = false, pedida = false, razao = 0;
let MEM: Record<string, { cv: HTMLCanvasElement; base: number }> = {};
function confere() {
  if (!pedida) { pedida = true; document.fonts.load(FONTE(40), "AÀÃÔ0:?").then(() => { pronta = true; razao = 0; MEM = {}; }, () => { pronta = true; }); }
  return pronta;
}
function corpo(H: number) {
  if (!razao) { med().font = FONTE(200); razao = med().measureText("H").actualBoundingBoxAscent / 200; }
  return H / razao;
}
const largura = (w: string, H: number) => { med().font = FONTE(corpo(H)); return med().measureText(w).width; };
const cabe = (w: string, L: number, H: number) => Math.floor(Math.min(H, (H * L) / largura(w, H)));
function letra(w: string, H: number, cor: string) {
  const k = `${w}|${H}|${cor}`;
  if (MEM[k]) return MEM[k];
  const cv = document.createElement("canvas"), base = Math.ceil(H * 1.35);
  cv.width = Math.ceil(largura(w, H)) + 4; cv.height = Math.ceil(H * 1.6) + 2;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  c.font = FONTE(corpo(H)); c.fillStyle = cor; c.fillText(w, 2, base);
  const d = c.getImageData(0, 0, cv.width, cv.height);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 118 ? 255 : 0;
  c.putImageData(d, 0, 0);
  return (MEM[k] = { cv, base });
}
const poe = (w: string, H: number, cx: number, cy: number, cor: string) => { const s = letra(w, H, cor); G.drawImage(s.cv, Math.round(cx - s.cv.width / 2), Math.round(cy + H / 2) - s.base); };
/* palavra letra a letra, para cada uma chegar na sua vez */
function soletra(w: string, H: number, cy: number, cor: string, dy: (i: number) => number) {
  const x0 = CW / 2 - largura(w, H) / 2;
  [...w].forEach((ch, i) => { const s = letra(ch, H, cor), y = dy(i); if (y < CH) G.drawImage(s.cv, Math.round(x0 + largura(w.slice(0, i), H)) - 2, Math.round(cy + H / 2 + y) - s.base); });
}

/* ---------- silhuetas da landing, quase da cor do fundo ---------- */
const FORMAS = {
  navalha: "M66 34q0-10 10-10h30v196q0 12-12 12H78q-12 0-12-12ZM106 24h8v214l-8 14H92l-4-20h18ZM92 240q-34 72 8 142 14 10 18-6-32-62-6-130 0-14-10-14Z",
  pincel: "M60 48q40-38 80 0l-16 136H76ZM73 184h54v16H73ZM78 200q-18 32 8 60-26 38-14 92 28 22 56 0 12-54-14-92 26-28 8-60Z",
};
const TRACO: Record<string, Path2D> = {};
function silhueta(n: keyof typeof FORMAS, x: number, y: number, e: number, a: number, cor: string) {
  G.save(); G.translate(x, y); G.rotate(a); G.scale(e, e); G.translate(-100, -200); G.fillStyle = cor; G.fill((TRACO[n] ??= new Path2D(FORMAS[n]))); G.restore();
}

/* ---------- roteiro, em segundos ---------- */
const CICLO = 10.9, OURO_EM = 4, LINK = 4.45, HORA = 6, SEU = 7.25, SAI = 10.2;
const quando = (i: number) => 0.2 + 3.2 * (1 - Math.pow(1 - i / 8, 1.5)); // cada pergunta chega mais rápido que a anterior

export function drawKairosLink(cv: HTMLCanvasElement, tempo: number, tr: Tr) {
  const t = tempo % CICLO;
  const P = [tr("TEM VAGA?", "ANY SLOTS?"), tr("QUE HORAS?", "WHAT TIME?"), tr("ÀS 15H DÁ?", "IS 3PM OK?"), tr("E SEXTA?", "FRIDAY?"), tr("COM QUEM?", "WITH WHOM?"), tr("E DE MANHÃ?", "MORNING?"), tr("ME AVISA?", "CALL ME?"), tr("ALÔ?", "HELLO?")];
  frame(cv, 5e5, 1e6, TINTA, () => {
    px(0, 0, CW, CH, TINTA);
    silhueta("navalha", 112, 42, 0.34, 0.42 + Math.sin(tempo * 0.22) * 0.1, TINTA2);
    if (!confere()) return;
    const abre = eio(seg(t, OURO_EM, OURO_EM + 0.65)), sai = eio(seg(t, SAI, CICLO));
    if (abre < 1) {
      // a conversa sobe uma linha a cada pergunta nova; só a última fica acesa
      const sobe = P.reduce((a, _, i) => a + (i > 1 ? eo(seg(t, quando(i), quando(i) + 0.3)) : 0), 0) * 27, ultima = P.reduce((a, _, i) => (t > quando(i) ? i : a), 0);
      P.forEach((w, i) => {
        const e = eo(seg(t, quando(i), quando(i) + 0.36)), y = 25 + i * 27 - sobe;
        if (e > 0 && y > -18) poe(w, cabe(w, 118, 21), 66 + (1 - e) * (i % 2 ? 140 : -140), y, i === ultima ? OSSO : APAGADO);
      });
    }
    if (abre <= 0) return;
    const y0 = CH / 2 - (CH / 2) * abre, h = CH * abre * (1 - sai);
    clip(0, y0, CW, h, () => {
      px(0, y0, CW, CH, OURO);
      silhueta("pincel", 108, 40, 0.32, 0.4 + Math.sin(tempo * 0.3) * 0.08, OURO2);
      const dy = -(eio(seg(t, HORA, HORA + 0.5)) + eio(seg(t, SEU - 0.25, SEU + 0.25))) * CH, w1 = tr("MARCA", "BOOK IT"), w2 = tr("PELO LINK.", "BY LINK."), w3 = tr("O HORÁRIO", "THE SLOT"), w4 = tr("É SEU.", "IS YOURS.");
      if (dy > -CH) { poe(w1, cabe(w1, 112, 24), 66 - (1 - mola(seg(t, LINK, LINK + 0.5))) * 130, 24 + dy, TINTA); poe(w2, cabe(w2, 112, 21), 66 + (1 - mola(seg(t, LINK + 0.22, LINK + 0.72))) * 130, 50 + dy, TINTA); }
      if (dy < 0 && dy > -CH * 2) poe("16:00", 44, 66, 40 + CH + dy, TINTA);
      // a frase final chega letra por letra, uma linha de cima e a outra de baixo, e respira enquanto fica na tela
      const cai = (n: number, de: number) => (i: number) => (1 - mola(seg(t, SEU + (n + i) * 0.05, SEU + 0.42 + (n + i) * 0.05))) * de - Math.max(0, Math.sin((t - SEU - 1.1) * 5 - (n + i) * 0.4)) * (t > SEU + 1.1 ? 1.8 : 0) * (1 - seg(t, SAI - 0.4, SAI));
      if (t > SEU) { soletra(w3, cabe(w3, 116, 23), 24, TINTA, cai(0, -90)); soletra(w4, cabe(w4, 116, 21), 52, TINTA, cai(w3.length, 60)); }
    });
  }, () => {});
}
