import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { MixedText } from "../i18n/bidi";
import { C } from "../lib/theme";
import { SFX } from "../lib/sfx";
import { prefersReducedMotion, runWhileVisible } from "../lib/hooks";
import { FONT_DISPLAY } from "../siteFonts";
import Icon from "./Icons";


const GAME_SECONDS = 60;
const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", " ", "a", "d", "A", "D"]);

function freshState(state) {
    Object.assign(state, {
        bullets: [],
        enemies: [],
        particles: [],
        rings: [],
        floaters: [],
        keys: {},
        score: 0,
        lastShot: 0,
        shake: 0,
        flash: 0,
        combo: 0,
        comboTimer: 0,
        spawnTimer: 0,
        frame: 0,
    });
    return state;
}


/**
 * Full-screen arcade, opened by the hidden "spring pull" at the bottom of the
 * home page (see SecretArcade). Starts immediately with an opening blast.
 * Esc pauses (Esc again closes); the tab being hidden pauses too.
 */
export default function Arcade({ muted, isMobile, onClose }) {
    const { t, dir } = useLanguage();
    const [status, setStatus] = useState("running"); // running | paused | over
    const [score, setScore] = useState(0);
    const [combo, setCombo] = useState(0);
    const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
    const boomRef = useRef(null);
    const canvasRef = useRef(null);
    const statusRef = useRef(status);
    const mutedRef = useRef(muted);
    const stateRef = useRef(null);
    if (stateRef.current == null) {
        stateRef.current = freshState({ ship: { x: 0, y: 0, vx: 0 }, stars: [] });
    }

    useEffect(() => {
        statusRef.current = status;
    }, [status]);
    useEffect(() => {
        mutedRef.current = muted;
    }, [muted]);

    const start = useCallback(() => {
        const s = stateRef.current;
        freshState(s);
        s.flash = prefersReducedMotion() ? 0 : 0.45;
        s.shake = prefersReducedMotion() ? 0 : 10;
        setScore(0);
        setCombo(0);
        setTimeLeft(GAME_SECONDS);
        setStatus("running");
        statusRef.current = "running";
        SFX.engage(mutedRef.current);
        canvasRef.current?.focus({ preventScroll: true });
    }, []);

    const resume = useCallback(() => {
        setStatus("running");
        SFX.click(mutedRef.current);
        canvasRef.current?.focus({ preventScroll: true });
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        const s = stateRef.current;
        let W = 0;
        let H = 0;

        // The canvas fills the full-screen stage; gameplay runs in virtual units scaled up
        // on large screens so ships and enemies stay big and readable.
        const sizeCanvas = () => {
            const box = canvas.parentElement;
            const cssW = box.clientWidth || 640;
            const cssH = box.clientHeight || 400;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const gs = Math.min(1.8, Math.max(1, Math.min(cssW / 640, cssH / 420)));
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            ctx.setTransform(dpr * gs, 0, 0, dpr * gs, 0, 0);
            W = cssW / gs;
            H = cssH / gs;
            s.ship.y = H - 40;
            s.ship.x = Math.min(Math.max(s.ship.x || W / 2, 20), W - 20);
            if (s.stars.length === 0) {
                for (let i = 0; i < 60; i++) {
                    s.stars.push({ x: Math.random() * W, y: Math.random() * H, vy: 0.5 + Math.random() * 1.5 });
                }
            }
        };
        sizeCanvas();
        const ro = new ResizeObserver(sizeCanvas);
        ro.observe(canvas.parentElement);

        const burst = (x, y, baseColor, n, power) => {
            const palette = [baseColor, C.cyan, C.orange, "#ffffff", "#ffd58a"];
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2;
                const sp = power * (0.3 + Math.random());
                s.particles.push({
                    x,
                    y,
                    vx: Math.cos(a) * sp,
                    vy: Math.sin(a) * sp,
                    life: 1,
                    decay: 0.02 + Math.random() * 0.03,
                    size: 1.5 + Math.random() * 3.5,
                    color: palette[(Math.random() * palette.length) | 0],
                });
            }
            s.rings.push({ x, y, r: 4, max: 30 + power * 4, life: 1 });
        };
        const floater = (x, y, text, color) => s.floaters.push({ x, y, text, color, life: 1, vy: -0.8 });

        // Opening blast: a core detonation plus staggered secondary bursts.
        boomRef.current = () => {
            const cx = W / 2;
            const cy = H / 2;
            burst(cx, cy, C.orange, 180, 20);
            burst(cx, cy, "#ffffff", 60, 12);
            s.rings.push({ x: cx, y: cy, r: 10, max: Math.max(W, H) * 0.75, life: 1.6 });
            s.rings.push({ x: cx, y: cy, r: 4, max: Math.max(W, H) * 0.45, life: 1.3 });
            s.flash = 1;
            s.shake = 26;
            [120, 260, 420].forEach((ms, i) =>
                window.setTimeout(() => {
                    burst(cx + (Math.random() - 0.5) * W * 0.6, cy + (Math.random() - 0.5) * H * 0.5, i % 2 ? C.cyan : C.warm, 50, 11);
                    s.shake = Math.max(s.shake, 12);
                }, ms)
            );
        };

        const frame = () => {
            const running = statusRef.current === "running";
            const shakeX = s.shake ? (Math.random() - 0.5) * s.shake : 0;
            const shakeY = s.shake ? (Math.random() - 0.5) * s.shake : 0;
            s.shake *= 0.86;
            if (s.shake < 0.3) s.shake = 0;

            ctx.save();
            ctx.translate(shakeX, shakeY);
            ctx.fillStyle = "#05050a";
            ctx.fillRect(-20, -20, W + 40, H + 40);

            const streak = 1 + s.shake * 0.4;
            const starSpeed = running || statusRef.current === "idle" || statusRef.current === "armed" ? 1 : 0;
            s.stars.forEach((st) => {
                st.y += st.vy * streak * starSpeed;
                if (st.y > H) {
                    st.y = 0;
                    st.x = Math.random() * W;
                }
                ctx.fillStyle = `rgba(255,255,255,${0.3 + st.vy * 0.2})`;
                ctx.fillRect(st.x, st.y, 1.5, 1.5 * streak);
            });

            if (running) {
                s.frame++;
                if (s.comboTimer > 0) {
                    s.comboTimer--;
                    if (s.comboTimer === 0 && s.combo !== 0) {
                        s.combo = 0;
                        setCombo(0);
                    }
                }
                if (s.keys.ArrowLeft || s.keys.a || s.keys.A) s.ship.vx -= 0.6;
                if (s.keys.ArrowRight || s.keys.d || s.keys.D) s.ship.vx += 0.6;
                s.ship.vx *= 0.85;
                s.ship.x = Math.max(20, Math.min(W - 20, s.ship.x + s.ship.vx));

                const now = performance.now();
                const fireGap = s.combo >= 12 ? 110 : s.combo >= 6 ? 140 : 180;
                if (s.keys[" "] && now - s.lastShot > fireGap) {
                    const spread = s.combo >= 12 ? 3 : s.combo >= 6 ? 2 : 1;
                    for (let g = 0; g < spread; g++) {
                        const off = spread === 1 ? 0 : (g - (spread - 1) / 2) * 2.2;
                        s.bullets.push({ x: s.ship.x, y: s.ship.y - 12, vy: -8, vx: off });
                    }
                    s.lastShot = now;
                    burst(s.ship.x, s.ship.y - 14, C.cyan, 4, 3);
                    SFX.shoot(mutedRef.current);
                }

                s.spawnTimer++;
                const spawnGap = Math.max(16, 40 - Math.floor(s.frame / 240) * 4);
                if (s.spawnTimer > spawnGap) {
                    s.spawnTimer = 0;
                    const roll = Math.random();
                    const type = roll > 0.92 ? "tank" : roll > 0.7 ? "fast" : "grunt";
                    const cfg =
                        type === "tank"
                            ? { hp: 3, vy: 0.8, r: 16, color: "#ff3366", pts: 30 }
                            : type === "fast"
                              ? { hp: 1, vy: 3.2 + Math.random(), r: 8, color: C.cyan, pts: 20 }
                              : { hp: 1, vy: 1 + Math.random() * 1.5, r: 11, color: C.warm, pts: 10 };
                    s.enemies.push({ x: 20 + Math.random() * (W - 40), y: -20, maxHp: cfg.hp, type, spin: Math.random() * Math.PI, ...cfg });
                }

                s.bullets = s.bullets.filter((b) => b.y > -20 && b.x > -10 && b.x < W + 10);
                s.bullets.forEach((b) => {
                    b.y += b.vy;
                    b.x += b.vx || 0;
                    ctx.fillStyle = C.cyan;
                    ctx.shadowColor = C.cyan;
                    ctx.shadowBlur = 10;
                    ctx.fillRect(b.x - 1.5, b.y, 3, 12);
                    ctx.shadowBlur = 0;
                });

                s.enemies = s.enemies.filter((e) => e.y < H + 20 && e.hp > 0);
                s.enemies.forEach((en) => {
                    en.y += en.vy;
                    en.spin += 0.05;
                    for (let bi = s.bullets.length - 1; bi >= 0; bi--) {
                        const b = s.bullets[bi];
                        if (Math.abs(b.x - en.x) < en.r + 2 && Math.abs(b.y - en.y) < en.r + 2) {
                            en.hp -= 1;
                            s.bullets.splice(bi, 1);
                            if (en.hp > 0) {
                                burst(b.x, b.y, en.color, 6, 4);
                                s.shake = Math.max(s.shake, 3);
                            } else {
                                s.combo += 1;
                                s.comboTimer = 120;
                                setCombo(s.combo);
                                const mult = 1 + Math.floor(s.combo / 5);
                                const gain = en.pts * mult;
                                s.score += gain;
                                setScore(s.score);
                                const big = en.type === "tank";
                                burst(en.x, en.y, en.color, big ? 46 : 26, big ? 14 : 9);
                                floater(en.x, en.y, `+${gain}`, mult > 1 ? C.orange : C.cyan);
                                if (mult > 1) floater(en.x, en.y - 16, `x${mult} COMBO`, "#ffd58a");
                                s.shake = Math.max(s.shake, big ? 14 : 8);
                                s.flash = Math.max(s.flash, big ? 0.35 : 0.15);
                                SFX.explode(mutedRef.current);
                                break;
                            }
                        }
                    }
                    const dmg = 1 - en.hp / en.maxHp;
                    ctx.save();
                    ctx.translate(en.x, en.y);
                    ctx.rotate(en.type === "fast" ? en.spin : 0);
                    ctx.fillStyle = dmg > 0 ? "#ffffff" : en.color;
                    ctx.shadowColor = en.color;
                    ctx.shadowBlur = 14;
                    ctx.beginPath();
                    ctx.moveTo(0, -en.r);
                    ctx.lineTo(en.r, 0);
                    ctx.lineTo(0, en.r);
                    ctx.lineTo(-en.r, 0);
                    ctx.closePath();
                    ctx.fill();
                    if (en.type === "tank") {
                        ctx.strokeStyle = "#ffffff";
                        ctx.lineWidth = 2;
                        ctx.stroke();
                    }
                    ctx.restore();
                });
            }

            if (statusRef.current !== "idle" && statusRef.current !== "armed") {
                ctx.fillStyle = C.cyan;
                ctx.shadowColor = C.cyan;
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.moveTo(s.ship.x, s.ship.y - 14);
                ctx.lineTo(s.ship.x + 12, s.ship.y + 10);
                ctx.lineTo(s.ship.x + 4, s.ship.y + 6);
                ctx.lineTo(s.ship.x - 4, s.ship.y + 6);
                ctx.lineTo(s.ship.x - 12, s.ship.y + 10);
                ctx.closePath();
                ctx.fill();
                ctx.shadowBlur = 0;
                if (running) {
                    ctx.fillStyle = C.warm;
                    ctx.fillRect(s.ship.x - 3, s.ship.y + 6, 6, 4 + Math.random() * 6 + Math.abs(s.ship.vx) * 1.5);
                }
            }

            s.particles = s.particles.filter((p) => p.life > 0);
            s.particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.96;
                p.vy = p.vy * 0.96 + 0.05;
                p.life -= p.decay;
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
            });
            ctx.globalAlpha = 1;

            s.rings = s.rings.filter((r) => r.life > 0);
            s.rings.forEach((r) => {
                r.r += (r.max - r.r) * 0.18;
                r.life -= 0.06;
                ctx.globalAlpha = Math.max(0, r.life) * 0.7;
                ctx.strokeStyle = C.orange;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
                ctx.stroke();
            });
            ctx.globalAlpha = 1;

            s.floaters = s.floaters.filter((f) => f.life > 0);
            s.floaters.forEach((f) => {
                f.y += f.vy;
                f.life -= 0.022;
                ctx.globalAlpha = Math.max(0, f.life);
                ctx.fillStyle = f.color;
                ctx.font = `bold 14px ${FONT_DISPLAY}`;
                ctx.textAlign = "center";
                ctx.fillText(f.text, f.x, f.y);
            });
            ctx.globalAlpha = 1;
            ctx.textAlign = "left";
            ctx.restore();

            if (s.flash > 0.01) {
                ctx.fillStyle = `rgba(255,255,255,${s.flash})`;
                ctx.fillRect(0, 0, W, H);
                s.flash *= 0.8;
            }
        };

        const stop = runWhileVisible(canvas, frame, { rootMargin: "0px", ignoreOverlay: true });
        return () => {
            stop();
            ro.disconnect();
        };
    }, []);


    // Open: start right away with the blast; lock page scroll while the game is up.
    useEffect(() => {
        // State already starts as a fresh running game; just fire the blast and focus.
        SFX.engage(mutedRef.current);
        canvasRef.current?.focus({ preventScroll: true });
        if (!prefersReducedMotion()) boomRef.current?.();
        const root = document.documentElement;
        const prev = root.style.overflow;
        root.style.overflow = "hidden";
        root.dataset.overlay = "arcade"; // pauses the page's 3D scenes underneath
        return () => {
            root.style.overflow = prev;
            delete root.dataset.overlay;
        };
    }, []);

    // Countdown — only while running.
    useEffect(() => {
        if (status !== "running") return undefined;
        const id = window.setInterval(() => {
            setTimeLeft((v) => {
                if (v <= 1) {
                    window.clearInterval(id);
                    statusRef.current = "over";
                    setStatus("over");
                    return 0;
                }
                return v - 1;
            });
        }, 1000);
        return () => window.clearInterval(id);
    }, [status]);


    // Keyboard: game keys only while running; Esc pauses, Esc again closes.
    useEffect(() => {
        const s = stateRef.current;
        const down = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                if (statusRef.current === "running") setStatus("paused");
                else onClose();
                return;
            }
            if (statusRef.current !== "running" || !GAME_KEYS.has(e.key)) return;
            e.preventDefault();
            s.keys[e.key] = true;
        };
        const up = (e) => {
            if (GAME_KEYS.has(e.key)) s.keys[e.key] = false;
        };
        window.addEventListener("keydown", down);
        window.addEventListener("keyup", up);
        return () => {
            window.removeEventListener("keydown", down);
            window.removeEventListener("keyup", up);
            s.keys = {};
        };
    }, [onClose]);

    useEffect(() => {
        if (status !== "running") return undefined;
        const onVis = () => document.hidden && setStatus("paused");
        document.addEventListener("visibilitychange", onVis);
        return () => document.removeEventListener("visibilitychange", onVis);
    }, [status]);

    const holdKey = (key) => ({
        onContextMenu: (e) => e.preventDefault(),
        onPointerDown: (e) => {
            e.preventDefault();
            stateRef.current.keys[key] = true;
        },
        onPointerUp: () => (stateRef.current.keys[key] = false),
        onPointerLeave: () => (stateRef.current.keys[key] = false),
        onPointerCancel: () => (stateRef.current.keys[key] = false),
    });

    const lowTime = timeLeft <= 10 && status === "running";



    return (
        <div className="arcade-full" role="dialog" aria-modal="true" aria-labelledby="arcade-title">
            <div className="arcade-full__frame">
                <div className="arcade-full__top">
                    <h2 id="arcade-title" className="arcade-full__title mono">
                        {t("arcade.title")} <span>{t("arcade.subtitle")}</span>
                    </h2>
                    <div className="arcade__hud mono" dir="ltr" aria-live="off">
                        <span className="arcade__score">
                            {t("arcade.score")}: {String(score).padStart(5, "0")}
                        </span>
                        {combo >= 2 && (
                            <span className="arcade__combo">
                                ⚡ x{1 + Math.floor(combo / 5)} {t("arcade.combo")} ({combo})
                            </span>
                        )}
                        <span className={`arcade__time${lowTime ? " is-low" : ""}`}>
                            ⏱ {t("arcade.time")}: {String(timeLeft).padStart(2, "0")}
                        </span>
                    </div>
                    <button type="button" className="icon-btn arcade-full__close" onClick={onClose} aria-label={t("arcade.close")}>
                        <Icon name="close" />
                    </button>
                </div>
                <div className="arcade__bar" aria-hidden="true">
                    <div style={{ width: `${(timeLeft / GAME_SECONDS) * 100}%` }} className={lowTime ? "is-low" : ""} />
                </div>

                <div className="arcade-full__screen">
                    <canvas ref={canvasRef} className="arcade__canvas" tabIndex={-1} role="img" aria-label={t("arcade.canvasAria")} />
                    {status !== "running" && (
                        <div className="arcade__overlay">
                            {status === "paused" && (
                                <>
                                    <p className="arcade__overlay-title mono">{t("arcade.paused")}</p>
                                    <button type="button" className="btn btn--warm" onClick={resume}>
                                        ▶ {t("arcade.resume")}
                                    </button>
                                </>
                            )}
                            {status === "over" && (
                                <>
                                    <p className="arcade__overlay-title mono">{t("arcade.gameOver")}</p>
                                    <p className="arcade__final mono" role="status">
                                        {t("arcade.final")}: {score}
                                    </p>
                                    <button type="button" className="btn btn--warm" onClick={start}>
                                        ↻ {t("arcade.playAgain")}
                                    </button>
                                </>
                            )}
                            <button type="button" className="btn btn--ghost" onClick={onClose}>
                                {t("arcade.backToSite")}
                            </button>
                        </div>
                    )}
                </div>

                {isMobile ? (
                    <div className="arcade__pad" dir="ltr">
                        <button type="button" className="gamebtn" aria-label={t("arcade.left")} {...holdKey("ArrowLeft")}>
                            ◀
                        </button>
                        <button type="button" className="gamebtn gamebtn--fire" {...holdKey(" ")}>
                            ▲ {t("arcade.fire")}
                        </button>
                        <button type="button" className="gamebtn" aria-label={t("arcade.right")} {...holdKey("ArrowRight")}>
                            ▶
                        </button>
                    </div>
                ) : (
                    <p className="arcade__controls">
                        <MixedText dir={dir}>{t("arcade.controlsDesktop")}</MixedText>
                    </p>
                )}
            </div>
        </div>
    );
}
