import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useLanguage } from "../i18n/LanguageProvider";
import { getWebSites, getWorks } from "../i18n/translations";
import { LtrSpan, MixedText } from "../i18n/bidi";
import { SFX } from "../lib/sfx";
import { SITE_URL } from "../lib/theme";
import { useDocumentMeta } from "../lib/seo";
import ProjectCta from "../components/ProjectCta";
import { MediaGallery } from "../components/Media";
import Icon from "../components/Icons";

function BackButton({ muted, section = "projects" }) {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();
    const fromHome = location.state?.fromHome;
    return (
        <a
            href={`/#${section}`}
            className="btn btn--ghost btn--small back-btn"
            onClick={(e) => {
                e.preventDefault();
                SFX.close(muted);
                // Came from the grid → real history back (restores scroll). Deep link → go to the grid.
                if (fromHome) navigate(-1);
                else navigate("/", { state: { scrollTo: section } });
            }}
        >
            <Icon name="back" size={16} className="flip-rtl" />
            {t("works.back")}
        </a>
    );
}

export default function ProjectPage({ muted }) {
    const { slug } = useParams();
    const { t, lang, dir } = useLanguage();
    // Projects and websites share this page; "next" stays within the same group.
    const sites = getWebSites(lang);
    const isSite = sites.some((w) => w.slug === slug);
    const works = isSite ? sites : getWorks(lang);
    const section = isSite ? "web" : "projects";
    const idx = works.findIndex((w) => w.slug === slug);
    const work = works[idx];
    const headingRef = useRef(null);

    useDocumentMeta({
        title: work ? `${work.title} — Noam Amram | NA Interactive` : `${t("works.notFoundTitle")} — NA Interactive`,
        description: work ? work.summary : t("meta.description"),
        path: work ? `/projects/${work.slug}` : "/",
        image: work?.cover ? `${SITE_URL}${work.cover.src}` : undefined,
        type: "article",
        lang,
    });

    // Move focus to the page heading on route change (screen readers announce the new page).
    useEffect(() => {
        headingRef.current?.focus({ preventScroll: true });
    }, [slug]);

    if (!work) {
        return (
            <div className="page page--narrow">
                <h1 ref={headingRef} tabIndex={-1} className="page__title">
                    {t("works.notFoundTitle")}
                </h1>
                <p className="prose">{t("works.notFoundBody")}</p>
                <Link to="/" state={{ scrollTo: "projects" }} className="btn btn--primary">
                    {t("works.back")}
                </Link>
            </div>
        );
    }

    const next = works[(idx + 1) % works.length];
    // Cover first, then the remaining images and videos.
    const gallery = work.cover ? [work.cover, ...work.media.filter((m) => m.src !== work.cover.src)] : work.media;

    return (
        <article className="page project" aria-labelledby="project-title">
            <BackButton muted={muted} section={section} />
            <header className="project__head">
                <p className="project__meta mono">
                    <LtrSpan>{work.platform}</LtrSpan>
                    {work.year && (
                        <>
                            <span aria-hidden="true"> · </span>
                            <LtrSpan>{work.year}</LtrSpan>
                        </>
                    )}
                </p>
                <h1 id="project-title" ref={headingRef} tabIndex={-1} className="page__title">
                    <MixedText dir={dir}>{work.title}</MixedText>
                </h1>
                <p className="project__summary">
                    <MixedText dir={dir}>{work.summary}</MixedText>
                </p>
                <ProjectCta links={work.links} muted={muted} size="cta-row--large" />
                {work.demoNote && (work.links.demo || work.links.play || work.links.site) && (
                    <p className="project__note">
                        <MixedText dir={dir}>{work.demoNote}</MixedText>
                    </p>
                )}
            </header>

            {gallery.length > 0 && (
                <section className="project__media" aria-label={t("works.gallery")}>
                    <MediaGallery items={gallery} title={work.title} />
                </section>
            )}

            <div className="project__grid">
                <section className="project__overview" aria-labelledby="overview-title">
                    <h2 id="overview-title" className="label">
                        {t("works.overview")}
                    </h2>
                    {work.body.map((para) => (
                        <p key={para.slice(0, 24)} className="prose">
                            <MixedText dir={dir}>{para}</MixedText>
                        </p>
                    ))}
                </section>
                <aside className="project__aside">
                    {work.highlights?.length > 0 && (
                        <section className="panel" aria-labelledby="highlights-title">
                            <h2 id="highlights-title" className="label">
                                {t("works.highlights")}
                            </h2>
                            <ul className="bullets">
                                {work.highlights.map((h) => (
                                    <li key={h}>
                                        <MixedText dir={dir}>{h}</MixedText>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    <section className="panel" aria-labelledby="stack-title">
                        <h2 id="stack-title" className="label">
                            {t("works.stack")}
                        </h2>
                        <ul className="tags" role="list">
                            {work.stack.map((s) => (
                                <li key={s} className="tag">
                                    <LtrSpan>{s}</LtrSpan>
                                </li>
                            ))}
                        </ul>
                    </section>
                </aside>
            </div>

            <nav className="project__next" aria-label={t("works.next")}>
                <BackButton muted={muted} section={section} />
                <Link to={`/projects/${next.slug}`} state={{ fromHome: false }} className="next-link" onClick={() => SFX.open(muted)}>
                    <span className="label label--dim">{t("works.next")}</span>
                    <span className="next-link__title">
                        <MixedText dir={dir}>{next.title}</MixedText>
                        <Icon name="arrow" size={18} className="flip-rtl" />
                    </span>
                </Link>
            </nav>
        </article>
    );
}
