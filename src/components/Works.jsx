import { useState } from "react";
import { Link } from "react-router";
import { useLanguage } from "../i18n/LanguageProvider";
import { getWorks } from "../i18n/translations";
import { CATEGORIES } from "../data/projects";
import { LtrSpan, MixedText } from "../i18n/bidi";
import { SFX } from "../lib/sfx";
import SectionHeader from "./SectionHeader";
import ProjectCta from "./ProjectCta";
import { ResponsiveImage } from "./Media";
import { Reveal } from "./ui";
import Icon from "./Icons";

export function ProjectCard({ work, muted, index, variant }) {
    const { t, dir } = useLanguage();
    const titleId = `work-${work.slug}`;
    const site = variant === "site";
    return (
        <article className={`card${work.featured ? " card--featured" : ""}${site ? " card--site" : ""}`} aria-labelledby={titleId}>
            {site && (
                <div className="card__chrome" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <LtrSpan className="card__url mono">{work.links.site.replace(/^https:\/\//, "").replace(/\/$/, "")}</LtrSpan>
                </div>
            )}
            <div className="card__media">
                {work.cover ? (
                    <ResponsiveImage
                        item={work.cover}
                        alt=""
                        sizes={work.featured ? "(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 640px" : "(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 420px"}
                    />
                ) : (
                    <div className="card__placeholder mono" aria-hidden="true">
                        NA
                    </div>
                )}
                <span className="card__platform mono">
                    <LtrSpan>{work.platform}</LtrSpan>
                </span>
                {(work.links.play || work.links.demo) && !site && (
                    <span className="card__badge mono">
                        {work.links.play ? t("works.playable") : t("works.liveTag")}
                    </span>
                )}
            </div>
            <div className="card__body">
                <p className="card__index mono" aria-hidden="true">
                    <LtrSpan>{String(index + 1).padStart(2, "0")}</LtrSpan>
                    {work.featured && <span className="card__featured"> · {t("works.featured")}</span>}
                </p>
                <h3 id={titleId} className="card__title">
                    <Link
                        to={`/projects/${work.slug}`}
                        state={{ fromHome: true }}
                        className="card__link"
                        onClick={() => SFX.open(muted)}
                    >
                        <MixedText dir={dir}>{work.title}</MixedText>
                    </Link>
                </h3>
                <p className="card__summary">
                    <MixedText dir={dir}>{work.summary}</MixedText>
                </p>
                <ul className="tags tags--compact" role="list" aria-label={t("works.stack")}>
                    {work.stack.slice(0, 4).map((s) => (
                        <li key={s} className="tag">
                            <LtrSpan>{s}</LtrSpan>
                        </li>
                    ))}
                </ul>
                <div className="card__actions">
                    <ProjectCta links={work.links} muted={muted} compact title={work.title} />
                    <span className="card__open mono" aria-hidden="true">
                        {t("works.open")} <Icon name="arrow" size={14} className="flip-rtl" />
                    </span>
                </div>
            </div>
        </article>
    );
}

export default function Works({ muted }) {
    const { t, lang, dir } = useLanguage();
    const works = getWorks(lang);
    const [filter, setFilter] = useState("all");
    const visible = filter === "all" ? works : works.filter((w) => w.category === filter);

    return (
        <section id="projects" className="section" aria-labelledby="projects-title">
            <SectionHeader id="projects-title" number="03" title={t("works.title")} subtitle={t("works.subtitle")} />
            <p className="section__lede">
                <MixedText dir={dir}>{t("works.lede")}</MixedText>
            </p>
            <div className="filters" role="group" aria-label={t("works.filterLabel")}>
                {CATEGORIES.map((c) => (
                    <button
                        key={c}
                        type="button"
                        className="filter"
                        aria-pressed={filter === c}
                        onClick={() => {
                            SFX.click(muted);
                            setFilter(c);
                        }}
                    >
                        {t(`works.filters.${c}`)}
                        <span className="filter__count mono">
                            {c === "all" ? works.length : works.filter((w) => w.category === c).length}
                        </span>
                    </button>
                ))}
            </div>
            <p className="sr-only" aria-live="polite">
                {visible.length} / {works.length}
            </p>
            {visible.length === 0 ? (
                <p className="section__lede">{t("works.empty")}</p>
            ) : (
                <ul className="cards" role="list">
                    {visible.map((work) => (
                        <Reveal as="li" key={work.slug}>
                            <ProjectCard work={work} muted={muted} index={works.indexOf(work)} />
                        </Reveal>
                    ))}
                </ul>
            )}
        </section>
    );
}
