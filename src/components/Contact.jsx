import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { getContactLinks } from "../i18n/translations";
import { LtrSpan, MixedText } from "../i18n/bidi";
import { SFX } from "../lib/sfx";
import { hasWebGL, useInView, useMediaQuery, useReducedMotion, useScrollFocus } from "../lib/hooks";
import SectionHeader from "./SectionHeader";
import Icon from "./Icons";
import { Loader3D } from "./ui";

const ContactOperator = lazy(() => import("./ContactOperator"));
const LEAVE_DEBOUNCE_MS = 200;

function ChannelLink({ c, active, primary, onActivate, onDeactivate, onConfirm, setRef }) {
    const { t } = useLanguage();
    return (
        <a
            ref={setRef}
            href={c.href}
            {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`channel${primary ? " channel--primary" : ""}${active ? " is-active" : ""}`}
            style={{ "--ch": c.color }}
            onPointerEnter={(e) => e.pointerType === "mouse" && onActivate(c.id)}
            onPointerDown={(e) => e.pointerType !== "mouse" && onActivate(c.id)}
            onPointerLeave={(e) => e.pointerType === "mouse" && onDeactivate()}
            onFocus={() => onActivate(c.id)}
            onBlur={onDeactivate}
            onClick={() => onConfirm(c.id)}
        >
            <span className="channel__icon">
                <Icon name={c.icon} size={primary ? 24 : 20} />
            </span>
            <span className="channel__text">
                <span className="channel__label">
                    {c.label}
                    {primary && <span className="channel__badge">{t("contact.primary")}</span>}
                </span>
                <LtrSpan className="channel__handle">{c.handle}</LtrSpan>
                <span className="sr-only">
                    {" "}
                    — {c.action}
                    {c.external ? ` ${t("a11y.newTab")}` : ""}
                </span>
            </span>
            <Icon name={c.external ? "external" : "arrow"} size={18} className="channel__arrow flip-rtl" />
        </a>
    );
}

/** HUD beam from the operator's chest emitter to the active channel card (real DOM geometry). */
function HudBeam({ layoutRef, stageRef, anchorRef, cardRefs, activeId, color, reducedMotion }) {
    const pathRef = useRef(null);
    const reticleRef = useRef(null);
    const dotRef = useRef(null);

    useEffect(() => {
        const cardEl = activeId ? cardRefs.current[activeId] : null;
        if (!cardEl) return undefined;
        let raf = 0;
        const update = () => {
            const layout = layoutRef.current?.getBoundingClientRect();
            const stage = stageRef.current?.getBoundingClientRect();
            if (!layout || !stage) return;
            const card = cardEl.getBoundingClientRect();
            const a = anchorRef.current || { x: stage.left + stage.width / 2, y: stage.top + stage.height * 0.4 };
            const ax = a.x - layout.left;
            const ay = a.y - layout.top;
            const cardCenterX = card.left + card.width / 2;
            // Attach to the card edge that faces the operator — works in LTR, RTL and any width.
            const edgeX = (cardCenterX < a.x ? card.right : card.left) - layout.left;
            const cy = card.top + card.height / 2 - layout.top;
            // Straight line: it continues the operator's pointing finger to the card.
            pathRef.current?.setAttribute("d", `M${ax},${ay} L${edgeX},${cy}`);
            reticleRef.current?.setAttribute("transform", `translate(${edgeX},${cy})`);
            dotRef.current?.setAttribute("transform", `translate(${ax},${ay})`);
        };
        const loop = () => {
            update();
            raf = requestAnimationFrame(loop);
        };
        if (reducedMotion) {
            update();
            window.addEventListener("scroll", update, { passive: true });
            window.addEventListener("resize", update);
        } else {
            loop();
        }
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [activeId, cardRefs, layoutRef, stageRef, anchorRef, reducedMotion]);

    return (
        <svg className={`hud-beam${activeId ? " is-on" : ""}`} aria-hidden="true" style={{ "--ch": color }}>
            <path ref={pathRef} className="hud-beam__path" />
            <g ref={dotRef}>
                <circle r="4" className="hud-beam__dot" />
            </g>
            <g ref={reticleRef}>
                <circle r="9" className="hud-beam__reticle" />
                <path d="M-14,0 L-6,0 M6,0 L14,0 M0,-14 L0,-6 M0,6 L0,14" className="hud-beam__cross" />
            </g>
        </svg>
    );
}

function OperatorPoster({ text }) {
    return (
        <div className="operator__poster">
            <img src="/logo.png" alt="" width="96" height="96" />
            {text && <p>{text}</p>}
        </div>
    );
}

export default function Contact({ mouseRef, muted, isMobile }) {
    const { t, lang, dir } = useLanguage();
    const reducedMotion = useReducedMotion();
    const links = getContactLinks(lang);
    const primary = links.filter((l) => l.primary);
    const secondary = links.filter((l) => !l.primary);

    const [activeId, setActiveIdState] = useState(null);
    const activeRef = useRef(null); // latest active id, readable from scroll handlers without stale closures
    const setActiveId = useCallback((next) => {
        const v = typeof next === "function" ? next(activeRef.current) : next;
        activeRef.current = v; // synchronous: scroll handlers in the same frame see it
        setActiveIdState(v);
    }, []);
    const [failed, setFailed] = useState(() => !hasWebGL());
    const [ready, setReady] = useState(false);
    const sectionRef = useRef(null);
    const layoutRef = useRef(null);
    const stageRef = useRef(null);
    const cardRefs = useRef({});
    const leaveTimer = useRef(0);
    const targetRef = useRef(null);
    const pulseRef = useRef(0);
    const anchorRef = useRef(null);
    // Start downloading the scan well before the section arrives (≈1 MB) so it is ready on arrival.
    const near = useInView(sectionRef, { rootMargin: "1200px 0px" });
    const [progress, setProgress] = useState(0);
    const stacked = useMediaQuery("(max-width: 1023px)");

    // Keep the operator's target in sync with the active card (stage-relative, −1…1).
    const updateTarget = useCallback((id) => {
        const el = id && cardRefs.current[id];
        const stage = stageRef.current?.getBoundingClientRect();
        if (!el || !stage) {
            targetRef.current = null;
            return;
        }
        const r = el.getBoundingClientRect();
        const stageCx = stage.left + stage.width / 2;
        const cardCx = r.left + r.width / 2;
        // Aim at the card edge that faces the operator (same point the HUD beam's reticle locks on).
        // On phones (cards stacked above/below the stage) aim at the card's icon, which sits to
        // one side, so the pointing arm stays visible instead of hiding behind the body.
        const sideBySide = r.right < stage.left || r.left > stage.right;
        const icon = el.querySelector(".channel__icon")?.getBoundingClientRect();
        const x = sideBySide ? (cardCx < stageCx ? r.right : r.left) : icon ? icon.left + icon.width / 2 : cardCx;
        targetRef.current = { x: x + window.scrollX, y: r.top + r.height / 2 + window.scrollY };
    }, []);

    const activate = useCallback(
        (id) => {
            window.clearTimeout(leaveTimer.current);
            setActiveId((prev) => {
                if (prev !== id) SFX.hover(muted);
                return id;
            });
            updateTarget(id);
        },
        [muted, updateTarget, setActiveId]
    );

    const deactivate = useCallback(() => {
        window.clearTimeout(leaveTimer.current);
        // Short debounce: moving straight to another card retargets without returning to idle.
        leaveTimer.current = window.setTimeout(() => {
            setActiveId(null);
            targetRef.current = null;
        }, LEAVE_DEBOUNCE_MS);
    }, [setActiveId]);

    const confirm = useCallback(
        (id) => {
            SFX.send(muted);
            pulseRef.current += 1;
            updateTarget(id);
        },
        [muted, updateTarget]
    );

    useEffect(() => () => window.clearTimeout(leaveTimer.current), []);
    useEffect(() => {
        const onResize = () => updateTarget(activeId);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, [activeId, updateTarget]);

    const active = links.find((l) => l.id === activeId);
    const onError = useCallback(() => setFailed(true), []);
    const onReady = useCallback(() => setReady(true), []);
    const onProgress = useCallback((p) => setProgress((prev) => (p - prev >= 0.05 || p >= 1 ? p : prev)), []);

    // Single-column layouts: the operator stage sticks while scrolling, and the channel scrolled
    // to the middle of the free area is "hovered" — the operator points at it.
    const onScrollFocus = useCallback(
        (id) => {
            if (id) {
                window.clearTimeout(leaveTimer.current);
                setActiveId(id);
                updateTarget(id);
            } else {
                setActiveId(null);
                targetRef.current = null;
            }
        },
        [updateTarget, setActiveId]
    );
    useScrollFocus({ enabled: stacked, itemsRef: cardRefs, obstacleRef: stageRef, onFocus: onScrollFocus });
    // While the page scrolls, the active card moves on screen: keep the aim point on it.
    useEffect(() => {
        if (!stacked) return undefined;
        let raf = 0;
        const onScroll = () => {
            if (!raf)
                raf = requestAnimationFrame(() => {
                    raf = 0;
                    if (activeRef.current) updateTarget(activeRef.current);
                });
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("scroll", onScroll);
        };
    }, [stacked, updateTarget]);

    const renderList = (list, isPrimary) =>
        list.map((c) => (
            <li key={c.id}>
                <ChannelLink
                    c={c}
                    primary={isPrimary}
                    active={activeId === c.id}
                    onActivate={activate}
                    onDeactivate={deactivate}
                    onConfirm={confirm}
                    setRef={(el) => (cardRefs.current[c.id] = el)}
                />
            </li>
        ));

    return (
        <section id="contact" ref={sectionRef} className="section contact" aria-labelledby="contact-title">
            <SectionHeader id="contact-title" number="05" title={t("contact.title")} subtitle={t("contact.subtitle")} />
            <div className="contact__layout" ref={layoutRef}>
                <div className="contact__intro">
                    <p className="contact__heading">
                        <MixedText dir={dir}>{t("contact.heading")}</MixedText>
                    </p>
                    <p className="contact__desc">
                        <MixedText dir={dir}>{t("contact.desc")}</MixedText>
                    </p>
                    <ul className="channels channels--primary" role="list" aria-label={t("contact.channels")}>
                        {renderList(primary, true)}
                    </ul>
                </div>

                <div className="contact__stage" ref={stageRef} aria-hidden="true">
                    <div className="operator scanline">
                        <span className="holo__corner holo__corner--tl" />
                        <span className="holo__corner holo__corner--tr" />
                        <span className="holo__corner holo__corner--bl" />
                        <span className="holo__corner holo__corner--br" />
                        <div className="operator__hud mono">
                            <span>◉ {t("contact.operatorLabel")}</span>
                            <span className={`operator__target${active ? " is-on" : ""}`} style={{ "--ch": active?.color }}>
                                {active ? `${t("contact.targetLock")}: ${active.label}` : t("contact.standby")}
                            </span>
                        </div>
                        {failed ? (
                            <OperatorPoster text={t("contact.avatarFallback")} />
                        ) : (
                            <>
                                <Loader3D active={!ready} progress={progress} />
                                {near && (
                                    <Suspense fallback={null}>
                                        <ContactOperator
                                            mouseRef={mouseRef}
                                            targetRef={targetRef}
                                            pulseRef={pulseRef}
                                            anchorRef={anchorRef}
                                            reducedMotion={reducedMotion}
                                            isMobile={isMobile}
                                            onError={onError}
                                            onReady={onReady}
                                            onProgress={onProgress}
                                        />
                                    </Suspense>
                                )}
                            </>
                        )}
                        <div className={`operator__chip${active ? " is-on" : ""}`} style={{ "--ch": active?.color }}>
                            {active && (
                                <>
                                    <Icon name={active.icon} size={16} />
                                    {active.label}
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="contact__more">
                    <ul className="channels" role="list" aria-label={t("contact.channels")}>
                        {renderList(secondary, false)}
                    </ul>
                    <p className="contact__info">
                        <MixedText dir={dir}>{t("contact.responseInfo")}</MixedText>
                    </p>
                </div>

                {!isMobile && (
                    <HudBeam
                        layoutRef={layoutRef}
                        stageRef={stageRef}
                        anchorRef={anchorRef}
                        cardRefs={cardRefs}
                        activeId={activeId}
                        color={active?.color}
                        reducedMotion={reducedMotion}
                    />
                )}
            </div>
        </section>
    );
}
