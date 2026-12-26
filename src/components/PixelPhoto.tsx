import { useEffect, useRef } from "react";

/* Foto do Sobre: chega em blocos grandes que ganham definição até virar foto.
   Onde o mouse (ou o dedo) passa, ela volta a ser pixel e se refaz. */
const BLOCO = 40; // px na tela; cada nível divide o bloco por 2
const NIVEIS = 4;
const RAIO = 78;

type Nivel = { cols: number; cor: (string | null)[] };

export default function PixelPhoto({ src, alt }: { src: string; alt: string }) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const c = ref.current;
        const g = c?.getContext("2d");
        if (!c || !g) return;
        const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const img = new Image();
        let w = 0, h = 0, s = 0, cols = 0, rows = 0, dpr = 1;
        let niveis: Nivel[] = [];
        let calor = new Float32Array(0);
        let visivel = false, inicio = -1, raf = 0, antes = 0;
        let mx = -1e4, my = -1e4;

        /* cor média de cada bloco, do menor para o maior */
        const medir = () => {
            const r = c.getBoundingClientRect();
            if (!r.width || !img.naturalWidth) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            s = Math.round((BLOCO * dpr) / 8) * 8;
            w = c.width = Math.round(r.width * dpr);
            h = c.height = Math.round(r.height * dpr);
            cols = Math.ceil(w / s);
            rows = Math.ceil(h / s);
            calor = new Float32Array(cols * rows);
            g.imageSmoothingQuality = "high";
            g.drawImage(img, 0, 0, w, h);
            const d = g.getImageData(0, 0, w, h).data;
            niveis = Array.from({ length: NIVEIS }, (_, n) => {
                const t = s >> n, nc = Math.ceil(w / t), nr = Math.ceil(h / t);
                const soma = new Float64Array(nc * nr * 5);
                for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                    const o = (y * w + x) * 4, k = (Math.floor(y / t) * nc + Math.floor(x / t)) * 5, a = d[o + 3];
                    soma[k] += d[o] * a; soma[k + 1] += d[o + 1] * a; soma[k + 2] += d[o + 2] * a; soma[k + 3] += a; soma[k + 4]++;
                }
                const cor = Array.from({ length: nc * nr }, (_, i) => {
                    const k = i * 5, a = soma[k + 3];
                    return a / (soma[k + 4] || 1) < 110 ? null : `rgb(${Math.round(soma[k] / a)},${Math.round(soma[k + 1] / a)},${Math.round(soma[k + 2] / a)})`;
                });
                return { cols: nc, cor };
            });
        };

        const pinta = (agora: number) => {
            raf = 0;
            if (!visivel || !niveis.length) return;
            if (inicio < 0) inicio = agora;
            const p = calmo ? 99 : (agora - inicio) / 1000;
            const dt = Math.min((agora - (antes || agora)) / 1000, 0.05);
            antes = agora;
            let mexendo = false;
            g.clearRect(0, 0, w, h);
            g.drawImage(img, 0, 0, w, h);
            for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
                const n = j * cols + i, sorte = ((i * 73 + j * 151) % 97) / 97;
                const dist = Math.hypot((i + 0.5) * s - mx, (j + 0.5) * s - my) / dpr;
                calor[n] = calmo ? 0 : Math.max(calor[n] - dt * 1.3, dist < RAIO ? 1 - dist / (RAIO * 1.35) : 0);
                // sobe dos braços para o cabelo, com um pouco de acaso em cada bloco
                const eta = p * 1.55 - sorte * 1.2 - (rows - j) * 0.05;
                let nivel = eta < 0 ? -1 : Math.min(Math.floor(eta / 0.5), NIVEIS);
                if (nivel < NIVEIS || calor[n] > 0) mexendo = true;
                if (nivel === NIVEIS && calor[n] > 0.08) nivel = calor[n] > 0.62 ? 1 : calor[n] > 0.32 ? 2 : 3;
                if (nivel === NIVEIS) continue;
                g.clearRect(i * s, j * s, s, s);
                if (nivel < 0) continue;
                const q = 1 << nivel, t = s >> nivel, nv = niveis[nivel];
                for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) {
                    const X = i * q + x;
                    if (X >= nv.cols) continue;
                    const cor = nv.cor[(j * q + y) * nv.cols + X];
                    if (cor) { g.fillStyle = cor; g.fillRect(X * t, (j * q + y) * t, t, t); }
                }
            }
            if (mexendo) acorda();
            else antes = 0;
        };
        const acorda = () => { if (!raf && visivel) raf = requestAnimationFrame(pinta); };

        const move = (e: PointerEvent) => {
            const r = c.getBoundingClientRect();
            mx = (e.clientX - r.left) * dpr;
            my = (e.clientY - r.top) * dpr;
            acorda();
        };
        const sai = () => { mx = my = -1e4; acorda(); };
        c.addEventListener("pointermove", move);
        c.addEventListener("pointerdown", move);
        c.addEventListener("pointerleave", sai);
        c.addEventListener("pointercancel", sai);

        const io = new IntersectionObserver(([e]) => {
            const era = visivel;
            visivel = e.isIntersecting;
            if (visivel && !era) { inicio = -1; antes = 0; acorda(); }
        }, { threshold: 0.25 });
        const ro = new ResizeObserver(() => { medir(); acorda(); });
        img.onload = () => { medir(); io.observe(c); ro.observe(c); };
        img.src = src;

        return () => {
            img.onload = null;
            cancelAnimationFrame(raf);
            io.disconnect();
            ro.disconnect();
            c.removeEventListener("pointermove", move);
            c.removeEventListener("pointerdown", move);
            c.removeEventListener("pointerleave", sai);
            c.removeEventListener("pointercancel", sai);
        };
    }, [src]);

    return <canvas ref={ref} className="abt-foto" role="img" aria-label={alt} />;
}
