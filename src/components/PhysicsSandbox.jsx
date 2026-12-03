import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { getSkills } from "../i18n/translations";
import { LtrSpan, MixedText } from "../i18n/bidi";
import { C } from "../lib/theme";
import { SFX } from "../lib/sfx";
import { runWhileVisible } from "../lib/hooks";
import { FONT_DISPLAY } from "../siteFonts";

/** Skill chips; "engage" drops them into a small 2D physics sandbox (drag + toss). */
export default function PhysicsSandbox({ muted, isMobile }) {
    const { t, dir, lang } = useLanguage();
    const SKILLS = getSkills(lang);
    const [engaged, setEngaged] = useState(false);
    const canvasRef = useRef(null);
    const mutedRef = useRef(muted);
    useEffect(() => { mutedRef.current = muted; }, [muted]);
    const stateRef = useRef({
        boxes: [],
        dragging: null,
        mouse: { x: 0, y: 0, down: false },
        raf: null,
    });

    useEffect(() => {
        if (!engaged) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        canvas.width = canvas.clientWidth * window.devicePixelRatio;
        canvas.height = canvas.clientHeight * window.devicePixelRatio;
        const dpr = window.devicePixelRatio;
        ctx.scale(dpr, dpr);
        const ww = canvas.clientWidth;
        const hh = canvas.clientHeight;
        const st = stateRef.current; // stable ref captured for cleanup

        // Initialize boxes — responsive layout.
        // On narrow (mobile) canvases, fewer columns and clamp box width so labels fit.
        const cols = isMobile ? 3 : 6;
        stateRef.current.boxes = SKILLS.map((s, i) => {
            const w = Math.min(60 + s.length * 7, ww - 24);
            const h = 38;
            const col = i % cols;
            const row = Math.floor(i / cols);
            const cellW = (ww - 24) / cols;
            // start spread across the row, with a little jitter, then physics settles them
            const baseX = 12 + col * cellW + (cellW - w) / 2;
            return {
                label: s,
                x: Math.max(8, Math.min(ww - w - 8, baseX)),
                y: 16 + row * 52,
                w,
                h,
                vx: (Math.random() - 0.5) * 2,
                vy: 0,
                angle: 0,
                va: (Math.random() - 0.5) * 0.05,
                color: i % 3 === 0 ? C.orange : C.cyan,
            };
        });

        // Resolve a pointer event to canvas-local CSS coordinates (works for mouse + touch)
        const localCoords = (e) => {
            const rect = canvas.getBoundingClientRect();
            return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        };

        const onDown = (e) => {
            const { x: mx, y: my } = localCoords(e);
            stateRef.current.mouse.x = mx;
            stateRef.current.mouse.y = my;
            stateRef.current.mouse.down = true;
            // Find topmost box under pointer
            for (let i = stateRef.current.boxes.length - 1; i >= 0; i--) {
                const b = stateRef.current.boxes[i];
                if (mx > b.x && mx < b.x + b.w && my > b.y && my < b.y + b.h) {
                    stateRef.current.dragging = b;
                    b.dragOffX = mx - b.x;
                    b.dragOffY = my - b.y;
                    b.prevX = mx;
                    b.prevY = my;
                    // Capture the pointer so drags keep firing even if the finger leaves the canvas
                    try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
                    // Prevent the browser from treating this touch as a scroll/zoom gesture
                    if (e.cancelable) e.preventDefault();
                    break;
                }
            }
        };
        const onMove = (e) => {
            const { x, y } = localCoords(e);
            stateRef.current.mouse.x = x;
            stateRef.current.mouse.y = y;
            // While dragging, suppress page scroll on touch devices
            if (stateRef.current.dragging && e.cancelable) e.preventDefault();
        };
        const onUp = (e) => {
            const d = stateRef.current.dragging;
            if (d) {
                // toss based on velocity delta
                d.vx = (stateRef.current.mouse.x - d.prevX) * 0.8;
                d.vy = (stateRef.current.mouse.y - d.prevY) * 0.8;
                stateRef.current.dragging = null;
                try { if (e && e.pointerId != null) canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
            }
            stateRef.current.mouse.down = false;
        };

        // Attach pointer listeners. Move/up live on the canvas (with capture) so they
        // continue firing during a drag; { passive: false } lets us preventDefault to
        // stop the page from scrolling under the finger on touch devices.
        canvas.addEventListener("pointerdown", onDown, { passive: false });
        canvas.addEventListener("pointermove", onMove, { passive: false });
        canvas.addEventListener("pointerup", onUp);
        canvas.addEventListener("pointercancel", onUp);
        // Fallback: also catch releases that land outside the canvas
        window.addEventListener("pointerup", onUp);

        // Physics loop
        const step = () => {
            const boxes = stateRef.current.boxes;
            const drag = stateRef.current.dragging;
            const m = stateRef.current.mouse;

            ctx.clearRect(0, 0, ww, hh);

            // grid background
            ctx.strokeStyle = "rgba(30, 136, 229, 0.05)";
            ctx.lineWidth = 1;
            for (let x = 0; x < ww; x += 30) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, hh);
                ctx.stroke();
            }
            for (let y = 0; y < hh; y += 30) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(ww, y);
                ctx.stroke();
            }

            for (let i = 0; i < boxes.length; i++) {
                const b = boxes[i];
                if (b === drag) {
                    b.prevX = b.x + b.dragOffX;
                    b.prevY = b.y + b.dragOffY;
                    b.x = m.x - b.dragOffX;
                    b.y = m.y - b.dragOffY;
                    b.vx = 0;
                    b.vy = 0;
                    b.va *= 0.9;
                } else {
                    // gravity
                    b.vy += 0.5;
                    // friction
                    b.vx *= 0.99;
                    b.va *= 0.98;
                    b.x += b.vx;
                    b.y += b.vy;
                    b.angle += b.va;
                    // floor
                    if (b.y + b.h > hh - 4) {
                        b.y = hh - 4 - b.h;
                        if (b.vy > 4) SFX.thud(mutedRef.current);
                        b.vy *= -0.4;
                        b.vx *= 0.85;
                        if (Math.abs(b.vy) < 1) b.vy = 0;
                    }
                    // walls
                    if (b.x < 0) {
                        b.x = 0;
                        b.vx *= -0.5;
                    }
                    if (b.x + b.w > ww) {
                        b.x = ww - b.w;
                        b.vx *= -0.5;
                    }
                }
                // simple box-box collision (AABB push)
                for (let j = 0; j < boxes.length; j++) {
                    if (i === j) continue;
                    const o = boxes[j];
                    if (
                        b.x < o.x + o.w &&
                        b.x + b.w > o.x &&
                        b.y < o.y + o.h &&
                        b.y + b.h > o.y
                    ) {
                        const overlapX = Math.min(b.x + b.w - o.x, o.x + o.w - b.x);
                        const overlapY = Math.min(b.y + b.h - o.y, o.y + o.h - b.y);
                        if (overlapX < overlapY) {
                            const push = overlapX / 2;
                            if (b.x < o.x) {
                                if (b !== drag) b.x -= push;
                                if (o !== drag) o.x += push;
                            } else {
                                if (b !== drag) b.x += push;
                                if (o !== drag) o.x -= push;
                            }
                            if (b !== drag) b.vx *= -0.3;
                        } else {
                            const push = overlapY / 2;
                            if (b.y < o.y) {
                                if (b !== drag) b.y -= push;
                                if (o !== drag) o.y += push;
                            } else {
                                if (b !== drag) b.y += push;
                                if (o !== drag) o.y -= push;
                            }
                            if (b !== drag) b.vy *= -0.3;
                        }
                    }
                }

                // draw
                ctx.save();
                ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
                ctx.rotate(b.angle);
                // glow
                ctx.shadowColor = b.color;
                ctx.shadowBlur = b === drag ? 20 : 10;
                ctx.strokeStyle = b.color;
                ctx.lineWidth = 1.5;
                ctx.fillStyle = "rgba(10, 10, 12, 0.85)";
                ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
                ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
                ctx.shadowBlur = 0;
                ctx.fillStyle = b.color;
                ctx.font = `13px ${FONT_DISPLAY}`;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(b.label, 0, 0);
                ctx.restore();
            }

        };
        const stopLoop = runWhileVisible(canvas, step);

        return () => {
            stopLoop();
            st.dragging = null;
            canvas.removeEventListener("pointerdown", onDown);
            canvas.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerup", onUp);
            canvas.removeEventListener("pointercancel", onUp);
            window.removeEventListener("pointerup", onUp);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- SKILLS is derived from lang
    }, [engaged, isMobile, lang]);


    return (
        <div className="skills">
            <div className="skills__head">
                <h3 className="label label--dim skills__title">
                    <MixedText dir={dir}>{t("skills.header")}</MixedText>
                </h3>
                <button
                    type="button"
                    onClick={() => {
                        SFX.engage(muted);
                        setEngaged((v) => !v);
                    }}
                    className={`btn btn--small engage-btn${engaged ? " is-live" : ""}`}
                    aria-pressed={engaged}
                >
                    {engaged ? t("skills.disengage") : t("skills.engage")}
                </button>
            </div>
            {!engaged ? (
                <ul className="skills__chips" role="list">
                    {SKILLS.map((s, i) => (
                        <li key={s} className={`chip${i % 3 === 0 ? " chip--accent" : ""}`}>
                            <LtrSpan block>{s}</LtrSpan>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="skills__arena">
                    <canvas ref={canvasRef} className="skills__canvas" aria-label={t("skills.canvasAria")} role="img" />
                    <p className="skills__hint mono" aria-hidden="true">
                        <MixedText dir={dir}>{isMobile ? t("skills.gravityMobile") : t("skills.gravityDesktop")}</MixedText>
                    </p>
                </div>
            )}
        </div>
    );
}
