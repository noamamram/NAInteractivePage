/**
 * Copies the self-hosted web fonts (SIL Open Font License) from @fontsource
 * dev dependencies into public/fonts. Run: npm run fonts
 */
import fs from "node:fs";
import path from "node:path";

const OUT = "public/fonts";
const FILES = {
    "space-mono": ["space-mono-latin-400-normal.woff2", "space-mono-latin-700-normal.woff2"],
    "ibm-plex-sans": ["ibm-plex-sans-latin-400-normal.woff2", "ibm-plex-sans-latin-500-normal.woff2", "ibm-plex-sans-latin-600-normal.woff2"],
    "ibm-plex-sans-hebrew": [
        "ibm-plex-sans-hebrew-hebrew-400-normal.woff2",
        "ibm-plex-sans-hebrew-hebrew-500-normal.woff2",
        "ibm-plex-sans-hebrew-hebrew-600-normal.woff2",
    ],
};

fs.mkdirSync(OUT, { recursive: true });
for (const [pkg, files] of Object.entries(FILES)) {
    const dir = path.join("node_modules/@fontsource", pkg);
    for (const f of files) fs.copyFileSync(path.join(dir, "files", f), path.join(OUT, f));
    fs.copyFileSync(path.join(dir, "LICENSE"), path.join(OUT, `${pkg}.LICENSE.txt`));
}
console.log("✓ fonts copied to", OUT);
