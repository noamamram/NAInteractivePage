import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { getExperience } from "../i18n/translations";
import { LtrSpan, MixedText } from "../i18n/bidi";
import { SFX } from "../lib/sfx";
import { hasWebGL, useInView, useMediaQuery, useScrollFocus } from "../lib/hooks";
import SectionHeader from "./SectionHeader";
import { Dialog, Loader3D, Reveal } from "./ui";
import Icon from "./Icons";

const ProjectHologram = lazy(() => import("./ProjectHologram"));

function HoloChamber({ kind, live, isMobile }) {
    const { t } = useLanguage();
    const ref = useRef(null);
    // Start fetching well before the chamber scrolls in, so the model is usually ready on arrival.
    const near = useInView(ref, { rootMargin: "900px 0px" });
    const [webgl] = useState(hasWebGL);
    return (
        <div ref={ref} className="holo scanline" aria-hidden="true">
            <span className="holo__corner holo__corner--tl" />
            <span className="holo__corner holo__corner--tr" />
            <span className="holo__corner holo__corner--bl" />
            <span className="holo__corner holo__corner--br" />
            <div className="holo__bar mono">
                <span>{t("experience.holoProjector")}</span>
                <span className={live ? "is-live" : ""}>{live ? t("experience.live") : t("experience.standby")}</span>
            </div>
            <div className="holo__stage">
                {near && webgl ? (
                    <Suspense fallback={<Loader3D active />}>
                        <ProjectHologram kind={kind} isMobile={isMobile} />
                    </Suspense>
                ) : (
                    webgl && <Loader3D active />
                )}
            </div>
        </div>
    );
}

export default function Experience({ muted, isMobile }) {
    const { t, lang, dir } = useLanguage();
    const items = getExperience(lang);
    const [activeId, setActiveId] = useState(items[0].id);
    const [touched, setTouched] = useState(false);
    const [openId, setOpenId] = useState(null);
    const active = items.find((i) => i.id === activeId) || items[0];
    // Single-column layouts (phones / tablets): the chamber sticks above the list and the card
    // scrolled to the middle of the free area becomes active, like hovering on desktop.
    const stacked = useMediaQuery("(max-width: 1023px)");
    const chamberRef = useRef(null);
    const cardRefs = useRef({});
    const onScrollFocus = useCallback((id) => {
        if (!id) return;
        setActiveId(id);
        setTouched(true);
    }, []);
    useScrollFocus({ enabled: stacked, itemsRef: cardRefs, obstacleRef: chamberRef, onFocus: onScrollFocus });
    const opened = items.find((i) => i.id === openId);

    const activate = (id) => {
        if (id !== activeId) SFX.glitch(muted);
        setActiveId(id);
        setTouched(true);
    };

    return (
        <section id="experience" className="section" aria-labelledby="experience-title">
            <SectionHeader id="experience-title" number="02" title={t("experience.title")} subtitle={t("experience.subtitle")} />
            <div className="xp">
                <ol className="xp__list">
                    {items.map((p, i) => (
                        <Reveal as="li" key={p.id} delay={i * 60}>
                            <article
                                ref={(el) => (cardRefs.current[p.id] = el)}
                                className={`xp-card${p.id === activeId && touched ? " is-active" : ""}`}
                                onPointerEnter={() => activate(p.id)}
                                onFocus={() => activate(p.id)}
                            >
                                <p className="xp-card__meta mono">
                                    <LtrSpan block>{String(i + 1).padStart(2, "0")}</LtrSpan>
                                    <span aria-hidden="true"> / </span>
                                    <MixedText dir={dir}>{p.year}</MixedText>
                                </p>
                                <h3 className="xp-card__org">
                                    <MixedText dir={dir}>{p.org}</MixedText>
                                </h3>
                                <p className="xp-card__role">
                                    <MixedText dir={dir}>{p.role}</MixedText>
                                </p>
                                <p className="xp-card__summary">
                                    <MixedText dir={dir}>{p.summary}</MixedText>
                                </p>
                                <button
                                    type="button"
                                    className="btn btn--small btn--ghost xp-card__more"
                                    onClick={() => {
                                        SFX.open(muted);
                                        activate(p.id);
                                        setOpenId(p.id);
                                    }}
                                >
                                    {t("experience.details")}
                                    <span className="sr-only">: {p.org}</span>
                                </button>
                            </article>
                        </Reveal>
                    ))}
                </ol>
                <div className="xp__chamber" ref={chamberRef}>
                    <HoloChamber kind={active.kind} live={touched} isMobile={isMobile} />
                    <p className="xp__hint">
                        <MixedText dir={dir}>{touched ? `${active.org} — ${active.role}` : t(stacked ? "experience.scrollHint" : "experience.hoverHint")}</MixedText>
                    </p>
                </div>
            </div>

            <Dialog open={!!opened} onClose={() => setOpenId(null)} labelledBy="xp-dialog-title" className="xp-dialog">
                {opened && (
                    <div className="dialog__body" dir={dir}>
                        <form method="dialog" className="dialog__close-form">
                            <button className="icon-btn" aria-label={t("a11y.close")} onClick={() => SFX.close(muted)}>
                                <Icon name="close" />
                            </button>
                        </form>
                        <p className="label">
                            <MixedText dir={dir}>{opened.year}</MixedText>
                        </p>
                        <h2 id="xp-dialog-title" className="dialog__title">
                            <MixedText dir={dir}>{opened.org}</MixedText>
                        </h2>
                        <p className="dialog__subtitle">
                            <MixedText dir={dir}>{opened.role}</MixedText>
                        </p>
                        <p className="prose">
                            <MixedText dir={dir}>{opened.summary}</MixedText>
                        </p>
                        <h3 className="label label--dim">{t("experience.stack")}</h3>
                        <ul className="tags" role="list">
                            {opened.stack.map((s) => (
                                <li key={s} className="tag">
                                    <LtrSpan>{s}</LtrSpan>
                                </li>
                            ))}
                        </ul>
                        <div className="dialog__holo">
                            <HoloChamber kind={opened.kind} live isMobile={isMobile} />
                        </div>
                    </div>
                )}
            </Dialog>
        </section>
    );
}
