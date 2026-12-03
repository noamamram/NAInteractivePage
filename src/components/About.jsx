import { useLanguage } from "../i18n/LanguageProvider";
import { MixedText } from "../i18n/bidi";
import SectionHeader from "./SectionHeader";
import { Reveal } from "./ui";
import PhysicsSandbox from "./PhysicsSandbox";

const FIELDS = ["NAME", "STUDIO", "ROLE", "BASED", "YEARS", "STATUS"];

export default function About({ muted, isMobile }) {
    const { t, dir } = useLanguage();
    return (
        <section id="about" className="section section--narrow" aria-labelledby="about-title">
            <SectionHeader id="about-title" number="01" title={t("about.title")} subtitle={t("about.subtitle")} />
            <div className="about">
                <Reveal className="about__side">
                    <div className="panel id-card">
                        <p className="label">{t("about.identityDat")}</p>
                        <dl className="id-card__list">
                            {FIELDS.map((k) => (
                                <div key={k} className={`id-card__row id-card__row--${k.toLowerCase()}`}>
                                    <dt>{t(`about.fieldKeys.${k}`)}</dt>
                                    <dd>
                                        <MixedText dir={dir}>{t(`about.fields.${k}`)}</MixedText>
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    <div className="panel edu" aria-labelledby="edu-title">
                        <h3 id="edu-title" className="label">
                            <MixedText dir={dir}>{t("about.educationTitle")}</MixedText>
                        </h3>
                        <p className="edu__degree">
                            <MixedText dir={dir}>{t("education.degree")}</MixedText>
                        </p>
                        <p className="edu__track">
                            <MixedText dir={dir}>{t("education.track")}</MixedText>
                        </p>
                        <p className="edu__school">
                            <MixedText dir={dir}>{t("education.school")}</MixedText>
                        </p>
                        <p className="edu__dates">
                            <MixedText dir={dir}>{t("education.dates")}</MixedText>
                        </p>
                    </div>
                </Reveal>

                <Reveal className="about__main" delay={80}>
                    <p className="prose prose--lead">
                        <MixedText dir={dir}>{t("about.bio1")}</MixedText>
                    </p>
                    <p className="prose">
                        <MixedText dir={dir}>{t("about.bio2")}</MixedText>
                    </p>
                    <PhysicsSandbox muted={muted} isMobile={isMobile} />
                </Reveal>
            </div>
        </section>
    );
}
