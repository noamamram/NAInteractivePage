/**
 * Portfolio content — single source of truth for project pages, cards, SEO
 * metadata, the sitemap and prerendered share pages (scripts/postbuild.mjs).
 * Keep this file free of imports so Node scripts can load it directly.
 *
 * Links: `play` (playable game) and `demo` (live tool/app) are only set for
 * public URLs that were checked. `source` links are the GitHub repositories
 * listed on the live site (Aptic-Feedback, PlectrumPlayer and terrain-analysis are currently private).
 */

export const CATEGORIES = ["all", "xr", "games", "tools"];

export const PROJECTS = [
    {
        slug: "terrain-analysis",
        mediaId: "terrain-analysis",
        category: "tools",
        featured: true,
        year: "2026",
        platform: "Web · 3D GIS",
        stack: ["React 19", "TypeScript", "Vite", "CesiumJS", "Zustand", "Tailwind CSS", "Python", "FastAPI", "Rasterio / GDAL", "MongoDB", "Docker"],
        links: { demo: "https://terrain-analysis-vx96.onrender.com/", source: "https://github.com/noamamram/terrain-analysis" },
        en: {
            title: "Terrain Analysis Simulator",
            summary:
                "A training and practice simulator that teaches soldiers terrain-analysis methods and tools on real-world terrain — free analysis, a guided tutorial, auto-graded exams and an instructor console.",
            body: [
                "A Hebrew, right-to-left 2D/3D terrain-analysis trainer built on real elevation and satellite data: Copernicus GLO-30 terrain and a Sentinel-2 imagery mosaic covering Israel and its surroundings. Trainees fly over the terrain with game-style WASD and mouse-look navigation, draw on the map and measure it.",
                "The application has four modes: a 12-lesson tutorial with live-checked practice tasks, free terrain analysis, an exam mode, and a password-protected instructor mode. Instructors build exams from nine question types; answers are graded automatically by geometric proximity, with tunable thresholds, result review and controlled release.",
                "The stack is a CesiumJS + React front end and a Python FastAPI GIS back end (rasterio, pyproj, shapely) on MongoDB. It is deployed as a Docker service and also packaged as an offline Windows installer that needs no network or admin rights.",
            ],
            highlights: [
                "Real-world terrain: Copernicus GLO-30 elevation + Sentinel-2 imagery",
                "Drawing, layers, surface distance, slope classes and elevation profiles",
                "Coordinate search and teleport (WGS84 / UTM), Excel import of WKT geometry",
                "Exam builder with 9 question types and automatic geometric grading",
                "12-lesson interactive tutorial",
                "Web deployment (Docker) and offline Windows package",
            ],
            demoNote: "Hosted on a free tier — the first load after idle can take up to a minute.",
        },
        he: {
            title: "סימולטור ניתוח שטח",
            summary:
                "סימולטור הדרכה ותרגול ללימוד ניתוח שטח ושימוש בכלי ניתוח, המבוסס על שטחים אמיתיים — ניתוח חופשי, הדרכה מודרכת, מבחנים עם בדיקה אוטומטית וממשק מדריך.",
            body: [
                "מערכת דו־ממדית ותלת־ממדית לתרגול ניתוח שטח, בעברית ומימין לשמאל, המבוססת על נתוני גובה ותצלומי לוויין אמיתיים: מודל הגבהים Copernicus GLO-30 ופסיפס תצלומי Sentinel-2 של ישראל וסביבתה. החניכים מנווטים מעל השטח בתנועה בסגנון משחק (WASD ועכבר), משרטטים על המפה ומבצעים מדידות.",
                "המערכת כוללת ארבעה מצבים: הדרכה בת 12 שיעורים עם משימות תרגול הנבדקות בזמן אמת, ניתוח שטח חופשי, מצב מבחן ומצב מדריך המוגן בסיסמה. המדריך בונה מבחנים מתשעה סוגי שאלות; התשובות נבדקות אוטומטית לפי קרבה גאומטרית, עם ספים הניתנים לכוונון, צפייה בתוצאות ושחרור מבוקר שלהן.",
                "צד הלקוח בנוי ב־React וב־CesiumJS, וצד השרת ב־Python ו־FastAPI עם ספריות GIS (rasterio, pyproj, shapely) ומסד נתונים MongoDB. המערכת נפרסת כשירות Docker וזמינה גם כחבילת התקנה לא מקוונת ל־Windows, ללא צורך ברשת או בהרשאות מנהל.",
            ],
            highlights: [
                "שטח אמיתי: נתוני גובה Copernicus GLO-30 ותצלומי Sentinel-2",
                "שרטוט, שכבות, מדידת מרחק על פני השטח, מחלקות שיפוע וחתכי רום",
                "חיפוש קואורדינטות וקפיצה למיקום (WGS84 / UTM), ייבוא גאומטריות WKT מ־Excel",
                "בניית מבחנים מתשעה סוגי שאלות ובדיקה גאומטרית אוטומטית",
                "הדרכה אינטראקטיבית בת 12 שיעורים",
                "פריסה בענן (Docker) וחבילה לא מקוונת ל־Windows",
            ],
            demoNote: "האתר מתארח בשכבה חינמית — הטעינה הראשונה לאחר זמן המתנה עשויה להימשך עד דקה.",
        },
    },
    {
        slug: "classified-vr-sim",
        mediaId: "classified-vr-sim",
        category: "xr",
        featured: true,
        year: "2023–2025",
        platform: "VR",
        kind: "vr",
        stack: ["Unity", "C#", "VR", "OpenXR", "Training Systems", "Architecture", "Deployment"],
        links: {},
        en: {
            title: "Classified VR Training Simulator",
            summary:
                "A classified VR simulator for combatant training, fielded across IDF training pipelines with more than 20,000 soldiers trained. Selected as an Outstanding Project by the Head of Military Intelligence.",
            body: [
                "Large-scale immersive training built for operational readiness, delivered as part of the Intelligence Corps simulation array.",
                "I owned the project end to end — requirements, architecture, Unity VR implementation and classroom deployment. It trained more than 15,000 soldiers in its first year and has since become a standard part of how combatants are prepared.",
            ],
            highlights: ["20,000+ soldiers trained", "Outstanding Project — Head of Military Intelligence", "End-to-end ownership: requirements to deployment"],
        },
        he: {
            title: "סימולטור VR מסווג",
            summary:
                "סימולטור VR מסווג להכשרת לוחמים, שהוטמע במערכי ההכשרה של צה״ל ושבו הוכשרו יותר מ־20,000 לוחמים. נבחר לפרויקט מצטיין של ראש אמ״ן.",
            body: [
                "מערכת אימון אימרסיבית בקנה מידה גדול למוכנות מבצעית, שפותחה כחלק ממערך הסימולציות של חיל המודיעין.",
                "הובלתי את הפרויקט מקצה לקצה — אפיון, ארכיטקטורה, פיתוח VR ב־Unity והטמעה בכיתות. בשנתו הראשונה הוכשרו בו יותר מ־15,000 חיילים, ומאז הוא חלק קבוע מהכשרת הלוחמים.",
            ],
            highlights: ["יותר מ־20,000 לוחמים הוכשרו", "פרויקט מצטיין של ראש אמ״ן", "אחריות מלאה מאפיון ועד הטמעה"],
        },
    },
    {
        slug: "plectrum-player",
        mediaId: "plectrum-player",
        category: "tools",
        featured: true,
        year: "2026",
        platform: "PWA · Web Bluetooth",
        kind: "shirt",
        stack: ["React 19", "TypeScript", "Vite", "PWA / Workbox", "Web Bluetooth", "Nordic UART", "Supabase", "Framer Motion", "Vitest"],
        links: { demo: "https://plectrum-ot.vercel.app/", source: "https://github.com/noamamram/PlectrumPlayer" },
        en: {
            title: "Plectrum Player",
            summary:
                "The control app for Plectrum's haptic wearables — a mobile-first PWA that discovers and drives several devices at once over Web Bluetooth, with pattern control, session recording and a built-in simulator.",
            body: [
                "Plectrum Player (Plectrum Control) connects phones and tablets directly to Plectrum's tactile wearables — Shirt, Sleeve, Beanie and Glove — with no native app install. It holds several GATT connections at once over the Nordic UART service and speaks Plectrum's compact 6-byte haptic command protocol.",
                "Operators control frequency (15 steps from 100 to 1000 Hz), intensity and duration, run pulse, wave and random patterns, or touch directly on the product image to trigger the matching actuator. Sessions can be recorded on a multi-track timeline and replayed, and an optional cloud sync (Supabase, magic-link sign-in, row-level security) keeps them across devices.",
                "A five-device simulator lets anyone explore the app without hardware, the \"Simon Feels\" tactile memory game turns the wearables into a playful exercise, and the PWA works offline once installed. Device settings such as hardware ID and the beanie's motion sensor are configurable from the app.",
            ],
            highlights: [
                "Multi-device Web Bluetooth (Nordic UART) with a 6-byte haptic protocol",
                "Frequency, intensity, duration and pattern control (pulse, wave, random)",
                "Touch-to-actuate control directly on product images",
                "Multi-track session recording with optional cloud sync",
                "Five-device simulator and the \"Simon Feels\" tactile game",
                "Installable, offline-capable PWA",
            ],
            demoNote: "Bluetooth control needs a Chromium browser over HTTPS; without a wearable, use the built-in simulator.",
        },
        he: {
            title: "Plectrum Player",
            summary:
                "אפליקציית השליטה במוצרי ה־haptics הלבישים של Plectrum — PWA בגישת mobile-first שמאתרת ומפעילה כמה מכשירים במקביל באמצעות Web Bluetooth, עם שליטה בדפוסי רטט, הקלטת סשנים וסימולטור מובנה.",
            body: [
                "Plectrum Player (Plectrum Control) מחברת טלפונים וטאבלטים ישירות למוצרים הלבישים של Plectrum — חולצה, שרוול, כובע וכפפה — ללא התקנת אפליקציה ייעודית. האפליקציה מחזיקה כמה חיבורי GATT במקביל דרך שירות Nordic UART, ומתקשרת בפרוטוקול הפקודות התמציתי של Plectrum, בן 6 בתים.",
                "המפעיל שולט בתדר (15 דרגות בין 100 ל־1000 הרץ), בעוצמה ובמשך, מפעיל דפוסי pulse, wave ו־random, או נוגע ישירות בתמונת המוצר כדי להפעיל את המפעיל (actuator) המתאים. ניתן להקליט סשנים על ציר זמן רב־ערוצי ולנגן אותם מחדש, וסנכרון ענן אופציונלי (Supabase, התחברות בקישור קסם ו־Row Level Security) שומר אותם בין מכשירים.",
                "סימולטור של חמישה מכשירים מאפשר להתנסות באפליקציה ללא חומרה, משחק הזיכרון המישושי \"Simon Feels\" הופך את המוצרים לתרגול חווייתי, וה־PWA פועלת גם במצב לא מקוון לאחר ההתקנה. הגדרות מכשיר, כמו מזהה החומרה וחיישן התנועה של הכובע, ניתנות לשינוי מתוך האפליקציה.",
            ],
            highlights: [
                "Web Bluetooth מרובה מכשירים (Nordic UART) עם פרוטוקול haptics בן 6 בתים",
                "שליטה בתדר, בעוצמה, במשך ובדפוסים (pulse, wave, random)",
                "הפעלה במגע ישירות על תמונת המוצר",
                "הקלטת סשנים רב־ערוצית עם סנכרון ענן אופציונלי",
                "סימולטור של חמישה מכשירים ומשחק \"Simon Feels\"",
                "PWA הניתנת להתקנה ופועלת גם ללא חיבור",
            ],
            demoNote: "שליטה ב־Bluetooth דורשת דפדפן מבוסס Chromium ב־HTTPS; ללא מוצר לביש אפשר להשתמש בסימולטור המובנה.",
        },
    },
    {
        slug: "iron-word",
        mediaId: "iron-word",
        category: "games",
        featured: true,
        year: "",
        platform: "PC",
        stack: ["Unity", "C#", "Educational Games", "Localization", "UI", "Game Design"],
        links: { play: "https://noamamram.itch.io/ironword", source: "https://github.com/noamamram/IronWord" },
        en: {
            title: "Iron Word",
            summary:
                "A touch-typing trainer framed as an Iron Dome defense game: every incoming missile is a letter, and typing the right key launches an interceptor.",
            body: [
                "An educational PC game developed during military service to raise touch-typing speed without looking at the keyboard.",
                "You play the Iron Dome: waves of incoming missiles each map to a letter in the active language. Press the matching key to launch an interceptor and destroy the missile. Difficulty ramps up with more missiles and faster typing, and multiple languages support progressive drills.",
            ],
            highlights: ["Playable in the browser on itch.io", "Multi-language typing drills", "Progressive difficulty"],
        },
        he: {
            title: "Iron Word",
            summary: "משחק ללימוד הקלדה עיוורת בהשראת כיפת ברזל: כל טיל הוא אות, והקשה על המקש הנכון משגרת מיירט.",
            body: [
                "משחק מחשב לימודי שפיתחתי במהלך השירות הצבאי, לשיפור מהירות ההקלדה העיוורת ללא הסתכלות על המקלדת.",
                "השחקן מגלם את כיפת ברזל: גלים של טילים מתקרבים, וכל אחד מהם ממופה לאות בשפה הפעילה. הקשה על המקש המתאים משגרת מיירט ומשמידה את הטיל. ככל שהמשחק מתקדם מופיעים יותר טילים ונדרשת הקלדה מהירה יותר, ותמיכה במספר שפות מאפשרת תרגול הדרגתי.",
            ],
            highlights: ["ניתן לשחק בדפדפן ב־itch.io", "תרגול הקלדה במספר שפות", "רמת קושי עולה בהדרגה"],
        },
    },
    {
        slug: "haptic-feedback",
        mediaId: "haptic-feedback",
        category: "xr",
        year: "2025",
        platform: "VR · Meta Quest",
        kind: "shirt",
        stack: ["Unity", "C#", "OpenXR", "Meta Quest", "Haptics SDK", "BLE", "XR Interaction Toolkit"],
        links: { source: "https://github.com/noamamram/Aptic-Feedback" },
        en: {
            title: "Haptic Feedback",
            summary:
                "A Plectrum VR demo: a dark-forest ranger survival game in which wearable haptics tell you where threats are when your eyes cannot.",
            body: [
                "You play a forest ranger in near-total darkness. Monkeys close in and throw branches, mushrooms and other objects. With the Plectrum haptic shirt you feel the vibration first — the darkness narrows your sight, so touch becomes the primary cue for where to look.",
                "Once you spot a monkey, grab a banana from the crate and throw it; the monkey eats and leaves. The longer you survive, the more monkeys arrive and the faster they throw. The demo runs on the custom Unity haptics SDK I developed for Plectrum.",
            ],
            highlights: ["Touch as the primary directional cue", "Built on Plectrum's Unity haptics SDK", "Meta Quest, OpenXR"],
        },
        he: {
            title: "Haptic Feedback",
            summary: "דמו VR של Plectrum: משחק הישרדות של שומר יער בחשכה, שבו מוצרי ה־haptics הלבישים מסמנים היכן נמצא האיום כשהעיניים אינן מספיקות.",
            body: [
                "השחקן מגלם שומר יער בחשכה כמעט מוחלטת. קופים מתקרבים ומשליכים ענפים, פטריות וחפצים נוספים. בעזרת חולצת ה־haptics של Plectrum מרגישים את הרטט לפני שרואים — החושך מצמצם את שדה הראייה, ולכן המגע הופך לרמז העיקרי לכיוון ההסתכלות.",
                "כשמזהים קוף, לוקחים בננה מהארגז וזורקים אליו; הקוף אוכל ומתרחק. ככל שההישרדות נמשכת, מגיעים יותר קופים והם זורקים מהר יותר. הדמו מבוסס על ה־SDK ל־haptics ב־Unity שפיתחתי עבור Plectrum.",
            ],
            highlights: ["מגע כרמז הכיוון העיקרי", "מבוסס על ה־SDK ל־haptics של Plectrum", "Meta Quest ו־OpenXR"],
        },
    },
    {
        slug: "vr-firing-ranges",
        mediaId: "vr-firing-ranges",
        category: "xr",
        year: "2023–2025",
        platform: "VR",
        kind: "rifle",
        stack: ["Unity", "C#", "VR", "XR Interaction", "Weapon Systems", "Training Systems"],
        links: {},
        en: {
            title: "VR Firing Ranges",
            summary: "VR shooting ranges with weapon handling, magazine and stoppage drills, and live target engagement for combatant training.",
            body: [
                "Immersive range environments focused on procedural weapon use: draw, reload, clear stoppages and engage targets under time pressure.",
                "Built to reinforce muscle memory and decision-making in controlled VR scenarios used in military training pipelines.",
            ],
            highlights: ["Weapon handling and stoppage drills", "Timed target engagement", "Used in military training pipelines"],
        },
        he: {
            title: "מטווחים ב־VR",
            summary: "מטווחי ירי במציאות מדומה עם תפעול נשק, תרגול החלפת מחסניות וטיפול במעצורים, וירי למטרות — לאימון לוחמים.",
            body: [
                "סביבות מטווח אימרסיביות המתמקדות בתפעול נשק: שליפה, טעינה, טיפול במעצורים וירי למטרות תחת לחץ זמן.",
                "נבנו לחיזוק זיכרון השריר וקבלת ההחלטות בתרחישי VR מבוקרים, המשמשים במערכי ההכשרה הצבאיים.",
            ],
            highlights: ["תפעול נשק וטיפול במעצורים", "ירי למטרות בזמן מוגבל", "בשימוש במערכי הכשרה צבאיים"],
        },
    },
    {
        slug: "word-detective",
        mediaId: "word-detective",
        category: "games",
        year: "",
        platform: "PC / Android",
        stack: ["Unity", "C#", "Android", "AI / LLM", "Claude API", "Speech", "Educational Games"],
        links: {},
        en: {
            title: "Word Detective",
            summary: "A 3D English-learning adventure with AI characters: a museum-heist mystery driven by spoken and written dialogue adapted to the player's level.",
            body: [
                "Built for a previous company as a 3D game for PC and Android. You play a detective investigating a museum theft in the United States.",
                "The characters are powered by AI through a server I wrote that communicates with the Claude API. The first character assesses your English level; the others ask story-driven questions at that level. Correct answers unlock clues and move the investigation forward, by voice or by text.",
            ],
            highlights: ["AI characters via a custom server and the Claude API", "Adaptive English level", "Speech and text interaction"],
        },
        he: {
            title: "בלש המילים",
            summary: "משחק הרפתקאות תלת־ממדי ללימוד אנגלית עם דמויות AI: תעלומת גניבה ממוזיאון, המונעת בדיאלוג קולי וכתוב המותאם לרמת השחקן.",
            body: [
                "משחק תלת־ממדי למחשב ולאנדרואיד שפיתחתי עבור חברה שעבדתי בה בעבר. השחקן מגלם בלש החוקר גניבה ממוזיאון בארצות הברית.",
                "הדמויות מופעלות באמצעות AI דרך שרת שכתבתי, המתקשר עם ה־API של Claude. הדמות הראשונה בודקת את רמת האנגלית, והדמויות הבאות שואלות שאלות המשולבות בעלילה ומותאמות לרמה. תשובות נכונות חושפות רמזים ומקדמות את החקירה — בדיבור או בכתב.",
            ],
            highlights: ["דמויות AI דרך שרת ייעודי ו־Claude API", "התאמה לרמת האנגלית", "אינטראקציה בדיבור ובכתב"],
        },
    },
    {
        slug: "space-cactus",
        mediaId: "space-cactus",
        category: "xr",
        year: "",
        platform: "VR",
        stack: ["Unity", "C#", "VR", "Clean Architecture", "Gameplay Systems"],
        links: { source: "https://github.com/noamamram/SpaceCactus" },
        en: {
            title: "Space Cactus",
            summary: "A VR home assignment: keep a cactus alive aboard a spacecraft by managing its temperature through day/night light cycles.",
            body: [
                "A Unity VR technical assignment built around clean architecture and gameplay systems. Your task is to keep the cactus alive aboard a spacecraft by controlling the cabin window across day and night cycles to regulate temperature.",
                "Completed successfully as a Unity Developer home assignment.",
            ],
        },
        he: {
            title: "Space Cactus",
            summary: "מטלת בית ב־VR: שמירה על קקטוס בחיים בחללית באמצעות ויסות הטמפרטורה במחזורי יום ולילה.",
            body: [
                "מטלה טכנית ב־Unity VR שנבנתה סביב ארכיטקטורה נקייה ומערכות משחק. המשימה היא לשמור על הקקטוס בחיים בחללית באמצעות שליטה בחלון התא במחזורי יום ולילה, לוויסות הטמפרטורה.",
                "המטלה הושלמה בהצלחה כמבחן בית למשרת Unity Developer.",
            ],
        },
    },
    {
        slug: "procedural-water",
        mediaId: "procedural-water",
        category: "tools",
        year: "",
        platform: "PC",
        stack: ["Unity", "C#", "Procedural Mesh", "Native DLL", "Shaders", "Physics"],
        links: { source: "https://github.com/noamamram/ProceduralWaterSurface" },
        en: {
            title: "Procedural Water Surface",
            summary: "Real-time interactive 3D water: procedural mesh generation with physics-based wave deformation and tunable parameters.",
            body: [
                "A desktop simulation home assignment: generate a procedural 3D water surface that reacts interactively, driven by a custom C# math and mesh DLL and wave deformation. Simulation parameters can be adjusted live.",
                "Completed successfully as a Unity Developer technical assignment.",
            ],
        },
        he: {
            title: "Procedural Water Surface",
            summary: "סימולציית מים תלת־ממדית בזמן אמת: יצירת mesh פרוצדורלית עם עיוות גלים מבוסס פיזיקה ופרמטרים הניתנים לכוונון.",
            body: [
                "מטלת בית לסימולציה במחשב: יצירת משטח מים תלת־ממדי פרוצדורלי המגיב באופן אינטראקטיבי, המבוסס על DLL ייעודי ב־C# לחישובים, ליצירת ה־mesh ולעיוות הגלים. ניתן לכוונן את פרמטרי הסימולציה בזמן אמת.",
                "המטלה הושלמה בהצלחה כמבחן טכני למשרת Unity Developer.",
            ],
        },
    },
    {
        slug: "waddle-in-2d",
        mediaId: "waddle-in-2d",
        category: "games",
        year: "",
        platform: "PC",
        stack: ["Unity", "C#", "2D", "Procedural Generation", "Platformer"],
        links: { source: "https://github.com/noamamram/WaddleIn2D" },
        en: {
            title: "WaddleIn 2D",
            summary: "A 2D Unity platformer: play a penguin, grab the key and reach the igloo. Every run builds a new level from rule-based procedural generation.",
            body: [
                "A home assignment for a Unity Developer role, completed in under a week. Collect the key, avoid enemies and reach the igloo.",
                "Levels are generated automatically from defined rules, so every run is different — effectively endless stages.",
            ],
        },
        he: {
            title: "WaddleIn 2D",
            summary: "משחק פלטפורמה דו־ממדי ב־Unity: פינגווין שצריך לאסוף מפתח ולהגיע לאיגלו. כל משחק בונה שלב חדש באמצעות יצירה פרוצדורלית מבוססת חוקים.",
            body: [
                "מטלת בית למשרת Unity Developer, שהושלמה בפחות משבוע. אוספים את המפתח, מתחמקים מאויבים ומגיעים לאיגלו.",
                "השלבים נוצרים אוטומטית לפי חוקים מוגדרים, כך שכל משחק שונה — מספר שלבים בלתי מוגבל למעשה.",
            ],
        },
    },
];

/**
 * Websites — same shape as PROJECTS (own /projects/:slug page, compact card on
 * the home page). `links.site` is the public production URL (VISIT SITE).
 */
export const WEB_SITES = [
    {
        slug: "plectrum-site",
        mediaId: "plectrum-site",
        category: "web",
        platform: "Web · Next.js",
        stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "three.js", "Vercel"],
        links: { site: "https://plectrum-site.vercel.app/", source: "https://github.com/noamamram/plectrumSite" },
        en: {
            title: "Plectrum Website",
            summary: "Marketing site for Plectrum's haptic wearables, with interactive 3D product prototypes and full English/Hebrew support.",
            body: [
                "A multi-page marketing site for Plectrum's haptic wearables. Each product is presented through an interactive 3D prototype rendered with three.js from Draco-compressed GLB models.",
                "Content is available in English and Hebrew with full right-to-left layout support, and every route has its own metadata for search and sharing. The site is built with Next.js and deployed on Vercel.",
            ],
            highlights: ["UX/UI design and development", "Interactive 3D product scenes (three.js, Draco-compressed GLB)", "Bilingual content and RTL layout", "SEO metadata and Vercel deployment"],
        },
        he: {
            title: "אתר Plectrum",
            summary: "אתר תדמית למוצרי ה־haptics הלבישים של Plectrum, עם אבות טיפוס תלת־ממדיים אינטראקטיביים ותמיכה מלאה בעברית ובאנגלית.",
            body: [
                "אתר תדמית רב־עמודי למוצרי ה־haptics הלבישים של Plectrum. כל מוצר מוצג באמצעות אב טיפוס תלת־ממדי אינטראקטיבי, המרונדר ב־three.js ממודלי GLB בדחיסת Draco.",
                "התוכן זמין בעברית ובאנגלית עם תמיכה מלאה בפריסה מימין לשמאל, ולכל עמוד metadata משלו לחיפוש ולשיתוף. האתר בנוי ב־Next.js ונפרס ב־Vercel.",
            ],
            highlights: ["אפיון UX/UI ופיתוח", "סצנות מוצר תלת־ממדיות (three.js, GLB בדחיסת Draco)", "תוכן דו־לשוני ופריסת RTL", "metadata ל־SEO ופריסה ב־Vercel"],
        },
    },
    {
        slug: "zivvv-cafe",
        mediaId: "zivvv-cafe",
        category: "web",
        platform: "Web · Next.js",
        stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "shadcn/ui", "Firebase Firestore", "Framer Motion"],
        links: { site: "https://zivvv-cafe.vercel.app/" },
        en: {
            title: "Zivvv Cafe",
            summary: "Menu and information site for a coffee cart in Shilat, with a live menu and an admin panel for the owner.",
            body: [
                "A menu and information site for Cafe Ziv, a coffee cart in Shilat: a live menu with dietary filters, a loyalty card, a gallery and opening hours.",
                "A password-protected admin panel lets the owner manage products, hours and images. Changes are stored in Firebase Firestore and appear on the site immediately, and uploaded images are compressed to WebP in the browser.",
            ],
            highlights: ["UX/UI design and development", "Admin CMS with live Firestore updates", "In-browser WebP compression for uploads", "Hebrew/English content and RTL layout"],
        },
        he: {
            title: "קפה זיו",
            summary: "אתר תפריט ומידע לעגלת קפה בשילת, עם תפריט חי וממשק ניהול לבעל העסק.",
            body: [
                "אתר תפריט ומידע לקפה זיו, עגלת קפה בשילת: תפריט חי עם מסנני תזונה, כרטיס מועדון, גלריה ושעות פעילות.",
                "ממשק ניהול מוגן בסיסמה מאפשר לבעל העסק לעדכן מוצרים, שעות ותמונות. השינויים נשמרים ב־Firebase Firestore ומופיעים באתר מיד, ותמונות שמועלות נדחסות ל־WebP בדפדפן.",
            ],
            highlights: ["אפיון UX/UI ופיתוח", "ממשק ניהול תוכן עם עדכון חי מ־Firestore", "דחיסת תמונות ל־WebP בדפדפן בעת העלאה", "תוכן בעברית ובאנגלית ופריסת RTL"],
        },
    },
];

/** Every item that has its own /projects/:slug page. */
export const ALL_PROJECTS = [...PROJECTS, ...WEB_SITES];

export function getProject(slug) {
    return ALL_PROJECTS.find((p) => p.slug === slug) || null;
}
