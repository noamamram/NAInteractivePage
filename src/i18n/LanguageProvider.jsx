/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import { translations } from "./translations";

const LanguageContext = createContext(null);
const STORAGE_KEY = "na-lang";

function initialLang() {
    try {
        const fromUrl = new URLSearchParams(window.location.search).get("lang");
        if (fromUrl === "en" || fromUrl === "he") return fromUrl;
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "en" || saved === "he") return saved;
    } catch {
        /* storage unavailable */
    }
    return navigator.language?.toLowerCase().startsWith("he") ? "he" : "en";
}

function lookup(lang, key) {
    let value = translations[lang];
    for (const part of key.split(".")) value = value?.[part];
    return value;
}

export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState(initialLang);
    const dir = lang === "he" ? "rtl" : "ltr";

    // Layout effect: <html lang/dir> must be correct before paint to avoid an RTL flash.
    useLayoutEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        } catch {
            /* ignore */
        }
        document.documentElement.lang = lang;
        document.documentElement.dir = dir;
    }, [lang, dir]);

    const setLang = useCallback((next) => {
        if (next === "en" || next === "he") setLangState(next);
    }, []);

    const t = useCallback((key) => lookup(lang, key) ?? lookup("en", key) ?? key, [lang]);

    const value = useMemo(() => ({ lang, setLang, t, dir }), [lang, setLang, t, dir]);
    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
    return ctx;
}

export function LanguageSwitcher({ onSwitch }) {
    const { lang, setLang, t } = useLanguage();
    return (
        <div role="group" aria-label={t("lang.switchAria")} className="lang-switch">
            {["en", "he"].map((code) => (
                <button
                    key={code}
                    type="button"
                    lang={code}
                    className="lang-switch__btn"
                    aria-pressed={lang === code}
                    aria-label={t(`lang.${code}Name`)}
                    onClick={() => {
                        if (lang !== code) {
                            onSwitch?.();
                            setLang(code);
                        }
                    }}
                >
                    {t(`lang.${code}`)}
                </button>
            ))}
        </div>
    );
}
