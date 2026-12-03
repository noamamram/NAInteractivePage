import { useEffect } from "react";
import { SITE_URL } from "./theme";

export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

function setMeta(attr, key, content) {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
    }
    el.setAttribute("content", content);
}

function setCanonical(href) {
    let el = document.head.querySelector('link[rel="canonical"]');
    if (!el) {
        el = document.createElement("link");
        el.rel = "canonical";
        document.head.appendChild(el);
    }
    el.href = href;
}

/** Keeps <title>, description, canonical, Open Graph and Twitter tags in sync with the route. */
export function useDocumentMeta({ title, description, path = "/", image = DEFAULT_OG_IMAGE, type = "website", lang = "en" }) {
    useEffect(() => {
        const url = `${SITE_URL}${path}`;
        document.title = title;
        setMeta("name", "description", description);
        setCanonical(url);
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", url);
        setMeta("property", "og:type", type);
        setMeta("property", "og:image", image);
        setMeta("property", "og:locale", lang === "he" ? "he_IL" : "en_US");
        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);
        setMeta("name", "twitter:image", image);
    }, [title, description, path, image, type, lang]);
}
