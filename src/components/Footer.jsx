import { useLanguage } from "../i18n/LanguageProvider";
import { MixedText } from "../i18n/bidi";
import BrandMark from "./BrandMark";

export default function Footer() {
    const { t, dir } = useLanguage();
    return (
        <footer className="footer">
            <div className="footer__top">
                <BrandMark size={48} tagline={t("footer.tagline")} />
                <p className="footer__status mono" aria-hidden="true">
                    <span className="footer__dot" />
                    <MixedText dir={dir}>{t("footer.endTransmission")}</MixedText>
                </p>
            </div>
            <div className="footer__bottom">
                <span>
                    <MixedText dir={dir}>{t("footer.copyright")}</MixedText>
                </span>
                <span>
                    <MixedText dir={dir}>{t("footer.builtWith")}</MixedText>
                </span>
            </div>
        </footer>
    );
}
