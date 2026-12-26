import { useLang } from "../i18n/context";
import ExperienceAclf from "./ExperienceAclf";

/* Cada empresa é uma cena própria, na identidade dela, da mais recente para a mais antiga.
   Para somar outra: criar a cena (como ExperienceAclf) e pôr no começo da lista. */
const EMPRESAS = [ExperienceAclf];

export default function Experience() {
    const { t } = useLang();
    return (
        <section id="experience" className="relative pt-28">
            <div className="px-4 text-center">
                <h2 className="sec-title text-4xl md:text-5xl bg-gradient-to-r from-emerald-400 via-green-400 to-cyan-400 bg-clip-text text-transparent">
                    <span className="text-emerald-400/40 font-light">&lt;</span>
                    {" "}{t("Experiência", "Experience")}{" "}
                    <span className="text-emerald-400/40 font-light">/&gt;</span>
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400">
                    {t("Da teoria à rotina de trabalho.", "From theory to everyday work.")}
                </p>
            </div>
            {EMPRESAS.map((Cena, i) => <Cena key={i} />)}
        </section>
    );
}
