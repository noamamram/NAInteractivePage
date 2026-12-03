import Experience from "../components/Experience";
import Works from "../components/Works";
import WebExperiences from "../components/WebExperiences";
import Contact from "../components/Contact";

/** Everything below the first screen — loaded as its own chunk right after first paint. */
export default function HomeBelowFold({ muted, mouseRef, isMobile }) {
    return (
        <>
            <Experience muted={muted} isMobile={isMobile} />
            <Works muted={muted} />
            <WebExperiences muted={muted} />
            <Contact mouseRef={mouseRef} muted={muted} isMobile={isMobile} />
        </>
    );
}
