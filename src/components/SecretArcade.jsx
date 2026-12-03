import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { SFX } from "../lib/sfx";
import { prefersReducedMotion } from "../lib/hooks";

const Arcade = lazy(() => import("./Arcade"));

// Rubber-band tuning: visible stretch = MAX · (1 − e^(−pull / RESIST)); the blast needs TRIGGER px of pull.
const MAX = 180;
const RESIST = 240;
const TRIGGER = 900;
const RELEASE_MS = 140; // no input for this long → the spring snaps back

/**
 * Hidden arcade trigger. Nothing below the footer hints at more content. Only
 * when a visitor keeps scrolling at the very bottom (wheel, touch drag or
 * ↓ / PageDown / Space / End) does the page stretch upward like a pulled
 * spring, with growing resistance. Let go and it snaps back; keep pulling and
 * it detonates and the game opens full screen.
 */
export default function SecretArcade({ shellRef, muted, isMobile }) {
    const { t } = useLanguage();
    const [phase, setPhase] = useState("hidden"); // hidden | boom | open
    const springRef = useRef(null);
    const labelRef = useRef(null);
    const mutedRef = useRef(muted);

    useEffect(() => {
        mutedRef.current = muted;
    }, [muted]);

    useEffect(() => {
        if (phase !== "hidden") return undefined;
        const shell = shellRef.current;
        const spring = springRef.current;
        if (!shell || !spring) return undefined;
        const reduced = prefersReducedMotion();
        const armedAt = performance.now() + 700; // no instant re-trigger right after closing the game
        let pull = 0;
        let lastInput = 0;
        let raf = 0;
        let touchY = null;
        let prefetched = false;

        const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        const blocked = () => performance.now() < armedAt || document.querySelector("dialog[open]");

        const render = () => {
            const offset = MAX * (1 - Math.exp(-pull / RESIST));
            const p = Math.min(1, pull / TRIGGER);
            shell.style.transform = offset > 0.5 && !reduced ? `translate3d(0, ${-offset.toFixed(1)}px, 0)` : "";
            spring.style.setProperty("--pull", `${offset.toFixed(1)}px`);
            spring.style.setProperty("--p", p.toFixed(3));
            spring.classList.toggle("is-on", offset > 0.5);
            spring.classList.toggle("is-critical", p > 0.78);
            if (labelRef.current) labelRef.current.textContent = `${Math.round(p * 100)}%`;
        };
        const tick = (now) => {
            if (now - lastInput > RELEASE_MS) pull *= 0.84; // snap back
            if (pull < 0.5) pull = 0;
            render();
            raf = pull > 0 ? requestAnimationFrame(tick) : 0;
        };
        const add = (amount) => {
            if (amount <= 0 || blocked() || !atBottom()) return false;
            pull += amount;
            lastInput = performance.now();
            if (!prefetched) {
                prefetched = true;
                import("./Arcade"); // warm the chunk while the spring is being pulled
            }
            if (pull >= TRIGGER) {
                cancelAnimationFrame(raf);
                raf = 0;
                pull = 0;
                shell.style.transform = "";
                setPhase("boom");
                return true;
            }
            if (!raf) raf = requestAnimationFrame(tick);
            return true;
        };

        const onWheel = (e) => {
            const px = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
            add(Math.min(px, 120) * 0.85);
        };
        const onTouchStart = (e) => {
            touchY = e.touches[0]?.clientY ?? null;
        };
        const onTouchMove = (e) => {
            const y = e.touches[0]?.clientY;
            if (touchY == null || y == null) return;
            add((touchY - y) * 1.7); // finger moving up = pulling further down the page
            touchY = y;
        };
        const onTouchEnd = () => {
            touchY = null;
        };
        const onKey = (e) => {
            if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.target.closest?.("input, textarea, select, [contenteditable], button, a")) {
                if (e.key === " ") return;
            }
            if (["ArrowDown", "PageDown", "End", " "].includes(e.key) && atBottom()) {
                if (add(e.key === "ArrowDown" ? 130 : 180)) e.preventDefault();
            }
        };

        window.addEventListener("wheel", onWheel, { passive: true });
        window.addEventListener("touchstart", onTouchStart, { passive: true });
        window.addEventListener("touchmove", onTouchMove, { passive: true });
        window.addEventListener("touchend", onTouchEnd, { passive: true });
        window.addEventListener("keydown", onKey);
        return () => {
            cancelAnimationFrame(raf);
            shell.style.transform = "";
            spring.classList.remove("is-on", "is-critical");
            window.removeEventListener("wheel", onWheel);
            window.removeEventListener("touchstart", onTouchStart);
            window.removeEventListener("touchmove", onTouchMove);
            window.removeEventListener("touchend", onTouchEnd);
            window.removeEventListener("keydown", onKey);
        };
    }, [phase, shellRef]);

    // Detonation: flash + shockwave + page shake, then the game pops in big.
    useEffect(() => {
        if (phase !== "boom") return undefined;
        const reduced = prefersReducedMotion();
        SFX.detonate(mutedRef.current);
        if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(80);
        const shell = shellRef.current;
        if (!reduced) shell?.classList.add("is-shaking");
        const id = window.setTimeout(() => setPhase("open"), reduced ? 0 : 320);
        const id2 = window.setTimeout(() => shell?.classList.remove("is-shaking"), 650);
        return () => {
            window.clearTimeout(id);
            window.clearTimeout(id2);
            shell?.classList.remove("is-shaking");
        };
    }, [phase, shellRef]);

    const close = useCallback(() => setPhase("hidden"), []);

    return (
        <>
            <div ref={springRef} className="spring" aria-hidden="true">
                <svg className="spring__coil" viewBox="0 0 40 100" preserveAspectRatio="none">
                    <polyline points="20,0 20,6 4,12 36,20 4,28 36,36 4,44 36,52 4,60 36,68 4,76 36,84 20,90 20,100" />
                </svg>
                <span className="spring__core" />
                <span ref={labelRef} className="spring__label mono">
                    0%
                </span>
            </div>
            {phase !== "hidden" && (
                <div className={`secret-boom${phase === "open" ? " is-done" : ""}`} aria-hidden="true">
                    <span className="secret-boom__flash" />
                    <span className="secret-boom__ring" />
                    <span className="secret-boom__ring secret-boom__ring--2" />
                </div>
            )}
            {phase === "open" && (
                <Suspense fallback={null}>
                    <Arcade muted={muted} isMobile={isMobile} onClose={close} />
                </Suspense>
            )}
            <span className="sr-only" aria-live="polite">
                {phase === "open" ? t("arcade.opened") : ""}
            </span>
        </>
    );
}
