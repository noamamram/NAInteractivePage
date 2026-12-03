import { useLanguage } from "../i18n/LanguageProvider";
import { LtrSpan, MixedText } from "../i18n/bidi";

export default function SectionHeader({ id, number, title, subtitle }) {
    const { dir } = useLanguage();
    return (
        <header className="section-head">
            <p className="section-head__kicker mono" aria-hidden="true">
                <MixedText dir={dir}>{subtitle}</MixedText>
            </p>
            <div className="section-head__row">
                <span className="section-head__num mono" aria-hidden="true">
                    <LtrSpan block>{number}.</LtrSpan>
                </span>
                <h2 id={id} className="section-head__title">
                    <MixedText dir={dir}>{title}</MixedText>
                </h2>
            </div>
        </header>
    );
}
