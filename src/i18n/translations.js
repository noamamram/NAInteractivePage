import { PROJECTS, WEB_SITES } from "../data/projects.js";
import { MEDIA } from "../data/media.generated.js";

export const translations = {
    en: {
        meta: {
            title: "Noam Amram — Unity Developer | XR & Interactive Systems | System Design & 3D | AI Integration",
            description:
                "Portfolio of Noam Amram (NA Interactive): Unity and XR developer building VR training simulators, interactive 3D systems, haptics SDKs and AI-driven experiences — plus web experiences.",
            notFound: "Page not found",
        },
        a11y: {
            skip: "Skip to main content",
            newTab: "(opens in a new tab)",
            loading3d: "Loading 3D",
            close: "Close",
            menu: "Menu",
            mainNav: "Main navigation",
        },
        nav: {
            home: "Home",
            about: "About",
            experience: "Experience",
            projects: "Projects",
            web: "Web",
            contact: "Contact",
            arcade: "Arcade",
            audioOn: "Sound on",
            audioOff: "Sound off",
            audioAria: "Interface sounds",
            homeAria: "NA Interactive — home",
        },
        lang: {
            en: "EN",
            he: "עב",
            switchAria: "Language",
            enName: "English",
            heName: "עברית",
        },
        hero: {
            role: "Unity Developer | XR & Interactive Systems | System Design & 3D | AI Integration",
            pitch:
                "I design and build VR simulators, interactive 3D products and AI-driven experiences — from requirements to deployment.",
            viewProjects: "View projects",
            contact: "Contact me",
            scroll: "Scroll",
        },
        about: {
            title: "ABOUT",
            subtitle: "// OPERATOR_DOSSIER",
            identityDat: "◉ IDENTITY.dat",
            fields: {
                NAME: "Noam Amram",
                STUDIO: "NA Interactive",
                ROLE: "Unity Developer & XR Lead",
                BASED: "Modi'in, Israel",
                YEARS: "Since 2021",
                STATUS: "Open to opportunities",
            },
            fieldKeys: {
                NAME: "Name",
                STUDIO: "Studio",
                ROLE: "Role",
                BASED: "Based in",
                YEARS: "Experience",
                STATUS: "Status",
            },
            bio1:
                "Unity developer specializing in XR and VR — I design and build interactive systems with C#, solid code architecture and AI integration. Previously Game & Simulations Team Leader in the IDF Intelligence Corps, with end-to-end ownership: requirements, architecture, development and deployment.",
            bio2:
                "Today I lead Unity and XR at Plectrum LTD: a Unity SDK that connects apps to a range of wearable haptic products, VR demo experiences, and a control app for the product line. I match the solution to the problem and write product specifications when needed. Hebrew — native; English — fluent.",
            educationTitle: "// EDUCATION",
        },
        education: {
            degree: "B.Sc. in Information Systems",
            track: "Gamification Specialization, Evening Program",
            school: "The Academic College of Tel Aviv–Yaffo",
            dates: "October 2026 – Expected January 2030",
        },
        experience: {
            title: "EXPERIENCE",
            subtitle: "// FIELD_DEPLOYMENTS",
            details: "Details",
            holoProjector: "◉ HOLO_PROJECTOR",
            live: "● LIVE",
            standby: "○ STANDBY",
            awaitingTarget: "AWAITING_TARGET",
            hoverHint: "Select or focus a role to project its 3D asset into the chamber.",
            scrollHint: "Scroll through the roles to project each one into the chamber.",
            stack: "Stack",
        },
        works: {
            title: "PROJECTS",
            subtitle: "// WORK_PORTFOLIO",
            lede: "Unity, XR and simulation work — from fielded military training systems to haptic products and games. Select a project for the full case study.",
            filterLabel: "Filter projects",
            filters: { all: "All", xr: "XR & Simulation", games: "Games", tools: "Tools & Apps" },
            featured: "Featured",
            open: "Case study",
            back: "Back to portfolio",
            platform: "Platform",
            year: "Year",
            stack: "Stack",
            highlights: "Highlights",
            overview: "Overview",
            gallery: "Media",
            source: "Source code",
            play: "Play now",
            demo: "Live demo",
            visit: "Visit site",
            mediaPrev: "Previous image",
            mediaNext: "Next image",
            mediaShow: "Show media {n} of {total}",
            mediaCount: "{n} / {total}",
            playable: "Playable",
            liveTag: "Live",
            next: "Next project",
            notFoundTitle: "Project not found",
            notFoundBody: "This project link is not valid. Browse the full portfolio instead.",
            empty: "No projects in this category.",
            videoLabel: "Project video",
            imageAlt: "{title} — screenshot {n}",
            coverAlt: "{title} — preview",
        },
        webx: {
            title: "WEB EXPERIENCES",
            subtitle: "// WEB_DEPLOYMENTS",
            lede: "Production websites I designed and developed independently, alongside my Unity and XR work. Select a site for the full details.",
            visit: "Visit site",
            source: "Source code",
            role: "Responsibilities",
            stack: "Stack",
        },
        skills: {
            header: "// SKILLSET",
            engage: "⚡ Engage physics",
            disengage: "◌ Disengage",
            gravityDesktop: "Drag and toss the skills",
            gravityMobile: "Drag and toss the skills",
            canvasAria: "Interactive physics sandbox with skill labels",
            items: [
                "Unity",
                "C#",
                "VR / XR",
                "OpenXR",
                "Games & Simulations",
                "3D Development",
                "SDK Design",
                "AI / LLM",
                "Architecture",
                "BLE / TCP",
                "Performance",
                "Product Design",
                "React",
                "TypeScript",
                "Git",
                "Blender",
                "Python",
                "Leadership",
            ],
        },
        contact: {
            title: "CONTACT",
            subtitle: "// OPEN_A_CHANNEL",
            heading: "Let's build something interactive.",
            desc: "Choose a channel — the operator will guide you to the fastest route.",
            primary: "Fastest",
            channels: "Contact channels",
            operatorLabel: "Operator",
            standby: "Standby",
            targetLock: "Target lock",
            responseInfo: "Usually replies within a few hours · Israel (GMT+2/+3) · Preferred: WhatsApp",
            avatarFallback: "3D operator unavailable — all contact channels below work normally.",
            links: {
                whatsapp: "WhatsApp",
                email: "Email",
                linkedin: "LinkedIn",
                phone: "Phone",
                github: "GitHub",
            },
            actions: {
                whatsapp: "Message on WhatsApp",
                email: "Send an email",
                linkedin: "Connect on LinkedIn",
                phone: "Call",
                github: "View GitHub",
            },
        },
        arcade: {
            title: "ARCADE",
            subtitle: "// SIDE_QUEST.exe",
            paused: "PAUSED",
            resume: "Resume",
            score: "SCORE",
            time: "TIME",
            combo: "COMBO",
            gameOver: "GAME OVER",
            final: "FINAL SCORE",
            playAgain: "Play again",
            backToSite: "Back to the site",
            close: "Close the game",
            opened: "Arcade opened. Esc pauses, Esc again closes.",
            fire: "FIRE",
            left: "Move left",
            right: "Move right",
            canvasAria: "Arcade game screen",
            controlsDesktop: "← → move · Space fire · Esc pause · 60 seconds",
        },
        footer: {
            tagline: "Immersive solutions & development",
            endTransmission: "END_OF_TRANSMISSION",
            copyright: "© 2026 Noam Amram · NA Interactive",
            builtWith: "Built with React + three.js",
        },
    },
    he: {
        meta: {
            title: "נועם עמרם — מפתח Unity | מערכות XR ואינטראקטיביות | אפיון ועיצוב מערכות ותלת־ממד | שילוב AI",
            description:
                "תיק העבודות של נועם עמרם (NA Interactive): מפתח Unity ו־XR — סימולטורי הדרכה ב־VR, מערכות תלת־ממד אינטראקטיביות, SDK למוצרי haptics וחוויות מבוססות AI, לצד חוויות Web.",
            notFound: "הדף לא נמצא",
        },
        a11y: {
            skip: "דילוג לתוכן הראשי",
            newTab: "(נפתח בכרטיסייה חדשה)",
            loading3d: "טוען תלת־ממד",
            close: "סגירה",
            menu: "תפריט",
            mainNav: "ניווט ראשי",
        },
        nav: {
            home: "ראשי",
            about: "אודות",
            experience: "ניסיון",
            projects: "פרויקטים",
            web: "אתרים",
            contact: "יצירת קשר",
            arcade: "ארקייד",
            audioOn: "צלילים פעילים",
            audioOff: "צלילים כבויים",
            audioAria: "צלילי ממשק",
            homeAria: "NA Interactive — דף הבית",
        },
        lang: {
            en: "EN",
            he: "עב",
            switchAria: "שפה",
            enName: "English",
            heName: "עברית",
        },
        hero: {
            role: "מפתח Unity | מערכות XR ואינטראקטיביות | אפיון ועיצוב מערכות ותלת־ממד | שילוב AI",
            pitch:
                "מאפיין ומפתח סימולטורי VR, מוצרים תלת־ממדיים אינטראקטיביים וחוויות מבוססות AI — מהאפיון ועד ההטמעה.",
            viewProjects: "צפייה בפרויקטים",
            contact: "יצירת קשר",
            scroll: "גלילה",
        },
        about: {
            title: "אודות",
            subtitle: "// תיק_מפעיל",
            identityDat: "◉ IDENTITY.dat",
            fields: {
                NAME: "נועם עמרם",
                STUDIO: "NA Interactive",
                ROLE: "Unity Developer & XR Lead",
                BASED: "מודיעין, ישראל",
                YEARS: "מאז 2021",
                STATUS: "פתוח להזדמנויות",
            },
            fieldKeys: {
                NAME: "שם",
                STUDIO: "סטודיו",
                ROLE: "תפקיד",
                BASED: "מיקום",
                YEARS: "ניסיון",
                STATUS: "סטטוס",
            },
            bio1:
                "מפתח Unity המתמחה ב־XR וב־VR — מאפיין ומפתח מערכות אינטראקטיביות ב־C#, עם ארכיטקטורת קוד מוקפדת ושילוב AI. בעברי ראש צוות פיתוח משחקים וסימולציות בחיל המודיעין, עם אחריות מקצה לקצה: אפיון, ארכיטקטורה, פיתוח והטמעה.",
            bio2:
                "כיום מוביל את תחום ה־Unity וה־XR ב־Plectrum LTD: SDK ל־Unity המחבר אפליקציות למגוון מוצרי haptics לבישים, חוויות דמו ב־VR ואפליקציית שליטה בסדרת המוצרים. מתאים את הפתרון לבעיה ומאפיין מוצרים לפי הצורך. עברית — שפת אם; אנגלית — ברמה גבוהה.",
            educationTitle: "// השכלה",
        },
        education: {
            degree: "תואר ראשון (B.Sc.) במערכות מידע",
            track: "התמחות במשחוק, מסלול ערב",
            school: "המכללה האקדמית תל אביב–יפו",
            dates: "אוקטובר 2026 – סיום משוער: ינואר 2030",
        },
        experience: {
            title: "ניסיון",
            subtitle: "// פריסות_שטח",
            details: "פרטים",
            holoProjector: "◉ מקרן_הולוגרפי",
            live: "● פעיל",
            standby: "○ המתנה",
            awaitingTarget: "ממתין_ליעד",
            hoverHint: "בחרו תפקיד או העבירו אליו פוקוס כדי להקרין את הנכס התלת־ממדי שלו.",
            scrollHint: "גללו בין התפקידים כדי להקרין כל אחד מהם לתא.",
            stack: "טכנולוגיות",
        },
        works: {
            title: "פרויקטים",
            subtitle: "// תיק_עבודות",
            lede: "פרויקטים ב־Unity, ב־XR ובסימולציה — ממערכות הדרכה צבאיות מבצעיות ועד מוצרי haptics ומשחקים. בחרו פרויקט לצפייה בתיאור המלא.",
            filterLabel: "סינון פרויקטים",
            filters: { all: "הכול", xr: "XR וסימולציה", games: "משחקים", tools: "כלים ואפליקציות" },
            featured: "נבחר",
            open: "לפרויקט",
            back: "חזרה לתיק העבודות",
            platform: "פלטפורמה",
            year: "שנה",
            stack: "טכנולוגיות",
            highlights: "עיקרי הדברים",
            overview: "סקירה",
            gallery: "מדיה",
            source: "קוד מקור",
            play: "שחק עכשיו",
            demo: "צפייה בדמו",
            visit: "לאתר",
            mediaPrev: "התמונה הקודמת",
            mediaNext: "התמונה הבאה",
            mediaShow: "הצגת פריט {n} מתוך {total}",
            mediaCount: "{n} / {total}",
            playable: "ניתן לשחק",
            liveTag: "חי",
            next: "הפרויקט הבא",
            notFoundTitle: "הפרויקט לא נמצא",
            notFoundBody: "הקישור לפרויקט אינו תקין. אפשר לעיין בתיק העבודות המלא.",
            empty: "אין פרויקטים בקטגוריה זו.",
            videoLabel: "סרטון הפרויקט",
            imageAlt: "{title} — צילום מסך {n}",
            coverAlt: "{title} — תצוגה מקדימה",
        },
        webx: {
            title: "חוויות WEB",
            subtitle: "// פריסות_WEB",
            lede: "אתרים פעילים שאפיינתי ופיתחתי באופן עצמאי, לצד העבודה ב־Unity וב־XR. בחרו אתר לצפייה בפרטים המלאים.",
            visit: "לאתר",
            source: "קוד מקור",
            role: "תחומי אחריות",
            stack: "טכנולוגיות",
        },
        skills: {
            header: "// מערך_מיומנויות",
            engage: "⚡ הפעלת פיזיקה",
            disengage: "◌ כיבוי",
            gravityDesktop: "גררו וזרקו את המיומנויות",
            gravityMobile: "גררו וזרקו את המיומנויות",
            canvasAria: "ארגז חול פיזיקלי אינטראקטיבי עם תוויות מיומנויות",
            items: [
                "Unity",
                "C#",
                "VR / XR",
                "OpenXR",
                "משחקים וסימולציות",
                "פיתוח תלת־ממד",
                "SDK Design",
                "AI / LLM",
                "ארכיטקטורה",
                "BLE / TCP",
                "ביצועים",
                "אפיון מוצר",
                "React",
                "TypeScript",
                "Git",
                "Blender",
                "Python",
                "מנהיגות",
            ],
        },
        contact: {
            title: "יצירת קשר",
            subtitle: "// פתיחת_ערוץ",
            heading: "בואו נבנה משהו אינטראקטיבי.",
            desc: "בחרו ערוץ — המפעיל יכוון אתכם לדרך המהירה ביותר.",
            primary: "המהיר ביותר",
            channels: "ערוצי יצירת קשר",
            operatorLabel: "מפעיל",
            standby: "בהמתנה",
            targetLock: "נעילת יעד",
            responseInfo: "בדרך כלל משיב תוך שעות ספורות · ישראל (GMT+2/+3) · מועדף: WhatsApp",
            avatarFallback: "המפעיל התלת־ממדי אינו זמין — כל ערוצי הקשר שלהלן פועלים כרגיל.",
            links: {
                whatsapp: "WhatsApp",
                email: "דוא״ל",
                linkedin: "LinkedIn",
                phone: "טלפון",
                github: "GitHub",
            },
            actions: {
                whatsapp: "שליחת הודעה ב־WhatsApp",
                email: "שליחת דוא״ל",
                linkedin: "חיבור ב־LinkedIn",
                phone: "חיוג",
                github: "צפייה ב־GitHub",
            },
        },
        arcade: {
            title: "ארקייד",
            subtitle: "// משימת_צד.exe",
            paused: "מושהה",
            resume: "המשך",
            score: "ניקוד",
            time: "זמן",
            combo: "קומבו",
            gameOver: "המשחק הסתיים",
            final: "ניקוד סופי",
            playAgain: "שחק שוב",
            backToSite: "חזרה לאתר",
            close: "סגירת המשחק",
            opened: "הארקייד נפתח. Esc משהה, Esc נוסף סוגר.",
            fire: "ירי",
            left: "תזוזה שמאלה",
            right: "תזוזה ימינה",
            canvasAria: "מסך משחק הארקייד",
            controlsDesktop: "← → תזוזה · רווח ירי · Esc השהיה · 60 שניות",
        },
        footer: {
            tagline: "פתרונות אימרסיביים ופיתוח",
            endTransmission: "סוף_שידור",
            copyright: "© 2026 נועם עמרם · NA Interactive",
            builtWith: "נבנה עם React ו־three.js",
        },
    },
};

/** Work history. Facts from the existing site; dates/titles unchanged (LinkedIn was not reachable to re-verify). */
const EXPERIENCE = [
    {
        id: "plectrum",
        kind: "shirt",
        stack: ["Unity", "C#", "OpenXR", "XR Interaction Toolkit", "SDK Design", "BLE", "TCP", "Serial", "LLM", "VR Performance", "Meta Quest", "React"],
        en: {
            org: "Plectrum LTD",
            role: "Unity Developer & XR Lead",
            year: "2025 – Present",
            summary:
                "Leading Unity and XR at a wearable-haptics startup. Built a custom Unity SDK (BLE, TCP, Serial) that connects apps to multiple haptic products — vests, bands and more. High-performance Meta Quest VR demos with OpenXR and the XR Interaction Toolkit, performance optimization, a control app for adaptive scenarios, and LLM integration.",
        },
        he: {
            org: "Plectrum LTD",
            role: "Unity Developer & XR Lead",
            year: "2025 – היום",
            summary:
                "מוביל את תחום ה־Unity וה־XR בסטארט־אפ למוצרי haptics לבישים. פיתחתי SDK ייעודי ל־Unity (BLE, TCP, Serial) המחבר אפליקציות למגוון מוצרי haptics — אפודים, רצועות ועוד. דמואים ב־VR בביצועים גבוהים ל־Meta Quest עם OpenXR ו־XR Interaction Toolkit, אופטימיזציית ביצועים, אפליקציית שליטה לתרחישים אדפטיביים ושילוב LLM.",
        },
    },
    {
        id: "idf-sim",
        kind: "vr",
        stack: ["Unity", "C#", "VR", "Architecture", "Requirements", "Git", "Performance", "Deployment", "Team Leadership", "Training Systems"],
        en: {
            org: "IDF Intelligence Corps",
            role: "Game & Simulations Team Leader",
            year: "2023 – 2025",
            summary:
                "Led a team of 10 Unity developers and 3D artists building classified VR and PC training simulators, with end-to-end ownership of requirements, architecture, development and deployment. Hands-on delivery across dozens of projects, including a large-scale VR simulator that trained more than 15,000 soldiers in its first year. Outstanding Project award (Head of the Intelligence Corps) and Outstanding Soldier of the Training Array.",
        },
        he: {
            org: "חיל המודיעין",
            role: "ראש צוות פיתוח משחקים וסימולציות",
            year: "2023 – 2025",
            summary:
                "הובלת צוות של 10 מפתחי Unity ואמני תלת־ממד בפיתוח סימולטורי הדרכה מסווגים ב־VR ובמחשב, עם אחריות מלאה על אפיון, ארכיטקטורה, פיתוח והטמעה. פיתוח מעשי בעשרות פרויקטים, ובהם סימולטור VR רחב היקף שהכשיר יותר מ־15,000 חיילים בשנתו הראשונה. פרס פרויקט מצטיין (ראש חיל המודיעין) וחייל מצטיין במערך ההדרכה.",
        },
    },
    {
        id: "idf-lt",
        kind: "rifle",
        stack: ["Unity", "VBS", "Scenario Design", "Training Systems", "Custom Solutions", "Team Leadership", "Requirements", "Integration"],
        en: {
            org: "IDF Military Colleges",
            role: "Learning Technology Team Leader",
            year: "2021 – 2023",
            summary:
                "Led a 10-person learning-technology team building advanced, tailor-made training solutions for senior IDF officers — scoping each problem and designing the product to match. Integration, operation and scenario development for the VBS tactical simulator. Certificate of Excellence from an IDF Major General.",
        },
        he: {
            org: "המכללות הצבאיות",
            role: "ראש צוות טכנולוגיות למידה",
            year: "2021 – 2023",
            summary:
                "הובלת צוות טכנולוגיות למידה בן 10 אנשים בפיתוח פתרונות הדרכה מתקדמים ומותאמים לקצינים בכירים בצה״ל — אפיון הצורך ותכנון המוצר בהתאם. שילוב, תפעול ופיתוח תרחישים לסימולטור הטקטי VBS. תעודת הצטיינות מאלוף בצה״ל.",
        },
    },
];

const pick = (item, lang) => ({ ...item, ...(item[lang] || item.en) });

export function getExperience(lang) {
    return EXPERIENCE.map((e) => pick(e, lang));
}

function withMedia(p, lang) {
    const media = MEDIA[p.mediaId] || { cover: null, items: [] };
    return { ...pick(p, lang), cover: media.cover, media: media.items };
}

export function getWorks(lang) {
    return PROJECTS.map((p) => withMedia(p, lang));
}

export function getWebSites(lang) {
    return WEB_SITES.map((s) => withMedia(s, lang));
}

export function getSkills(lang) {
    return translations[lang]?.skills?.items ?? translations.en.skills.items;
}

export const CONTACT_LINK_HREFS = [
    { id: "whatsapp", handle: "052-591-5978", href: "https://wa.me/972525915978", icon: "whatsapp", color: "#25D366", primary: true },
    { id: "email", handle: "noamamram10@gmail.com", href: "mailto:noamamram10@gmail.com", icon: "mail", color: "#4fc3f7", primary: true },
    { id: "linkedin", handle: "/in/noam-amram", href: "https://www.linkedin.com/in/noam-amram/", icon: "linkedin", color: "#2d8cff" },
    { id: "phone", handle: "+972 52-591-5978", href: "tel:+972525915978", icon: "phone", color: "#ff8c42" },
    { id: "github", handle: "/noamamram", href: "https://github.com/noamamram", icon: "github", color: "#e8edf5" },
];

export function getContactLinks(lang) {
    const tr = translations[lang]?.contact ?? translations.en.contact;
    return CONTACT_LINK_HREFS.map((link) => ({
        ...link,
        label: tr.links[link.id] ?? link.id,
        action: tr.actions[link.id] ?? link.id,
        external: link.href.startsWith("http"),
    }));
}

export function format(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
}
