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

/**
 * Pointer position shared by decorative 3D scenes (no re-renders). On touch devices a finger
 * (tap / drag, even while scrolling) and, where the browser allows it without a prompt, phone
 * tilt drive the same normalised nx / ny, so effects that follow the mouse also work on phones.
 */
export function useMouse() {
    const mouse = useRef({ x: 0, y: 0, nx: 0, ny: 0, lastMove: 0, source: "none" });
    useEffect(() => {
        const m = mouse.current;
        m.lastMove = performance.now();
        const set = (x, y, source) => {
            m.x = x;
            m.y = y;
            m.nx = (x / window.innerWidth) * 2 - 1;
            m.ny = -(y / window.innerHeight) * 2 + 1;
            m.lastMove = performance.now();
            m.source = source;
        };
        const onMove = (e) => set(e.clientX, e.clientY, e.pointerType || "mouse");
        const onTouch = (e) => {
            const t = e.touches[0];
            if (t) set(t.clientX, t.clientY, "touch");
        };
        const onTilt = (e) => {
            if (e.gamma == null || e.beta == null) return;
            if (m.source === "touch" && performance.now() - m.lastMove < 1500) return; // a finger wins
            const nx = Math.max(-1, Math.min(1, e.gamma / 30));
            const ny = Math.max(-1, Math.min(1, -(e.beta - 45) / 30));
            set(((nx + 1) / 2) * window.innerWidth, ((1 - ny) / 2) * window.innerHeight, "tilt");
        };
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("touchstart", onTouch, { passive: true });
        window.addEventListener("touchmove", onTouch, { passive: true });
        if (coarse) window.addEventListener("deviceorientation", onTilt, { passive: true });
        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("touchstart", onTouch);
            window.removeEventListener("touchmove", onTouch);
            window.removeEventListener("deviceorientation", onTilt);
        };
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

/**
 * Scroll-driven "hover" for touch layouts: while `enabled`, picks the item (id → element in
 * `itemsRef.current`) whose centre is closest to the middle of the larger free band of the
 * viewport beside `obstacleRef` (e.g. a sticky 3D stage), and reports it via `onFocus(id | null)`.
 * Only reacts to scrolling / resizing, so taps and keyboard focus still work in between.
 */
export function useScrollFocus({ enabled, itemsRef, obstacleRef, onFocus, topInset = 64 }) {
    const cb = useRef(onFocus);
    useEffect(() => {
        cb.current = onFocus;
    }, [onFocus]);
    useEffect(() => {
        if (!enabled) return undefined;
        let raf = 0;
        let last;
        const measure = () => {
            raf = 0;
            const vh = window.innerHeight;
            const ob = obstacleRef.current?.getBoundingClientRect();
            let lo = topInset;
            let hi = vh;
            let focusY = (lo + hi) / 2;
            if (ob && ob.bottom > topInset && ob.top < vh) {
                const above = ob.top - topInset;
                const below = vh - ob.bottom;
                // Focus the item nearest the obstacle (just under / above it), not the far edge.
                if (above >= below) {
                    hi = ob.top;
                    focusY = hi - (hi - lo) * 0.35;
                } else {
                    lo = ob.bottom;
                    focusY = lo + (hi - lo) * 0.35;
                }
            }
            let best = null;
            let bestD = Infinity;
            Object.entries(itemsRef.current || {}).forEach(([id, el]) => {
                if (!el) return;
                const r = el.getBoundingClientRect();
                const cy = r.top + r.height / 2;
                if (cy < lo || cy > hi) return;
                const d = Math.abs(cy - focusY);
                if (d < bestD) {
                    bestD = d;
                    best = id;
                }
            });
            if (best !== last) {
                last = best;
                cb.current?.(best);
            }
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(measure);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [enabled, itemsRef, obstacleRef, topInset]);
}
