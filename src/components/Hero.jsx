import { lazy, Suspense, useEffect, useState, Fragment } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { MixedText } from "../i18n/bidi";
import { SFX } from "../lib/sfx";
import { hasWebGL, prefersReducedMotion, scrollToId } from "../lib/hooks";
import Icon from "./Icons";

const HeroParticles = lazy(() => import("./HeroParticles"));

/**
 * Defer the decorative WebGL field until the browser is idle, so text paints first (LCP).
 * Skipped on phones, reduced-motion and data-saver: the CSS grid backdrop remains.
 */
function useIdleMount(enabled) {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        if (!enabled || !hasWebGL() || prefersReducedMotion() || navigator.connection?.saveData) return undefined;
        const ric = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 600));
        const cic = window.cancelIdleCallback || window.clearTimeout;
        const id = ric(() => setReady(true), { timeout: 2000 });
        return () => cic(id);
    }, [enabled]);
    return ready;
}

export default function Hero({ mouseRef, isMobile, muted }) {
    const { t, dir, lang } = useLanguage();
    const particles = useIdleMount(!isMobile);
    const jump = (id) => (e) => {
        e.preventDefault();
        SFX.click(muted);
        scrollToId(id);
    };

    return (
        <section id="home" className="hero grid-bg" aria-labelledby="hero-title">
            {particles && (
                <Suspense fallback={null}>
                    <HeroParticles mouseRef={mouseRef} isMobile={isMobile} />
                </Suspense>
            )}
            <div className="hero__vignette" aria-hidden="true" />
            <div className="hero__content">
                <h1 id="hero-title" className="hero__name" dir="ltr" lang="en">
                    <span>NOAM</span>
                    <span className="hero__name-accent">
                        AMRAM<span className="hero__cursor" aria-hidden="true">_</span>
                    </span>
                    {lang === "he" && <span className="sr-only" lang="he">נועם עמרם</span>}
                </h1>
                <p className="hero__role">
                    {/* Segments never break internally; two balanced lines on wide screens. */}
                    {t("hero.role")
                        .split(" | ")
                        .map((part, i, all) => (
                            <Fragment key={part}>
                                <span className={`hero__role-seg${i === Math.ceil(all.length / 2) - 1 ? " is-break" : ""}`}>
                                    <MixedText dir={dir}>{part}</MixedText>
                                    {i < all.length - 1 && <span className="hero__role-sep" aria-hidden="true"> | </span>}
                                </span>
                                {i === Math.ceil(all.length / 2) - 1 && <br className="hero__role-br" />}
                            </Fragment>
                        ))}
                </p>
                <p className="hero__pitch">
                    <MixedText dir={dir}>{t("hero.pitch")}</MixedText>
                </p>
                <div className="hero__ctas">
                    <a href="#projects" className="btn btn--primary" onClick={jump("projects")}>
                        {t("hero.viewProjects")}
                        <Icon name="arrow" size={18} className="flip-rtl" />
                    </a>
                    <a href="#contact" className="btn btn--ghost" onClick={jump("contact")}>
                        {t("hero.contact")}
                    </a>
                </div>
            </div>
            <a href="#about" className="hero__scroll mono" onClick={jump("about")}>
                <span>{t("hero.scroll")}</span>
                <span aria-hidden="true">↓</span>
            </a>
        </section>
    );
}
