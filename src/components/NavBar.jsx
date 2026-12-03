import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLanguage, LanguageSwitcher } from "../i18n/LanguageProvider";
import { SFX } from "../lib/sfx";
import { scrollToId } from "../lib/hooks";
import Icon from "./Icons";
import BrandMark from "./BrandMark";

const NAV_SECTIONS = ["about", "experience", "projects", "web", "contact"];

function useHideOnScroll(disabled) {
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
        if (disabled) return undefined;
        let lastY = window.scrollY;
        let ticking = false;
        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const y = window.scrollY;
                if (y <= 80) setHidden(false);
                else if (y - lastY > 8) setHidden(true);
                else if (lastY - y > 8) setHidden(false);
                lastY = y;
                ticking = false;
            });
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [disabled]);
    return hidden && !disabled;
}

function useActiveSection(enabled) {
    const [active, setActive] = useState(null);
    useEffect(() => {
        if (!enabled) return undefined;
        let io = null;
        let raf = 0;
        let tries = 0;
        // Sections below the fold arrive in a lazy chunk; wait until they are in the DOM.
        const setup = () => {
            const els = ["home", ...NAV_SECTIONS].map((id) => document.getElementById(id)).filter(Boolean);
            if (els.length < NAV_SECTIONS.length + 1 && tries++ < 300) {
                raf = requestAnimationFrame(setup);
                return;
            }
            io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
            },
                { rootMargin: "-45% 0px -50% 0px" }
            );
            els.forEach((el) => io.observe(el));
        };
        setup();
        return () => {
            cancelAnimationFrame(raf);
            io?.disconnect();
        };
    }, [enabled]);
    return enabled ? active : null;
}

export default function NavBar({ muted, setMuted }) {
    const { t } = useLanguage();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const onHome = pathname === "/";
    const [menuOpen, setMenuOpen] = useState(false);
    const hidden = useHideOnScroll(menuOpen);
    // Sticky panels (3D chamber, contact operator) read this to sit flush under the bar or the top edge.
    useEffect(() => {
        document.documentElement.dataset.nav = hidden ? "hidden" : "shown";
    }, [hidden]);
    const active = useActiveSection(onHome);
    const menuBtnRef = useRef(null);

    useEffect(() => {
        if (!menuOpen) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") {
                setMenuOpen(false);
                menuBtnRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [menuOpen]);

    const go = (e, id) => {
        e.preventDefault();
        SFX.click(muted);
        setMenuOpen(false);
        if (onHome) {
            if (id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
            else scrollToId(id);
        } else {
            navigate("/", { state: { scrollTo: id } });
        }
    };

    const links = NAV_SECTIONS.map((id) => (
        <li key={id}>
            <a href={`/#${id}`} onClick={(e) => go(e, id)} className="nav__link" aria-current={active === id ? "true" : undefined}>
                {t(`nav.${id}`)}
            </a>
        </li>
    ));

    const soundBtn = (
        <button
            type="button"
            className="icon-btn"
            aria-pressed={!muted}
            aria-label={t("nav.audioAria")}
            title={muted ? t("nav.audioOff") : t("nav.audioOn")}
            onClick={() => {
                setMuted(!muted);
                SFX.click(!muted);
            }}
        >
            <Icon name={muted ? "mute" : "sound"} />
        </button>
    );

    return (
        <header className={`nav${hidden ? " is-hidden" : ""}${menuOpen ? " is-open" : ""}`}>
            {/* Fixed LTR layout: switching language never moves the bar's controls. */}
            <div className="nav__inner" dir="ltr">
                <a href="/" className="nav__brand" aria-label={t("nav.homeAria")} onClick={(e) => go(e, "home")}>
                    <BrandMark />
                </a>
                <nav aria-label={t("a11y.mainNav")} className="nav__desktop">
                    <ul className="nav__list">{links}</ul>
                </nav>
                <div className="nav__tools">
                    <LanguageSwitcher onSwitch={() => SFX.click(muted)} />
                    {soundBtn}
                    <button
                        ref={menuBtnRef}
                        type="button"
                        className="icon-btn nav__menu-btn"
                        aria-expanded={menuOpen}
                        aria-controls="mobile-menu"
                        aria-label={menuOpen ? t("a11y.close") : t("a11y.menu")}
                        onClick={() => setMenuOpen((v) => !v)}
                    >
                        <Icon name={menuOpen ? "close" : "menu"} />
                    </button>
                </div>
            </div>
            <nav id="mobile-menu" aria-label={t("a11y.mainNav")} className="nav__mobile" dir="ltr" hidden={!menuOpen}>
                <ul className="nav__mobile-list">{links}</ul>
            </nav>
        </header>
    );
}
