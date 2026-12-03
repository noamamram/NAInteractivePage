import { useEffect, useRef } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { useInView } from "../lib/hooks";
import Icon from "./Icons";

/** Subtle entrance on scroll. Content is visible without JS-driven motion when reduced motion is on (CSS). */
export function Reveal({ as: Tag = "div", className = "", delay = 0, children, ...rest }) {
    const ref = useRef(null);
    const inView = useInView(ref, { rootMargin: "0px 0px -8% 0px" });
    return (
        <Tag
            ref={ref}
            className={`reveal${inView ? " is-in" : ""} ${className}`}
            style={delay ? { transitionDelay: `${delay}ms` } : undefined}
            {...rest}
        >
            {children}
        </Tag>
    );
}

/** External link that always opens safely in a new tab and announces it to screen readers. */
export function ExternalLink({ href, children, className, icon = "external", onClick, ...rest }) {
    const { t } = useLanguage();
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick} {...rest}>
            {children}
            {icon && <Icon name={icon} size={16} className="ext-icon" />}
            <span className="sr-only"> {t("a11y.newTab")}</span>
        </a>
    );
}

/**
 * Modal dialog built on the native <dialog> element: focus is trapped by the
 * browser (inert background), Escape closes it, and focus returns to the
 * element that opened it.
 */
export function Dialog({ open, onClose, labelledBy, children, className = "" }) {
    const ref = useRef(null);
    const openerRef = useRef(null);

    useEffect(() => {
        const dlg = ref.current;
        if (!dlg) return;
        if (open && !dlg.open) {
            openerRef.current = document.activeElement;
            dlg.showModal();
        } else if (!open && dlg.open) {
            dlg.close();
        }
    }, [open]);

    useEffect(() => {
        const dlg = ref.current;
        if (!dlg) return undefined;
        const onCloseEvt = () => {
            onClose();
            const opener = openerRef.current;
            if (opener && typeof opener.focus === "function") requestAnimationFrame(() => opener.focus());
        };
        const onClick = (e) => {
            if (e.target === dlg) dlg.close(); // backdrop click
        };
        dlg.addEventListener("close", onCloseEvt);
        dlg.addEventListener("click", onClick);
        return () => {
            dlg.removeEventListener("close", onCloseEvt);
            dlg.removeEventListener("click", onClick);
        };
    }, [onClose]);

    return (
        <dialog ref={ref} className={`dialog ${className}`} aria-labelledby={labelledBy}>
            {open && children}
        </dialog>
    );
}

/** Loading state for a 3D stage: scan ring + label (+ percent when known); fades out when done. */
export function Loader3D({ active, label, progress }) {
    const { t } = useLanguage();
    const pct = progress != null && progress > 0 ? Math.round(progress * 100) : null;
    return (
        <div className={`loader3d${active ? " is-on" : ""}`} aria-hidden="true">
            <span className="loader3d__ring" />
            <span className="loader3d__label mono">
                {label || t("a11y.loading3d")}
                {pct != null && pct < 100 ? ` ${pct}%` : ""}
            </span>
        </div>
    );
}
