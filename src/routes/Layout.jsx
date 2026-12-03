import { useRef, useState } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { useLanguage } from "../i18n/LanguageProvider";
import { useIsMobile, useMouse } from "../lib/hooks";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import SecretArcade from "../components/SecretArcade";

// First page loads all share the key "default"; key them by path so a deep link
// never inherits another page's scroll position (a refresh still restores its own).
const scrollKey = (location) => (location.key === "default" ? `entry:${location.pathname}` : location.key);

export default function Layout() {
    const { t } = useLanguage();
    const [muted, setMuted] = useState(true);
    const mouseRef = useMouse();
    const isMobile = useIsMobile();
    const isHome = useLocation().pathname === "/";
    const shellRef = useRef(null);

    return (
        <>
            <a href="#main" className="skip-link">
                {t("a11y.skip")}
            </a>
            <NavBar muted={muted} setMuted={setMuted} />
            {/* Page content; the hidden arcade "pulls" this shell upward like a spring. */}
            <div className="page-shell" ref={shellRef}>
                <main id="main" tabIndex={-1}>
                    <Outlet context={{ muted, mouseRef }} />
                </main>
                <Footer />
            </div>
            {isHome && <SecretArcade shellRef={shellRef} muted={muted} isMobile={isMobile} />}
            {/* Restores scroll on Back/Forward; new navigations start at the top. */}
            <ScrollRestoration getKey={scrollKey} />
        </>
    );
}
