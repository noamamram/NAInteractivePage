import { useLanguage } from "../i18n/LanguageProvider";
import { SFX } from "../lib/sfx";
import { ExternalLink } from "./ui";
import Icon from "./Icons";

/**
 * Actions for a project: PLAY NOW (playable game), LIVE DEMO (live tool),
 * VISIT SITE (website) and a separate SOURCE CODE (GitHub) link.
 * `compact` (cards) renders the GitHub link as an icon button.
 */
export default function ProjectCta({ links = {}, muted, size = "", compact = false, title }) {
    const { t } = useLanguage();
    const click = () => SFX.click(muted);
    const label = title ? `: ${title}` : "";
    if (!links.play && !links.demo && !links.site && !links.source) return null;
    return (
        <div className={`cta-row ${size}`}>
            {links.play && (
                <ExternalLink href={links.play} className="btn btn--warm" icon={null} onClick={click}>
                    <Icon name="play" size={16} />
                    {t("works.play")}
                    {label && <span className="sr-only">{label}</span>}
                </ExternalLink>
            )}
            {links.demo && (
                <ExternalLink href={links.demo} className="btn btn--primary" icon={null} onClick={click}>
                    <Icon name="external" size={16} />
                    {t("works.demo")}
                    {label && <span className="sr-only">{label}</span>}
                </ExternalLink>
            )}
            {links.site && (
                <ExternalLink href={links.site} className="btn btn--primary" icon={null} onClick={click}>
                    <Icon name="globe" size={16} />
                    {t("works.visit")}
                    {label && <span className="sr-only">{label}</span>}
                </ExternalLink>
            )}
            {links.source &&
                (compact ? (
                    <ExternalLink
                        href={links.source}
                        className="btn btn--ghost btn--icon"
                        icon={null}
                        onClick={click}
                        title={t("works.source")}
                    >
                        <Icon name="github" size={18} />
                        <span className="sr-only">
                            {t("works.source")}
                            {label}
                        </span>
                    </ExternalLink>
                ) : (
                    <ExternalLink href={links.source} className="btn btn--ghost" icon={null} onClick={click}>
                        <Icon name="github" size={16} />
                        {t("works.source")}
                        {label && <span className="sr-only">{label}</span>}
                    </ExternalLink>
                ))}
        </div>
    );
}
