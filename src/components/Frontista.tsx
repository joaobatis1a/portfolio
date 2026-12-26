import { useEffect, useRef, useState } from "react";
import { ProjectMotion } from "./Projects";
import { useLang } from "../i18n/context";
import { FRONTISTA_LINKS, FRONTISTA_ROWS, type FrontistaRow, type FrontistaTile, type Text } from "../data/frontista";

const ratioOf = (r: string) => { const [w, h] = r.split("/").map(Number); return w / h; };

/* Um único IntersectionObserver para todos os tiles.
   "near": o tile está na tela (monta a animação); "focus": está bem visível (vídeo toca). */
type Watch = (near: boolean, focus: boolean) => void;
const watchers = new Map<Element, Watch>();
let sharedObserver: IntersectionObserver | null = null;
function observe(el: Element, cb: Watch) {
    if (!sharedObserver) {
        sharedObserver = new IntersectionObserver(entries => {
            for (const e of entries) watchers.get(e.target)?.(e.isIntersecting, e.intersectionRatio >= 0.6);
        }, { threshold: [0, 0.6], rootMargin: "0px 160px 0px 160px" });
    }
    watchers.set(el, cb);
    sharedObserver.observe(el);
    return () => { watchers.delete(el); sharedObserver?.unobserve(el); };
}

function useOnScreen<T extends Element>() {
    const ref = useRef<T>(null);
    const [state, setState] = useState({ near: false, focus: false });
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        return observe(el, (near, focus) =>
            setState(prev => (prev.near === near && prev.focus === focus ? prev : { near, focus })));
    }, []);
    return [ref, state] as const;
}

function useText() {
    const { lang } = useLang();
    return (v: Text | undefined) => (v === undefined ? undefined : typeof v === "string" ? v : v[lang]);
}

/* Vagas: decodificar vídeo e redesenhar animações é o que mais pesa no carrossel.
   Quem quer ficar ativo entra na fila; quando uma vaga abre, o próximo da fila ganha. */
function createSlots(max: number) {
    const granted = new Set<number>();
    const queue: number[] = [];
    const subs = new Map<number, (g: boolean) => void>();
    let uid = 0;
    const pump = () => {
        while (granted.size < max && queue.length) {
            const id = queue.shift()!;
            granted.add(id);
            subs.get(id)?.(true);
        }
    };
    const release = (id: number) => {
        if (granted.delete(id)) subs.get(id)?.(false);
        const i = queue.indexOf(id);
        if (i >= 0) queue.splice(i, 1);
        pump();
    };
    return {
        join(cb: (g: boolean) => void) { const id = ++uid; subs.set(id, cb); return id; },
        want(id: number) { if (!granted.has(id) && !queue.includes(id)) { queue.push(id); pump(); } },
        release,
        leave(id: number) { subs.delete(id); release(id); },
    };
}
type Slots = ReturnType<typeof createSlots>;
const videoSlots = createSlots(2);
const motionSlots = createSlots(3);

function useSlot(slots: Slots, want: boolean) {
    const [granted, setGranted] = useState(false);
    const idRef = useRef(0);
    useEffect(() => {
        const id = slots.join(setGranted);
        idRef.current = id;
        return () => slots.leave(id);
    }, [slots]);
    useEffect(() => {
        const id = idRef.current;
        if (!id) return;
        if (want) slots.want(id); else slots.release(id);
    }, [want, slots]);
    return granted;
}

/* Vídeo: a capa é uma imagem; o <video> só existe enquanto o tile tem vaga */
function VideoTile({ src, poster, focus }: { src: string; poster?: string; focus: boolean }) {
    const playing = useSlot(videoSlots, focus);
    const fill = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" } as const;
    return (
        <>
            {poster && <img src={poster} alt="" loading="lazy" decoding="async" draggable={false} style={fill} />}
            {playing && <video src={src} poster={poster} autoPlay muted loop playsInline disablePictureInPicture disableRemotePlayback style={fill} />}
        </>
    );
}

/* Animação de projeto: congelada num quadro bonito; só roda (15 fps) enquanto tem vaga */
function MotionTile({ project, focus }: { project: string; focus: boolean }) {
    const animate = useSlot(motionSlots, focus);
    return <ProjectMotion id={project} fps={animate ? 15 : 0} />;
}

/* Post da marca: um caractere gigante cortado pela borda e a frase em cima */
function NoteTile({ tile }: { tile: Extract<FrontistaTile, { kind: "note" }> }) {
    const tx = useText();
    return (
        <div className={`ft-post${tile.green ? " ft-post--v" : ""}`}>
            <span className="ft-sign" aria-hidden="true">{tile.sign}</span>
            <p className={tile.display ? "ft-display" : "ft-note"}>{tx(tile.text)}</p>
        </div>
    );
}

const LOGOS: Record<string, { name: string; src: string; color: string; round?: boolean }> = {
    praxis:     { name: "Praxis",     src: "/logos/projects/praxis.png",     color: "#4f7df9" },
    ponte:      { name: "PONTE",      src: "/logos/projects/ponte-animado.svg", color: "#fb923c" },
    benevo:     { name: "Benevo",     src: "/logos/projects/benevo.png",     color: "#93c5fd", round: true },
    limpattack: { name: "Limpattack", src: "/logos/projects/limpattack.png", color: "#fb923c" },
};

/* Cartão com a logo do projeto dentro, flutuando devagar */
function LogoTile({ tile }: { tile: Extract<FrontistaTile, { kind: "logo" }> }) {
    const l = LOGOS[tile.project];
    const seed = tile.project.length;
    return (
        <div style={{ position: "absolute", inset: 0, "--c": l.color,
            background: `radial-gradient(65% 55% at 50% 42%, color-mix(in srgb, ${l.color} 24%, transparent), transparent 72%), linear-gradient(160deg, #08110c, #030705)` } as React.CSSProperties}>
            <div className="ft-lg" style={{ animationDuration: `${5.5 + seed * 0.3}s`, animationDelay: `${-seed * 0.9}s` }}>
                <img src={l.src} alt={`Logo ${l.name}`} draggable={false} style={{ animationDuration: `${(5.5 + seed * 0.3) * 1.3}s`, animationDelay: `${-seed * 0.9}s`, ...(l.round ? { borderRadius: "22%" } : {}) }} />
            </div>
            <span className="ft-caption">{l.name}</span>
        </div>
    );
}

function Tile({ tile, height }: { tile: FrontistaTile; height: number }) {
    const tx = useText();
    const [ref, { near, focus }] = useOnScreen<HTMLDivElement>();
    const width = Math.round(height * ratioOf(tile.ratio));
    const href = tile.kind === "video" || tile.kind === "image" ? tile.href : undefined;
    const title = tile.kind === "video" || tile.kind === "image" ? tx(tile.title) : undefined;
    const accent = tile.kind === "logo" ? `color-mix(in srgb, ${LOGOS[tile.project].color} 35%, transparent)` : "rgba(34,197,94,0.18)";

    const body = (
        <>
            {tile.kind === "motion" && near && <MotionTile project={tile.project} focus={focus} />}
            {tile.kind === "video" && <VideoTile src={tile.src} poster={tile.poster} focus={focus} />}
            {tile.kind === "image" && <img src={tile.src} alt={tx(tile.alt)} loading="lazy" decoding="async" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
            {tile.kind === "note" && <NoteTile tile={tile} />}
            {tile.kind === "logo" && <LogoTile tile={tile} />}
            {tile.kind === "video" && <span className="ft-rec"><i />REC</span>}
            {title && <span className="ft-caption">{title}</span>}
        </>
    );

    return (
        <div ref={ref} className={`ft-tile${tile.kind === "note" ? " ft-tile--post" : ""}`} style={{ width, height, borderColor: accent }}>
            {href
                ? <a href={href} target="_blank" rel="noopener noreferrer" style={{ position: "absolute", inset: 0 }}>{body}</a>
                : body}
        </div>
    );
}

function Row({ row, mobile, vw, trackRef, onHover }: {
    row: FrontistaRow; mobile: boolean; vw: number;
    trackRef: (el: HTMLDivElement | null) => void;
    onHover: (h: boolean) => void;
}) {
    const h = row.height[mobile ? 1 : 0];
    // A lista só se repete até uma cópia cobrir a tela inteira (a trilha tem 2 cópias para o laço sem emenda)
    const gap = mobile ? 10 : 14;
    const copyW = row.tiles.reduce((sum, t) => sum + Math.round(h * ratioOf(t.ratio)) + gap, 0);
    const repeat = Math.max(1, Math.ceil(vw / copyW));
    const set = Array.from({ length: repeat }, () => row.tiles).flat();
    return (
        <div className="ft-row" onMouseEnter={() => onHover(true)} onMouseLeave={() => onHover(false)}>
            <div ref={trackRef} className="ft-track">
                {[0, 1].map(copy => (
                    <div key={copy} className="ft-copy" aria-hidden={copy === 1 || undefined}>
                        {set.map((t, i) => <Tile key={i} tile={t} height={h} />)}
                    </div>
                ))}
            </div>
        </div>
    );
}

const TIKTOK_PATH = "M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.32 6.32 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.15 8.15 0 004.77 1.52V6.74a4.85 4.85 0 01-1-.05z";

function SocialLinks() {
    const { t } = useLang();
    const links = [
        { href: FRONTISTA_LINKS.tiktok, name: "TikTok", note: t("vídeos curtos", "short videos"),
          icon: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d={TIKTOK_PATH} /></svg> },
        { href: FRONTISTA_LINKS.instagram, name: "Instagram", note: t("reels e bastidores", "reels & behind the scenes"),
          icon: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" /></svg> },
    ];
    return (
        <div className="relative z-10 mt-7 flex flex-col items-center">
            <div className="grid w-full max-w-2xl grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {links.map((l, i) => (
                    <a key={l.name} style={{ "--i": i + 2 } as React.CSSProperties} href={l.href} target="_blank" rel="noopener noreferrer" className="ft-chan holo-blue">
                        <span className="ft-chan-ico" aria-hidden="true">{l.icon}</span>
                        <span className="ft-chan-text">
                            <b>{l.name}</b>
                            <small>@frontista · {l.note}</small>
                        </span>
                        <span className="ft-chan-go" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12L12 4M6 4h6v6" /></svg></span>
                    </a>
                ))}
            </div>
        </div>
    );
}

export default function Frontista() {
    const { t } = useLang();
    const sectionRef = useRef<HTMLElement>(null);
    const tracks = useRef<(HTMLDivElement | null)[]>([]);
    const hovered = useRef<boolean[]>(FRONTISTA_ROWS.map(() => false));
    const [mobile, setMobile] = useState(false);
    const [still, setStill] = useState(false);
    const [inView, setInView] = useState(false);
    const [titulo, setTitulo] = useState(false);
    const [vw, setVw] = useState(() => (typeof window === "undefined" ? 1440 : window.innerWidth));

    useEffect(() => {
        let raf = 0;
        const onResize = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setVw(window.innerWidth)); };
        window.addEventListener("resize", onResize);
        return () => { window.removeEventListener("resize", onResize); cancelAnimationFrame(raf); };
    }, []);

    useEffect(() => {
        const mq = window.matchMedia("(max-width: 640px)");
        const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
        const sync = () => { setMobile(mq.matches); setStill(rm.matches); };
        sync();
        mq.addEventListener("change", sync);
        rm.addEventListener("change", sync);
        return () => { mq.removeEventListener("change", sync); rm.removeEventListener("change", sync); };
    }, []);

    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px 0px" });
        // Com as fileiras cobrindo a tela, o fundo de estrelas congela (libera a GPU para o carrossel)
        const freeze = new IntersectionObserver(([e]) =>
            window.dispatchEvent(new CustomEvent("starfield-freeze", { detail: e.isIntersecting })), { rootMargin: "-30% 0px -30% 0px" });
        const rows = sectionRef.current?.querySelector(".ft-rows");
        if (rows) freeze.observe(rows);
        // O nome só se abre quando já dá para ver; saiu da tela, fecha para abrir de novo na volta
        const abre = new IntersectionObserver(([e]) => setTitulo(e.isIntersecting), { rootMargin: "0px 0px -18% 0px" });
        const nome = sectionRef.current?.querySelector(".ft-title");
        if (nome) abre.observe(nome);
        if (sectionRef.current) obs.observe(sectionRef.current);
        return () => { obs.disconnect(); freeze.disconnect(); abre.disconnect(); window.dispatchEvent(new CustomEvent("starfield-freeze", { detail: false })); };
    }, []);

    /* Loop das fileiras: velocidade base + empurrão da rolagem (rolar para cima inverte).
       Só translate3d (camada composta, sem repintar) e a meia-largura fica em cache. */
    useEffect(() => {
        if (!inView || still) return;
        const offsets = FRONTISTA_ROWS.map(() => 0);
        const speedMul = FRONTISTA_ROWS.map(() => 1);
        const halves = FRONTISTA_ROWS.map(() => 0);
        let lastY = window.scrollY;
        let boost = 0;
        let last = performance.now();
        let frame = 0;
        let raf = 0;

        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const y = window.scrollY;
            const dy = y - lastY;
            lastY = y;
            boost += (dy * 0.9 - boost) * 0.12;
            const remeasure = frame++ % 45 === 0;

            FRONTISTA_ROWS.forEach((row, i) => {
                const el = tracks.current[i];
                if (!el) return;
                // Com o mouse em cima a fileira só desacelera um pouco: continua andando
                speedMul[i] += ((hovered.current[i] ? 0.5 : 1) - speedMul[i]) * 0.08;
                offsets[i] += row.dir * (row.speed * dt * speedMul[i] + boost * (0.6 + (i % 3) * 0.25));
                if (remeasure || !halves[i]) halves[i] = el.scrollWidth / 2;
                const half = halves[i];
                if (!half) return;
                const m = ((offsets[i] % half) + half) % half;
                el.style.transform = `translate3d(${-m.toFixed(1)}px,0,0)`;
            });
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [inView, still]);

    return (
        <section ref={sectionRef} id="frontista" className={`relative overflow-hidden py-24${still ? " ft-still" : ""}`}>
            {/* Cabeçalho */}
            <div className="relative z-10 px-4 mb-12 text-center"
                style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : "translateY(18px)", transition: "opacity 0.6s ease, transform 0.6s ease" }}>
                <h2 className={`ft-title${titulo ? " ft-title--on" : ""}`} aria-label="Frontista">
                    <i aria-hidden="true">&lt;</i>
                    <span className="ft-nome" aria-hidden="true">
                        {[..."Frontista"].map((l, k) => <b key={k} style={{ "--k": k } as React.CSSProperties}><span>{l}</span></b>)}
                    </span>
                    <i aria-hidden="true">/&gt;</i>
                </h2>
                <p className="mt-4 max-w-xl mx-auto text-sm leading-relaxed text-zinc-400">
                    {t("Meu sobrenome + front-end: aqui eu documento minha evolução e explico programação para quem está começando.", "My last name + front-end: where I document my growth and explain programming to beginners.")}
                </p>
                <SocialLinks />
            </div>

            {/* Fileiras */}
            <div className="ft-rows">
                {FRONTISTA_ROWS.map((row, i) => (
                    <Row key={i} row={row} mobile={mobile} vw={vw}
                        trackRef={el => { tracks.current[i] = el; }}
                        onHover={h => { hovered.current[i] = h; }} />
                ))}
            </div>

            <style>{`
                .ft-rows { position: relative; display: flex; flex-direction: column; gap: 14px; }
                .ft-rows::before, .ft-rows::after {
                    content: ""; position: absolute; top: 0; bottom: 0; width: 7%; z-index: 3; pointer-events: none;
                }
                .ft-rows::before { left: 0; background: linear-gradient(90deg, #000, transparent); }
                .ft-rows::after { right: 0; background: linear-gradient(270deg, #000, transparent); }
                .ft-row { overflow: hidden; padding: 10px 0; contain: layout paint; }
                .ft-track { display: flex; width: max-content; will-change: transform; }
                .ft-copy { display: flex; gap: 14px; padding-right: 14px; }
                .ft-tile {
                    position: relative; flex-shrink: 0; overflow: hidden; border-radius: 14px;
                    border: 1px solid; background: rgba(3,7,5,0.96); contain: layout paint style;
                    transition: transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s ease;
                }
                .ft-tile:hover { transform: scale(1.035); box-shadow: 0 0 28px rgba(34,197,94,0.18); z-index: 2; }
                .ft-rec {
                    position: absolute; top: 8px; left: 8px; z-index: 1;
                    display: flex; align-items: center; gap: 5px; padding: 2px 7px; border-radius: 6px;
                    font: 700 9px/1.4 monospace; letter-spacing: 1.5px; color: rgba(255,255,255,0.85);
                    background: rgba(0,0,0,0.65);
                }
                .ft-rec i { width: 6px; height: 6px; border-radius: 50%; background: #f43f5e; animation: ftRec 1.2s ease-in-out infinite; }
                @keyframes ftRec { 50% { opacity: 0.25; } }
                .ft-caption {
                    position: absolute; left: 0; right: 0; bottom: 0; padding: 26px 12px 10px;
                    font-size: 12px; font-weight: 600; line-height: 1.25; color: #fff;
                    background: linear-gradient(transparent, rgba(0,0,0,0.78));
                }
                /* Marca: a letra em pixel já traz luz e sombra; a paleta troca as cores */
                @font-face { font-family: "Frontista"; src: url("/fonts/frontista.woff2") format("woff2"); font-display: swap; }
                @font-palette-values --ft-branco { font-family: "Frontista"; base-palette: 1; }
                @font-palette-values --ft-preto { font-family: "Frontista"; base-palette: 2; }
                @font-palette-values --ft-fundo { font-family: "Frontista"; base-palette: 3; }
                /* A tag fechada </> se abre e revela o nome; depois um pulo verde corre as letras */
                .ft-title { display: flex; justify-content: center; gap: .3em; margin: 0; font: 400 min(36px, 9vw)/1.2 "Frontista", "Bebas Neue", sans-serif; color: #00c853; white-space: nowrap; }
                @media (min-width: 768px) { .ft-title { font-size: 48px; } }
                .ft-title i { font-style: normal; transition: transform .75s steps(14) .25s; }
                .ft-title i:first-child { transform: translateX(3.2em); }
                .ft-title i:last-child { transform: translateX(-3.2em); }
                .ft-nome { display: flex; clip-path: inset(-30% 50%); transition: clip-path .75s steps(14) .25s; }
                .ft-title--on i:first-child, .ft-title--on i:last-child { transform: none; }
                .ft-title--on .ft-nome { clip-path: inset(-30% 0); }
                .ft-nome b { font-weight: 400; font-palette: --ft-branco; color: #fff; }
                .ft-nome b:first-child { font-palette: normal; color: #00c853; }
                .ft-nome b span { display: block; transition: transform .18s steps(3); }
                .ft-title--on b { animation: ftPulo 4.2s steps(1) calc(1.3s + var(--k) * .09s) infinite; }
                .ft-nome b:hover span { transform: translateY(-.2em); }
                @keyframes ftPulo {
                    0%, 9%, 100% { transform: none; }
                    1.5%, 6.5% { transform: translateY(-.1em); font-palette: normal; color: #00c853; }
                    3%, 5% { transform: translateY(-.2em); font-palette: normal; color: #00c853; }
                }
                .ft-still .ft-title *, .ft-still .ft-title i:first-child, .ft-still .ft-title i:last-child { animation: none; transition: none; transform: none; clip-path: none; }
                .ft-tile--post { border: 0; border-radius: 0; }
                .ft-post { position: absolute; inset: 0; container-type: size; overflow: hidden; background: #0f0f0f; color: #fff; }
                .ft-post--v { background: #00c853; color: #0f0f0f; }
                .ft-post p { position: absolute; left: 7cqmin; right: 7cqmin; top: 8cqmin; margin: 0; }
                .ft-sign { position: absolute; right: -5cqmin; bottom: -22cqmin; font: 400 84cqmin/1 "Frontista", sans-serif; color: #00c853; }
                .ft-post--v .ft-sign { font-palette: --ft-preto; color: #0f0f0f; }
                .ft-note { font-size: 14px; line-height: 1.35; font-weight: 600; }
                .ft-display { font: 400 11cqmin/1.25 "Frontista", sans-serif; font-palette: --ft-branco; white-space: pre-line; }
                .ft-post--v .ft-display { font-palette: --ft-preto; }
                @media (max-width: 640px) {
                    .ft-rows, .ft-copy { gap: 10px; }
                    .ft-copy { padding-right: 10px; }
                    .ft-note { font-size: 11px; }
                    .ft-caption { font-size: 10px; padding: 18px 8px 7px; }
                }

                .ft-lg { position: absolute; inset: 0 0 28px; display: grid; place-items: center; animation: ftLogoFloat 6s ease-in-out infinite; }
                .ft-lg img { display: block; width: 52%; max-height: 50%; object-fit: contain; filter: drop-shadow(0 10px 14px rgba(0,0,0,.55)); animation: ftLogoRot 8s ease-in-out infinite; }
                @keyframes ftLogoFloat { 0%,100% { transform: translate(0,0); } 25% { transform: translate(7px,-10px); } 50% { transform: translate(-4px,-16px); } 75% { transform: translate(-8px,-6px); } }
                @keyframes ftLogoRot { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
                .ft-still .ft-lg, .ft-still .ft-lg img { animation: none; }

                /* Sem animação: as fileiras viram faixas roláveis com o dedo ou o trackpad */
                .ft-still .ft-row { overflow-x: auto; scrollbar-width: none; }
                .ft-still .ft-copy[aria-hidden] { display: none; }

                /* Perfis: holograma azul, como os cartões de Habilidades */
                .ft-chan { display: flex; align-items: center; gap: 14px; padding: 12px 22px 12px 14px; border-radius: 999px; text-decoration: none; }
                .ft-chan > * { position: relative; z-index: 1; }
                .ft-chan:hover { transform: translateY(-2px); }
                .ft-chan-ico {
                    width: 40px; height: 40px; flex-shrink: 0; display: grid; place-items: center; border-radius: 999px;
                    color: rgba(120,210,255,0.95); background: rgba(0,100,255,0.1); border: 1px solid rgba(0,149,255,0.3);
                    box-shadow: inset 0 0 12px rgba(0,100,255,0.1); transition: color 0.25s ease, box-shadow 0.25s ease;
                }
                .ft-chan:hover .ft-chan-ico { color: #fff; box-shadow: inset 0 0 14px rgba(0,149,255,0.3), 0 0 14px rgba(0,149,255,0.35); }
                .ft-chan-text { display: flex; flex-direction: column; flex: 1; min-width: 0; line-height: 1.3; }
                .ft-chan-text b { font-size: 15px; font-weight: 700; letter-spacing: 0.5px; color: rgba(120,210,255,0.95); text-shadow: 0 0 12px rgba(0,180,255,0.6); }
                .ft-chan-text small { font-family: monospace; font-size: 11px; color: rgba(150,210,255,0.6); }
                .ft-chan-go { font-size: 16px; color: rgba(0,200,255,0.75); transition: transform 0.25s ease; }
                .ft-chan:hover .ft-chan-go { transform: translate(3px, -3px); }
            `}</style>
        </section>
    );
}
