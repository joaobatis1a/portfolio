import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLang } from "../i18n/context";
import "./ExperienceAclf.css";

/* Grupo ACLF: a empresa constrói condomínios, então o trabalho é a maquete de um. Cada prédio é uma atividade
   e a marca vai na parede do prédio principal. */

/* ══ DURAÇÃO DESDE NOV/2025 ══ */
function tempoDesde(lang: "pt" | "en") {
    const inicio = new Date(2025, 10, 1);
    const agora = new Date();
    const m = Math.max(0, (agora.getFullYear() - inicio.getFullYear()) * 12 + (agora.getMonth() - inicio.getMonth()));
    const a = Math.floor(m / 12);
    const r = m % 12;
    const en = lang === "en";
    const pa = (n: number) => (en ? `${n} ${n === 1 ? "year" : "years"}` : `${n} ${n === 1 ? "ano" : "anos"}`);
    const pm = (n: number) => (en ? `${n} ${n === 1 ? "month" : "months"}` : `${n} ${n === 1 ? "mês" : "meses"}`);
    const parts = [a ? pa(a) : "", r ? pm(r) : ""].filter(Boolean);
    return parts.length ? parts.join(en ? " and " : " e ") : en ? "just started" : "recém-iniciado";
}

const ACTS = {
    pt: [
        ["Controle de leituras", "Gás, água, energia, temperaturas e poços, em planilhas no Excel."],
        ["Lançamento das leituras", "Registro das leituras no Gshop."],
        ["Notificações", "Criação e análise de notificações no Word."],
        ["Empenhos e notas fiscais", "Controle e organização."],
        ["Circulares operacionais", "Criação, entrega, digitalização e organização de notificações e circulares."],
        ["Apoio no dia a dia", "Ajuda nos gargalos da rotina."],
    ],
    en: [
        ["Meter readings", "Gas, water, power, temperatures and wells, in Excel sheets."],
        ["Readings entry", "Logging the readings in Gshop."],
        ["Notifications", "Creating and reviewing notifications in Word."],
        ["Purchase orders and invoices", "Control and organization."],
        ["Operational circulars", "Creating, delivering, scanning and organizing notifications and circulars."],
        ["Day-to-day support", "Helping with the routine's bottlenecks."],
    ],
};

const TOOLS: [string, string][] = [
    ["Word", "/logos/exp/word.png"],
    ["Excel", "/logos/exp/excel.png"],
    ["Google Planilhas", "/logos/exp/sheets.png"],
    ["Gshop", "/logos/exp/group.png"],
    ["iLovePDF", "/logos/exp/ilovepdf.png"],
    ["Drive", "/logos/exp/drive.png"],
    ["Acrobat", "/logos/exp/acrobat.png"],
    ["Canva", "/logos/exp/canva.png"],
    ["ChatGPT", "/logos/exp/chatgpt.png"],
    ["Claude", "/logos/exp/claude.png"],
    ["Sefaz", "/logos/exp/sefaz.png"],
    ["Outlook", "/logos/exp/outlook.png"],
];

/* ══ A MAQUETE: tudo em casas do terreno (x para a direita, y para a esquerda, z para cima) ══ */
type P = [number, number, number];
const U = 26, FX = 0.92, FY = 0.5;
const iso = ([x, y, z]: P): [number, number] => [(x - y) * U * FX, (x + y) * U * FY - z * U];
const pts = (...ps: P[]) => ps.map((p) => iso(p).map((n) => n.toFixed(1)).join()).join(" ");

/* as três faces que aparecem de uma caixa: esquerda, direita e topo */
const faces = (x: number, y: number, z: number, w: number, d: number, h: number) => [
    pts([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]),
    pts([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]),
    pts([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]),
];

function janelas(x: number, y: number, l: number, h: number) {
    const r: string[] = [], passo = l / 3;
    for (let z = 0.5; z < h - 0.6; z++) for (let k = 0; k < 3; k++) {
        const a = passo * k + (passo - 0.4) / 2;
        r.push(pts([x + a, y + l, z], [x + a + 0.4, y + l, z], [x + a + 0.4, y + l, z + 0.55], [x + a, y + l, z + 0.55]),
            pts([x + l, y + a, z], [x + l, y + a + 0.4, z], [x + l, y + a + 0.4, z + 0.55], [x + l, y + a, z + 0.55]));
    }
    return r;
}

/* [atividade, x, y, altura], do fundo para a frente */
const LADO = 2.1;
const PREDIOS = ([[3, -0.8, 3.8, 4.4], [4, 2.4, 3.8, 5], [6, 5.6, 3.8, 6.4], [5, 8.8, 3.8, 4.6], [0, 0.8, 7.8, 2.6], [1, 4, 7.8, 3.4], [2, 7.2, 7.8, 2.6]] as const)
    .map(([i, x, y, h]) => ({ i, ordem: x + y, pe: iso([x + LADO, y + LADO, 0]), faces: faces(x, y, 0, LADO, LADO, h), janelas: janelas(x, y, LADO, h) }))
    .sort((a, b) => a.ordem - b.ordem);
const CHAO = faces(-1.8, -2.4, -0.7, 13.4, 13.4, 0.7);
const SEDE = faces(-0.6, -1.4, 0, 11, 2.6, 9.4);
const [MX, MY] = iso([0.1, 1.2, 8.76]); // canto de cima da logo na parede

export default function ExperienceAclf() {
    const { t, lang } = useLang();
    const cena = useRef<HTMLDivElement>(null);
    const [atual, setAtual] = useState(6);
    const [naTela, setNaTela] = useState(false);
    const [erguida, setErguida] = useState(false);
    const [mexeu, setMexeu] = useState(false);

    const itens: [string, string][] = [
        ...(ACTS[lang] as [string, string][]),
        ["Praxis", t("Pensei no Praxis, uma ideia que apresentei ao setor e ao RH.", "I came up with Praxis, an idea I presented to my department and HR.")],
    ];
    const hoje = t("Trabalho aqui hoje", "I work here today");
    const escolhe = (i: number) => { setMexeu(true); setAtual(i); };

    useEffect(() => {
        const io = new IntersectionObserver(([e]) => { setNaTela(e.isIntersecting); if (e.intersectionRatio > 0.25) setErguida(true); }, { threshold: [0, 0.3] });
        io.observe(cena.current!);
        return () => io.disconnect();
    }, []);

    // sozinha, a maquete acende um prédio por vez; para assim que alguém escolhe um
    useEffect(() => {
        if (!naTela || mexeu || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const id = setInterval(() => setAtual((a) => (a + 1) % 7), 2800);
        return () => clearInterval(id);
    }, [naTela, mexeu]);

    return (
        <div className="mq" data-cert-wall>
            <div className="mq__dados">
                <p className="mq__hoje">
                    <span className="sr-only">{hoje}</span>
                    {hoje.split(" ").map((palavra, p, todas) => (
                        <span key={p} aria-hidden="true">{[...palavra].map((l, k) => <i key={k} style={{ "--k": todas.slice(0, p).join(" ").length + k } as CSSProperties}>{l}</i>)}</span>
                    ))}
                </p>
                <h3>{t("Assistente Administrativo", "Administrative Assistant")}</h3>
                <p className="mq__cargo">
                    {t("Sou Jovem Aprendiz no Grupo ACLF, em Paulista, Pernambuco. Comecei em novembro de 2025 e ", "I'm an apprentice at Grupo ACLF, in Paulista, Brazil. I started in November 2025 and ")}
                    <b>{t("já são", "I've been here for")} {tempoDesde(lang)}</b>.
                </p>
                <ul className="mq__lista">
                    {itens.map(([nome], i) => (
                        <li key={i}><button type="button" aria-pressed={i === atual} onClick={() => escolhe(i)} onMouseEnter={() => escolhe(i)}>{nome}</button></li>
                    ))}
                </ul>
                <p className="mq__texto" key={atual}>{itens[atual][1]}</p>
                <div className="mq__ferramentas" role="list" aria-label={t("Ferramentas", "Tools")}>
                    {TOOLS.map(([n, src], k) => <span key={n} role="listitem" style={{ "--o": `${-((k % 6) * 0.42 + (k > 5 ? 1.1 : 0))}s` } as CSSProperties}><img src={src} alt={n} title={n} data-n={n} loading="lazy" /></span>)}
                </div>
            </div>

            <div className="mq__cena" ref={cena} data-erguida={erguida || undefined} data-viva={naTela || undefined}>
                <svg viewBox="-330 -262 660 590" role="img" aria-label={t("Maquete de um condomínio, com a marca da ACLF na parede do prédio principal", "Scale model of a housing complex, with the ACLF brand on the main building's wall")}>
                    {CHAO.map((p, k) => <polygon key={k} points={p} fill={["#14154c", "#0d0e38", "#1b1c60"][k]} />)}
                    {SEDE.map((p, k) => <polygon key={k} points={p} fill={["#22247a", "#15164f", "#383bb0"][k]} />)}
                    <image href="/logos/exp/aclf-white.png" width={9.6 * U} height={9.6 * U * 0.35} transform={`matrix(${FX},${FY},0,1,${MX.toFixed(1)},${MY.toFixed(1)})`} />
                    {PREDIOS.map((o, n) => (
                        <g key={o.i} className="mq__predio" data-on={o.i === atual || undefined} onClick={() => escolhe(o.i)}
                            style={{ "--n": n, transformOrigin: `${o.pe[0].toFixed(1)}px ${o.pe[1].toFixed(1)}px` } as CSSProperties}>
                            {o.faces.map((p, k) => <polygon key={k} className={`mq__f${k}`} points={p} />)}
                            {o.janelas.map((p, k) => <polygon key={k} className="mq__j" points={p} />)}
                        </g>
                    ))}
                </svg>
            </div>
        </div>
    );
}
