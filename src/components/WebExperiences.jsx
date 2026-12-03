import { useLanguage } from "../i18n/LanguageProvider";
import { getWebSites } from "../i18n/translations";
import { MixedText } from "../i18n/bidi";
import SectionHeader from "./SectionHeader";
import { ProjectCard } from "./Works";
import { Reveal } from "./ui";

/** Websites — same compact cards and /projects/:slug detail pages as the projects grid. */
export default function WebExperiences({ muted }) {
    const { t, lang, dir } = useLanguage();
    const sites = getWebSites(lang);
    return (
        <section id="web" className="section webx" aria-labelledby="web-title">
            <SectionHeader id="web-title" number="04" title={t("webx.title")} subtitle={t("webx.subtitle")} />
            <p className="section__lede">
                <MixedText dir={dir}>{t("webx.lede")}</MixedText>
            </p>
            <ul className="cards cards--sites" role="list">
                {sites.map((site, i) => (
                    <Reveal as="li" key={site.slug} delay={i * 80}>
                        <ProjectCard work={site} muted={muted} index={i} variant="site" />
                    </Reveal>
                ))}
            </ul>
        </section>
    );
}
