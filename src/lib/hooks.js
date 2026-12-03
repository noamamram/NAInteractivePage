import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const subscribers = new Map();
function subscribeMedia(query) {
    if (!subscribers.has(query)) {
        subscribers.set(query, (cb) => {
            const mql = window.matchMedia(query);
            mql.addEventListener("change", cb);
            return () => mql.removeEventListener("change", cb);
        });
    }
    return subscribers.get(query);
}

export function useMediaQuery(query) {
    return useSyncExternalStore(
        subscribeMedia(query),
        () => window.matchMedia(query).matches,
        () => false
    );
}

export const MOBILE_QUERY = "(max-width: 767px)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export const useIsMobile = () => useMediaQuery(MOBILE_QUERY);
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY);
export const prefersReducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;

/** True once (or while, if `once` is false) the element is within `rootMargin` of the viewport. */
export function useInView(ref, { rootMargin = "0px", threshold = 0, once = true } = {}) {
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === "undefined") {
            setInView(true);
            return undefined;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    if (once) io.disconnect();
                } else if (!once) {
                    setInView(false);
                }
            },
            { rootMargin, threshold }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [ref, rootMargin, threshold, once]);
    return inView;
}

/** Pointer position shared by decorative 3D scenes (no re-renders). */
export function useMouse() {
    const mouse = useRef({ x: 0, y: 0, nx: 0, ny: 0, lastMove: 0 });
    useEffect(() => {
        mouse.current.lastMove = performance.now();
        const onMove = (e) => {
            mouse.current.x = e.clientX;
            mouse.current.y = e.clientY;
            mouse.current.nx = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.current.ny = -(e.clientY / window.innerHeight) * 2 + 1;
            mouse.current.lastMove = performance.now();
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
    }, []);
    return mouse;
}

/** Cheap heuristic for low-power devices: cap device-pixel-ratio harder there. */
export function maxPixelRatio(isMobile) {
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const weak = cores <= 4 || mem <= 4;
    const cap = isMobile ? (weak ? 1.25 : 1.5) : weak ? 1.5 : 2;
    return Math.min(window.devicePixelRatio || 1, cap);
}

/**
 * Runs `frame(dt, elapsed)` on requestAnimationFrame only while `el` is near the
 * viewport AND the tab is visible. Returns a disposer.
 */
export function runWhileVisible(el, frame, { rootMargin = "120px", ignoreOverlay = false } = {}) {
    let raf = 0;
    let inView = false;
    let pageVisible = !document.hidden;
    let last = 0;
    let elapsed = 0;

    const tick = (now) => {
        // A full-screen overlay (the arcade) covers the page: skip decorative renders.
        if (!ignoreOverlay && document.documentElement.dataset.overlay) {
            last = now;
            raf = requestAnimationFrame(tick);
            return;
        }
        const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
        last = now;
        elapsed += dt;
        frame(dt, elapsed);
        raf = requestAnimationFrame(tick);
    };
    const update = () => {
        const shouldRun = inView && pageVisible;
        if (shouldRun && !raf) {
            last = 0;
            raf = requestAnimationFrame(tick);
        } else if (!shouldRun && raf) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
    };

    const io = new IntersectionObserver(
        ([entry]) => {
            inView = entry.isIntersecting;
            update();
        },
        { rootMargin }
    );
    io.observe(el);
    const onVis = () => {
        pageVisible = !document.hidden;
        update();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
        io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    };
}

export function hasWebGL() {
    try {
        const canvas = document.createElement("canvas");
        return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
        return false;
    }
}

export function scrollToId(id, { smooth = true } = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto", block: "start" });
}
