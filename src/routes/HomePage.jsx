import { lazy, Suspense, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLanguage } from "../i18n/LanguageProvider";
import { useDocumentMeta } from "../lib/seo";
import { scrollToId, useIsMobile } from "../lib/hooks";
import Hero from "../components/Hero";
import About from "../components/About";

const HomeBelowFold = lazy(() => import("./HomeBelowFold"));

export default function HomePage({ muted, mouseRef }) {
    const { t, lang } = useLanguage();
    const isMobile = useIsMobile();
    const location = useLocation();
    const navigate = useNavigate();

    useDocumentMeta({ title: t("meta.title"), description: t("meta.description"), path: "/", lang });

    // Section requested by the nav / "back to portfolio" from another route, or a #hash deep link.
    // Below-the-fold sections may still be loading, so wait (briefly) for the target to exist.
    useEffect(() => {
        const target = location.state?.scrollTo || (location.hash ? location.hash.slice(1) : null);
        if (!target) return undefined;
        let raf = 0;
        let tries = 0;
        const attempt = () => {
            if (document.getElementById(target) || tries > 120) {
                scrollToId(target, { smooth: false });
                if (location.state?.scrollTo) navigate("/", { replace: true, state: null, preventScrollReset: true });
                return;
            }
            tries += 1;
            raf = requestAnimationFrame(attempt);
        };
        raf = requestAnimationFrame(attempt);
        return () => cancelAnimationFrame(raf);
    }, [location.state, location.hash, navigate]);

    return (
        <>
            <Hero mouseRef={mouseRef} isMobile={isMobile} muted={muted} />
            <About muted={muted} isMobile={isMobile} />
            <Suspense fallback={<div className="below-fold-placeholder" aria-hidden="true" />}>
                <HomeBelowFold muted={muted} mouseRef={mouseRef} isMobile={isMobile} />
            </Suspense>
        </>
    );
}
