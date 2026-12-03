import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { format } from "../i18n/translations";
import Icon from "./Icons";

/** Responsive WebP image with intrinsic size (prevents layout shift). */
export function ResponsiveImage({ item, alt, sizes = "(max-width: 767px) 100vw, 50vw", priority = false, className }) {
    if (!item) return null;
    return (
        <img
            src={item.src}
            srcSet={item.srcSet}
            sizes={sizes}
            width={item.width}
            height={item.height}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className={className}
            draggable={false}
        />
    );
}

/** Video that downloads nothing but its poster until the user presses play. */
export function ProjectVideo({ item, title }) {
    const { t } = useLanguage();
    return (
        <video
            src={item.src}
            poster={item.poster || undefined}
            width={item.width}
            height={item.height}
            controls
            playsInline
            preload="none"
            className="media__video"
            aria-label={`${title} — ${t("works.videoLabel")}`}
        />
    );
}

/**
 * One media viewer per project: a large stage (cover first, then every other
 * image and video) with prev/next, a thumbnail strip, ←/→ keys and swipe.
 */
export function MediaGallery({ items, title }) {
    const { t, dir } = useLanguage();
    const [index, setIndex] = useState(0);
    const swipe = useRef(null);
    const thumbsRef = useRef(null);
    const total = items.length;
    const current = items[Math.min(index, total - 1)];

    useEffect(() => {
        // Keep the active thumbnail visible by scrolling the strip only (never the page).
        const strip = thumbsRef.current;
        const thumb = strip?.children[index];
        if (!strip || !thumb) return;
        let left = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
        // RTL scroll containers use 0 at the right edge and negative offsets.
        if (getComputedStyle(strip).direction === "rtl") left -= strip.scrollWidth - strip.clientWidth;
        strip.scrollTo({ left, behavior: "smooth" });
    }, [index]);

    if (!total) return null;
    const go = (delta) => setIndex((i) => (i + delta + total) % total);
    const rtl = dir === "rtl";

    const onKeyDown = (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        if (e.target.closest?.("video")) return;
        e.preventDefault();
        const forward = e.key === "ArrowRight" ? !rtl : rtl;
        go(forward ? 1 : -1);
    };
    const onPointerDown = (e) => {
        if (e.pointerType === "mouse") return;
        swipe.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
        const start = swipe.current;
        swipe.current = null;
        if (!start) return;
        const dx = e.clientX - start.x;
        if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
        const forward = dx < 0 ? !rtl : rtl;
        go(forward ? 1 : -1);
    };

    return (
        <div className="mgal" onKeyDown={onKeyDown}>
            <div
                className="mgal__stage"
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => (swipe.current = null)}
            >
                {current.type === "video" ? (
                    <ProjectVideo key={current.src} item={current} title={title} />
                ) : (
                    <ResponsiveImage
                        key={current.src}
                        item={current}
                        alt={format(t("works.imageAlt"), { title, n: index + 1 })}
                        sizes="(max-width: 1023px) 100vw, 1100px"
                        priority={index === 0}
                        className="mgal__img"
                    />
                )}
                {total > 1 && (
                    <>
                        <button type="button" className="mgal__nav mgal__nav--prev" onClick={() => go(-1)} aria-label={t("works.mediaPrev")}>
                            <Icon name="back" size={20} className="flip-rtl" />
                        </button>
                        <button type="button" className="mgal__nav mgal__nav--next" onClick={() => go(1)} aria-label={t("works.mediaNext")}>
                            <Icon name="arrow" size={20} className="flip-rtl" />
                        </button>
                        <span className="mgal__count mono" aria-live="polite">
                            {format(t("works.mediaCount"), { n: index + 1, total })}
                        </span>
                    </>
                )}
            </div>
            {total > 1 && (
                <ul className="mgal__thumbs" role="list" ref={thumbsRef}>
                    {items.map((m, i) => (
                        <li key={m.src}>
                            <button
                                type="button"
                                className="mgal__thumb"
                                aria-current={i === index ? "true" : undefined}
                                aria-label={format(t("works.mediaShow"), { n: i + 1, total })}
                                onClick={() => setIndex(i)}
                            >
                                {m.type === "video" ? (
                                    <>
                                        {m.poster && <img src={m.poster} alt="" loading="lazy" decoding="async" draggable={false} />}
                                        <span className="mgal__play" aria-hidden="true">
                                            <Icon name="play" size={16} />
                                        </span>
                                    </>
                                ) : (
                                    <img src={m.src.replace("-w1600", "-w800")} alt="" loading="lazy" decoding="async" draggable={false} />
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
