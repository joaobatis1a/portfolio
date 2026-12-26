import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLang, type L10n } from "../i18n/context";
import "./Training.css";

/* ══════════════════════════════════════════════════════════
   DADOS (anos, marcos e certificados)
══════════════════════════════════════════════════════════ */
type Fato = { b: L10n; s?: L10n; p?: L10n; logo?: string; tam?: "alta" | "larga" };
type Coluna = { cert: string } | { fatos: Fato[] };
type Ano = { y: string; l: L10n; c: string; cols: Coluna[] };

/* 2022, 2023 e 2024: o ano da escola em que cada curso do Senac foi feito */
const ESCOLA: L10n[] = [
    { pt: "1º ano, ensino médio e técnico", en: "1st year, high school and technical course" },
    { pt: "2º ano, ensino médio e técnico", en: "2nd year, high school and technical course" },
    { pt: "3º ano, ensino médio e técnico", en: "3rd year, high school and technical course" },
];

/* a partir de 2025: o período da faculdade em que cada projeto foi feito */
const FACUL: L10n[] = [
    { pt: "1º período da faculdade", en: "1st semester of university" },
    { pt: "2º período da faculdade", en: "2nd semester of university" },
    { pt: "3º período da faculdade", en: "3rd semester of university" },
    { pt: "4º período da faculdade", en: "4th semester of university" },
];

const ANOS: Ano[] = [
    { y: "2022", l: { pt: "ORIGEM", en: "ORIGIN" }, c: "#4ade80", cols: [
        { fatos: [
            { b: { pt: "Manutenção de computadores", en: "Computer maintenance" }, s: ESCOLA[0], p: { pt: "Entrada no Senac pelo Mediotech, estudando montagem e manutenção.", en: "Joining Senac through Mediotech, studying assembly and maintenance." } },
            { b: { pt: "Primeiro contato com lógica de programação", en: "First contact with programming logic" }, p: { pt: "No curso de Algoritmo e Pensamento Computacional.", en: "In the Algorithms and Computational Thinking course." } },
        ] },
        { cert: "hw" },
        { cert: "alg" },
    ] },
    { y: "2023", l: { pt: "EXPANSÃO", en: "EXPANSION" }, c: "#22d3ee", cols: [
        { fatos: [{ b: { pt: "Redes de computadores", en: "Computer networks" }, s: ESCOLA[1], p: { pt: "O ano de estudar redes e infraestrutura.", en: "The year I studied networks and infrastructure." } }] },
        { cert: "net" },
    ] },
    { y: "2024", l: { pt: "CÓDIGO", en: "CODE" }, c: "#a78bfa", cols: [
        { fatos: [
            { b: { pt: "Desenvolvimento de software", en: "Software development" }, s: ESCOLA[2], p: { pt: "HTML, CSS, JavaScript, Python, Dart e MySQL.", en: "HTML, CSS, JavaScript, Python, Dart and MySQL." } },
            { b: { pt: "SkillShare", en: "SkillShare" }, p: { pt: "Projeto integrador, uma plataforma de cursos online. Participou da seleção para o REC'n'Play.", en: "Capstone project, an online course platform. It took part in the REC'n'Play selection." } },
        ] },
        { cert: "dev" },
        { cert: "en" },
    ] },
    { y: "2025", l: { pt: "DECOLAGEM", en: "TAKEOFF" }, c: "#fbbf24", cols: [
        { fatos: [
            { b: { pt: "Começo da faculdade", en: "Starting university" }, p: { pt: "Análise e Desenvolvimento de Sistemas, na UniFAFIRE.", en: "Systems Analysis and Development, at UniFAFIRE." }, logo: "/logos/exp/fafire.png", tam: "alta" },
            { b: { pt: "1º lugar com o LimpAttack", en: "1st place with LimpAttack" }, s: FACUL[0], p: { pt: "Primeiro geral e em Maior Impacto Educacional.", en: "First overall and in Greatest Educational Impact." }, logo: "/logos/projects/limpattack.png" },
        ] },
        { cert: "fafire" },
        { fatos: [
            { b: { pt: "1º lugar com o Benevo", en: "1st place with Benevo" }, s: FACUL[1], p: { pt: "Em Alinhamento com a ODS, e 2º lugar geral.", en: "In SDG Alignment, and 2nd place overall." }, logo: "/logos/projects/benevo-nome.svg", tam: "larga" },
            { b: { pt: "Jovem Aprendiz no Grupo ACLF", en: "Apprentice at Grupo ACLF" }, p: { pt: "Onde nasceu a ideia do Praxis.", en: "Where the idea for Praxis was born." }, logo: "/logos/exp/aclf-white.png", tam: "larga" },
        ] },
    ] },
    { y: "2026", l: { pt: "PRESENTE", en: "PRESENT" }, c: "#f472b6", cols: [
        { fatos: [
            { b: { pt: "1º lugar com o PONTE", en: "1st place with PONTE" }, s: FACUL[2], p: { pt: "Em Melhor Proposta.", en: "In Best Proposal." }, logo: "/logos/projects/ponte-animado.svg" },
            { b: { pt: "Cápsula, na Avanade", en: "Cápsula, at Avanade" }, p: { pt: "Selecionado no Hacka Business, como Product Owner.", en: "Selected for Hacka Business, as Product Owner." }, logo: "/logos/projects/capsula.svg" },
        ] },
        { cert: "js" },
        { cert: "dio" },
        { fatos: [
            { b: { pt: "1º lugar com o Confluência", en: "1st place with Confluência" }, s: FACUL[3], p: { pt: "Em Adequação da Solução ao Problema.", en: "In Solution-Problem Fit." }, logo: "/logos/projects/confluencia.png" },
            { b: { pt: "Minha marca de conteúdo", en: "My content brand" }, p: { pt: "Front-end explicado para quem está começando.", en: "Front-end explained for beginners." }, logo: "/logos/projects/frontista-nome.svg", tam: "larga" },
        ] },
    ] },
];

const CERTS: Record<string, { t: string; s: string; i: string; d: string; e?: L10n }> = {
    alg: { t: "Aperfeiçoamento em Algoritmo e Pensamento Computacional", s: "ALGORITMO", i: "Senac", d: "dez/2022", e: ESCOLA[0] },
    hw: { t: "Assistente de Suporte e Manutenção de Computadores", s: "MANUTENÇÃO", i: "Senac", d: "dez/2022", e: ESCOLA[0] },
    net: { t: "Assistente de Operação de Redes de Computadores", s: "REDES", i: "Senac", d: "dez/2023", e: ESCOLA[1] },
    en: { t: "Basic 1, Inglês", s: "INGLÊS", i: "Senac", d: "jul/2024" },
    dev: { t: "Assistente de Desenvolvimento de Aplicativos Computacionais", s: "DESENV. DE APPS", i: "Senac", d: "dez/2024", e: ESCOLA[2] },
    fafire: { t: "Desenvolvedor(a) Python Júnior", s: "PYTHON JÚNIOR", i: "UNIFAFIRE", d: "nov/2025", e: FACUL[0] },
    js: { t: "Formação Lógica de Programação", s: "LÓGICA DE PROG.", i: "DIO", d: "abr/2026" },
    dio: { t: "DIO Campus Expert, Turma 16", s: "CAMPUS EXPERT", i: "DIO", d: "jul/2026" },
};
const CKEYS = Object.keys(CERTS);

/* tamanho das imagens: reserva o lugar antes de elas carregarem */
const TAM: Record<string, [number, number]> = { dio: [1255, 742], js: [1700, 1179] };
const arquivo = (k: string) => `/certs/${k}.${k === "js" ? "webp" : "jpg"}`;

/* ══════════════════════════════════════════════════════════
   VISUALIZADOR DE CERTIFICADOS
══════════════════════════════════════════════════════════ */
function Viewer({ start, onClose }: { start: number; onClose: () => void }) {
    const { t } = useLang();
    const [k, setK] = useState(start);
    const swipeX = useRef(0);
    const n = CKEYS.length;
    const go = (d: number) => setK((x) => (x + d + n) % n);
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
        };
        window.addEventListener("keydown", onKey);
        document.documentElement.style.overflow = "hidden";
        return () => { window.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
    });
    const c = CERTS[CKEYS[k]];
    return (
        <div className="fixed inset-0 z-[60] grid grid-rows-[auto_1fr_auto_auto] bg-[rgba(2,6,14,.95)]" role="dialog" aria-modal="true" aria-label={t("Certificado", "Certificate")}>
            <div className="flex items-center justify-between gap-3 px-4 pt-4">
                <span className="font-sans text-xs tracking-widest text-cyan-200/70">{String(k + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
                <button type="button" onClick={onClose} aria-label={t("Fechar", "Close")} className="grid h-11 w-11 place-items-center rounded-full border border-cyan-400/40 bg-cyan-500/10 text-cyan-100">✕</button>
            </div>
            <div className="relative grid min-h-0 items-center px-4 sm:px-20" onPointerDown={(e) => { swipeX.current = e.clientX; }} onPointerUp={(e) => { const dx = e.clientX - swipeX.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }}>
                <button type="button" onClick={() => go(-1)} aria-label={t("Anterior", "Previous")} className="absolute left-6 top-1/2 z-10 hidden -translate-y-1/2 grid h-14 w-14 place-items-center rounded-full border-2 border-cyan-300 bg-[#0b0a1f]/90 text-3xl leading-none text-white shadow-[0_0_18px_rgba(0,190,255,.55)] sm:grid">‹</button>
                <figure className="grid min-w-0 justify-items-center gap-3">
                    <img src={arquivo(CKEYS[k])} alt={c.t} className="max-h-[calc(100vh-300px)] max-w-full rounded-md sm:max-h-[calc(100vh-210px)] shadow-[0_0_0_1px_rgba(0,190,255,.5),0_0_40px_rgba(0,149,255,.3)]" />
                    <figcaption className="text-center text-sm font-semibold text-white">{c.t}<small className="mt-1 block font-sans text-xs text-sky-200">{c.i} · {c.d}</small></figcaption>
                </figure>
                <button type="button" onClick={() => go(1)} aria-label={t("Próximo", "Next")} className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 grid h-14 w-14 place-items-center rounded-full border-2 border-cyan-300 bg-[#0b0a1f]/90 text-3xl leading-none text-white shadow-[0_0_18px_rgba(0,190,255,.55)] sm:grid">›</button>
            </div>
            <div className="flex justify-center gap-10 pt-2 sm:hidden">
                <button type="button" onClick={() => go(-1)} aria-label={t("Anterior", "Previous")} className="grid h-14 w-14 place-items-center rounded-full border-2 border-cyan-300 bg-[#0b0a1f]/90 text-3xl leading-none text-white shadow-[0_0_18px_rgba(0,190,255,.55)]">‹</button>
                <button type="button" onClick={() => go(1)} aria-label={t("Próximo", "Next")} className="grid h-14 w-14 place-items-center rounded-full border-2 border-cyan-300 bg-[#0b0a1f]/90 text-3xl leading-none text-white shadow-[0_0_18px_rgba(0,190,255,.55)]">›</button>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 px-4 pb-5 pt-3">
                {CKEYS.map((ck, i) => (
                    <button key={ck} type="button" onClick={() => setK(i)} aria-label={CERTS[ck].t}
                        className={`h-8 w-11 rounded border-2 bg-cover bg-center transition ${i === k ? "border-sky-400 opacity-100" : "border-transparent opacity-50"}`}
                        style={{ backgroundImage: `url(${arquivo(ck)})` }} />
                ))}
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════
   VIAGEM (rolagem para baixo vira movimento para o lado)
══════════════════════════════════════════════════════════ */
const RITMO = 1.5; // px na horizontal para cada px rolado
const limita = (v: number) => Math.min(1, Math.max(0, v));
const suave = (v: number) => v * v * (3 - 2 * v);

/* Maré: a cor do ano enche a letra como água. Duas ondas, a de trás mais escura e mais lenta, e uma crista clara na da frente. */
const tom = (cor: string, com: number, q: number) => "#" + [1, 3, 5].map((k) => Math.round(parseInt(cor.slice(k, k + 2), 16) * q + com * (1 - q)).toString(16).padStart(2, "0")).join("");
const onda = (cor: string, alto: number, crista?: string) => {
    const d = `M0 ${60 + alto}C100 ${60 - alto} 200 ${60 - alto} 300 ${60 + alto}S500 ${60 + alto * 3} 600 ${60 + alto}`;
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='340' viewBox='0 0 600 340' preserveAspectRatio='none'><path fill='${cor}' d='${d}V340H0Z'/>${crista ? `<path fill='none' stroke='${crista}' stroke-width='5' d='${d}'/>` : ""}</svg>`)}")`;
};
const mar = (cor: string, passo: number) => ({
    "--c": cor, "--x": `${-passo}em`, "--raso": tom(cor, 8, cor === "#ffffff" ? 0.56 : 0.46),
    backgroundImage: `${onda(cor, 19, cor === "#ffffff" ? undefined : tom(cor, 255, 0.45))}, ${onda(tom(cor, 8, 0.72), 15)}`,
}) as CSSProperties;

export default function Training() {
    const { t, pick, lang } = useLang();
    const [viewer, setViewer] = useState<number | null>(null);
    const viagem = useRef<HTMLDivElement>(null);
    const irPara = useRef<(qual: number) => void>(() => {});

    useEffect(() => {
        const raiz = viagem.current;
        if (!raiz) return;
        const um = <T extends Element>(s: string) => raiz.querySelector<T>(s)!;
        const todos = <T extends Element>(s: string) => [...raiz.querySelectorAll<T>(s)];
        const palco = um<HTMLElement>(".tj__palco"), trilho = um<HTMLElement>(".tj__trilho");
        const digitos = um<HTMLElement>(".tj__dig > span"), palavras = todos<HTMLElement>(".tj__pal i");
        const certs = todos<HTMLElement>(".tj__cert"), inicios = todos<HTMLElement>("[data-inicio]"), fatos = todos<HTMLElement>(".tj__fato");
        const tela = um<HTMLCanvasElement>(".tj__luz"), ctx = tela.getContext("2d")!, colunas = todos<HTMLElement>(".tj__col");
        const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let W = 1, total = 0, ritmo = RITMO, larg = 0, x = -1, raf = 0, ultimo = 0;
        let marcos: number[] = [], meios: number[] = [], lados: number[] = [];

        /* O feixe de luz: fios finos que se trançam, na cor de cada ano. Passa por trás dos certificados
           e contorna os textos, uma vez por cima e outra por baixo, sem encostar nas letras. */
        // posição no trilho, sem contar as transformações
        const pos = (e: HTMLElement) => { let l = 0, n: HTMLElement | null = e; while (n && n !== trilho) { l += n.offsetLeft; n = n.offsetParent as HTMLElement | null; } return l; };
        type No = { x: number; y: number; a: number };
        let caminho: No[] = [], altura = 0, vento = 0, naTela = false, laco = 0, tq = 0;
        const FIOS = 7, PASSO = 6, BORDA = 22, ABRE = 34;
        const traca = () => {
            const v = tela.parentElement!.getBoundingClientRect(), dpr = Math.min(1.5, window.devicePixelRatio || 1);
            altura = v.height + BORDA * 2;
            tela.width = Math.round(W * dpr); tela.height = Math.round(altura * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            caminho = [{ x: -700, y: altura * 0.2, a: 1 }];
            let porCima = false;
            for (const col of colunas) {
                const l = pos(col), larguraCol = col.offsetWidth, img = col.querySelector<HTMLElement>(".tj__cert img");
                const dy = parseFloat(getComputedStyle(col).translate.split(" ")[1] || "0"), topo = col.offsetTop + dy + BORDA;
                if (img) {
                    const y = topo + img.offsetHeight / 2, m = img.offsetWidth * 0.3;
                    caminho.push({ x: l + m, y, a: 1 }, { x: l + img.offsetWidth - m, y, a: 1 });
                    continue;
                }
                // a faixa livre acima ou abaixo do texto: quanto mais folga, mais os fios se abrem
                const pe = topo + col.offsetHeight, emCima = topo - BORDA - 6, embaixo = altura - 6 - pe;
                if (porCima && emCima < 40 && embaixo > emCima) porCima = false; // sem espaço, encostaria no título
                const folga = Math.min(46, Math.max(12, porCima ? emCima * 0.5 + 2 : embaixo));
                const a = Math.max(0.08, Math.min(0.7, (folga - 10) / ABRE)), y = porCima ? topo - folga : pe + folga;
                caminho.push({ x: l + 6, y, a }, { x: l + larguraCol - 30, y, a });
                porCima = !porCima;
            }
            caminho.push({ x: trilho.scrollWidth + 260, y: altura * 0.5, a: 1 });
        };
        const desenha = (agora: number) => {
            ctx.clearRect(0, 0, W, altura);
            if (!caminho.length) return;
            const ponta = calmo ? W + 20 : W * (0.88 + 0.4 * suave(limita((x - total + W * 0.5) / (W * 0.5)))), t = calmo ? 0 : agora * 0.0009;
            const cor = ctx.createLinearGradient(0, 0, W, 0);
            marcos.forEach((m, i) => {
                const p = (m - x) / W;
                if (i && p > 0 && p < 1) cor.addColorStop(Math.max(0, p - 0.16), ANOS[i - 1].c);
                if (p > 0 && p < 1) cor.addColorStop(p, ANOS[i].c);
            });
            const ini = Math.max(0, marcos.filter((m) => m <= x).length - 1), fim = Math.max(0, marcos.filter((m) => m < x + W).length - 1);
            const prox = marcos[ini + 1];
            if (!(prox !== undefined && prox - x < W * 0.16)) cor.addColorStop(0, ANOS[ini].c);
            cor.addColorStop(1, ANOS[fim].c);
            ctx.strokeStyle = cor;
            ctx.lineCap = "round";
            const xs: number[] = [], ys: number[] = [], as: number[] = [];
            let k = 0;
            for (let sx = -10; sx <= Math.min(ponta, W + 10); sx += PASSO) {
                const wx = sx + x;
                while (k < caminho.length - 2 && caminho[k + 1].x < wx) k++;
                const p = caminho[k], q = caminho[k + 1], u = suave(limita((wx - p.x) / Math.max(1, q.x - p.x)));
                xs.push(sx); ys.push(p.y + (q.y - p.y) * u);
                as.push((p.a + (q.a - p.a) * u) * Math.min(1, (ponta - sx) / (W * 0.2)) * (ABRE + vento * p.a * q.a));
            }
            for (let i = 0; i < FIOS; i++) {
                const meio = i === 3;
                ctx.globalAlpha = meio ? 1 : 0.62 - Math.abs(i - 3) * 0.12;
                ctx.lineWidth = meio ? 2.4 : 1.3;
                ctx.beginPath();
                for (let j = 0; j < xs.length; j++) {
                    const wx = xs[j] + x, y = ys[j] + as[j] * Math.sin(wx * (0.009 + i * 0.0007) + i * 0.9 + t * (1 + i * 0.13));
                    if (j) ctx.lineTo(xs[j], y); else ctx.moveTo(xs[j], y);
                }
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        };
        // enquanto a seção está na tela o feixe ondula devagar, a 30 quadros; rolando, acompanha a rolagem
        const ondula = (agora: number) => {
            laco = naTela && !calmo ? requestAnimationFrame(ondula) : 0;
            if (raf || agora - tq < 32) return;
            tq = agora;
            vento *= 0.9;
            desenha(agora);
        };

        const alvo = () => Math.min(total, Math.max(0, -raiz.getBoundingClientRect().top * ritmo));

        const pinta = () => {
            trilho.style.transform = `translate3d(${-x.toFixed(2)}px,0,0)`;
            // o dígito e a palavra do ano entram pela direita quando o ano seguinte chega
            let ano = 0;
            marcos.forEach((m, i) => { if (i) ano += suave(limita((W * 0.78 - (m - x)) / (W * 0.42))); });
            digitos.style.transform = `translateX(${(-ano * 0.405).toFixed(4)}em)`;
            palavras.forEach((e, i) => {
                const d = i - ano;
                e.style.visibility = Math.abs(d) < 0.999 ? "" : "hidden";
                e.style.transform = `translateX(${(d * larg).toFixed(1)}px)`;
            });
            // os certificados chegam menores e inclinados, e assentam ao passar pelo meio
            if (!calmo) certs.forEach((c, i) => {
                const k = suave(limita((W * 1.08 - (meios[i] - x)) / (W * 0.5)));
                c.style.transform = `scale(${(0.72 + 0.28 * k).toFixed(3)}) rotate(${((1 - k) * (i % 2 ? -9 : 9)).toFixed(2)}deg)`;
            });
            // os fatos vêm mais depressa que o resto, o de baixo um pouco depois do de cima
            if (!calmo) fatos.forEach((f, i) => {
                const k = suave(limita((W * (f.previousElementSibling?.classList.contains("tj__fato") ? 0.94 : 1.04) - (lados[i] - x)) / (W * 0.42)));
                f.style.transform = `translate3d(${((1 - k) * W * 0.2).toFixed(1)}px,0,0)`;
                f.style.opacity = k.toFixed(3);
            });
        };

        const quadro = (agora: number) => {
            raf = 0;
            const a = alvo(), antes = x, dt = Math.min(50, agora - (ultimo || agora - 16));
            ultimo = agora;
            x += (a - x) * (calmo ? 1 : 1 - Math.pow(0.86, dt / 16.7));
            if (Math.abs(a - x) < 0.3) x = a;
            pinta();
            vento += (Math.min(26, Math.abs(x - antes) * 0.8) - vento) * 0.12;
            desenha(agora);
            if (!calmo && x !== antes) window.dispatchEvent(new CustomEvent("star-drift", { detail: x - antes }));
            if (x !== a) raf = requestAnimationFrame(quadro); else ultimo = 0;
        };
        const acorda = () => { if (!raf) raf = requestAnimationFrame(quadro); };

        const medir = () => {
            W = palco.clientWidth;
            ritmo = W < 760 ? 1.25 : RITMO;
            total = Math.max(0, trilho.scrollWidth - W);
            raiz.style.height = `${palco.offsetHeight + total / ritmo}px`;
            larg = um<HTMLElement>(".tj__pal").clientWidth;
            marcos = inicios.map((e) => pos(e));
            meios = certs.map((e) => pos(e) + e.offsetWidth / 2);
            lados = fatos.map(pos);
            x = alvo();
            pinta();
            traca();
            desenha(performance.now());
        };

        irPara.current = (qual) => {
            const topo = raiz.getBoundingClientRect().top + window.scrollY;
            const ate = meios[qual] - W / 2;
            window.scrollTo({ top: topo + Math.min(total, Math.max(0, ate)) / ritmo, behavior: calmo ? "auto" : "smooth" });
        };

        medir();
        const ro = new ResizeObserver(medir);
        ro.observe(palco);
        ro.observe(trilho);
        const io = new IntersectionObserver(([e]) => { naTela = e.isIntersecting; raiz.classList.toggle("tj--viva", naTela); if (naTela && !laco && !calmo) laco = requestAnimationFrame(ondula); });
        io.observe(palco);
        document.fonts?.ready.then(medir);
        window.addEventListener("scroll", acorda, { passive: true });
        return () => {
            ro.disconnect();
            io.disconnect();
            cancelAnimationFrame(raf);
            cancelAnimationFrame(laco);
            window.removeEventListener("scroll", acorda);
        };
    }, [lang]);

    let n = -1;
    let coluna = -1;
    return (
        <section id="training" className="relative pt-28">
            <div className="px-4 text-center">
                <h2 className="sec-title text-4xl md:text-5xl bg-gradient-to-r from-emerald-400 via-green-400 to-cyan-400 bg-clip-text text-transparent">
                    <span className="text-emerald-400/40 font-light">&lt;</span>
                    {" "}{t("Trajetória", "Journey")}{" "}
                    <span className="text-emerald-400/40 font-light">/&gt;</span>
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400">
                    {t("Cursos, certificados e a trajetória que me trouxe até aqui.", "Courses, certificates and the path that brought me here.")}
                </p>
            </div>

            <div className="tj" data-cert-wall ref={viagem}>
                <div className="tj__palco">
                    <div className="tj__ano" aria-hidden="true">
                        <span className="tj__mar" style={mar("#ffffff", 0)}>202</span>
                        <span className="tj__dig"><span>{ANOS.map((a) => <i key={a.y} className="tj__mar" style={mar(a.c, 1.2)}>{a.y[3]}</i>)}</span></span>
                        <span className="tj__pal">{ANOS.map((a) => <i key={a.y} className="tj__mar" style={mar(a.c, 1.77)}>{pick(a.l)}</i>)}</span>
                    </div>

                    <div className="tj__vao">
                        <canvas className="tj__luz" aria-hidden="true" />
                        <div className="tj__trilho">
                            {ANOS.map((a) => a.cols.map((col, k) => {
                                coluna++;
                                const estilo = { "--dy": `${[-1.6, 1.8, -0.6, 2.2][coluna % 4]}svh` } as CSSProperties;
                                const inicio = k === 0 ? { "data-inicio": a.y } : {};
                                const titulo = k === 0 && <h3 className="sr-only">{a.y}, {pick(a.l)}</h3>;
                                if ("cert" in col) {
                                    const i = CKEYS.indexOf(col.cert), c = CERTS[col.cert], [w, h] = TAM[col.cert] ?? [907, 639], ordem = ++n;
                                    return (
                                        <div key={a.y + k} className="tj__col" style={estilo} {...inicio}>
                                            {titulo}
                                            <button type="button" className="tj__cert" style={{ "--f": ordem * 2.3, "--v": ordem % 2 ? -1 : 1 } as CSSProperties} onClick={() => setViewer(i)} aria-label={`${t("Abrir certificado", "Open certificate")}: ${c.t}`}
                                                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) irPara.current(ordem); }}>
                                                <img src={arquivo(col.cert)} alt="" width={w} height={h} draggable={false} />
                                                {c.e && <em>{pick(c.e)}</em>}
                                                <b>{c.t}</b>
                                                <small>{c.i}, {c.d}</small>
                                            </button>
                                        </div>
                                    );
                                }
                                return (
                                    <div key={a.y + k} className="tj__col tj__fatos" style={estilo} {...inicio}>
                                        {titulo}
                                        {col.fatos.map((f, q) => (
                                            <div key={f.b.pt} className="tj__fato" style={{ "--f": coluna * 1.7 + q * 2.6 } as CSSProperties}>
                                                {f.logo && <img src={f.logo} alt="" data-tam={f.tam} draggable={false} />}
                                                {f.s && <em>{pick(f.s)}</em>}
                                                <b>{pick(f.b)}</b>
                                                {f.p && <p>{pick(f.p)}</p>}
                                            </div>
                                        ))}
                                    </div>
                                );
                            }))}
                        </div>
                    </div>
                </div>
            </div>
            {viewer !== null && <Viewer start={viewer} onClose={() => setViewer(null)} />}
        </section>
    );
}
