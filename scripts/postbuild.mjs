/**
 * Post-build SEO step (runs after `vite build`):
 *  - dist/projects/<slug>/index.html — the SPA shell with that project's own
 *    <title>, description, canonical, Open Graph / Twitter tags and JSON-LD,
 *    so shared links unfurl correctly even for crawlers that don't run JS.
 *  - dist/404.html — SPA shell (unknown URLs render the in-app "not found").
 *  - dist/sitemap.xml
 */
import fs from "node:fs";
import path from "node:path";
import { ALL_PROJECTS } from "../src/data/projects.js";
import { MEDIA } from "../src/data/media.generated.js";

const SITE = "https://na-interactive-page.vercel.app";
const DIST = "dist";
const shell = fs.readFileSync(path.join(DIST, "index.html"), "utf8");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function setTag(html, re, replacement) {
    if (!re.test(html)) throw new Error(`postbuild: pattern not found ${re}`);
    return html.replace(re, replacement);
}

function pageFor(p) {
    const url = `${SITE}/projects/${p.slug}`;
    const title = `${p.en.title} — Noam Amram | NA Interactive`;
    const desc = p.en.summary;
    const cover = MEDIA[p.mediaId]?.cover;
    const image = cover ? `${SITE}${cover.src}` : `${SITE}/og-image.png`;
    let html = shell;
    html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    html = setTag(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(desc)}" />`);
    html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
    html = setTag(html, /<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="article" />`);
    html = setTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`);
    html = setTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(desc)}" />`);
    html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
    html = setTag(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`);
    if (cover) {
        html = setTag(html, /<meta property="og:image:width" content="[^"]*" \/>/, `<meta property="og:image:width" content="${cover.width}" />`);
        html = setTag(html, /<meta property="og:image:height" content="[^"]*" \/>/, `<meta property="og:image:height" content="${cover.height}" />`);
        html = setTag(html, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${esc(p.en.title)}" />`);
    }
    html = setTag(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(title)}" />`);
    html = setTag(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(desc)}" />`);
    html = setTag(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`);

    const ld = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: p.en.title,
        alternateName: p.he.title !== p.en.title ? p.he.title : undefined,
        description: desc,
        url,
        image,
        keywords: p.stack.join(", "),
        author: { "@id": `${SITE}/#person` },
        ...(p.links.play || p.links.demo || p.links.site ? { sameAs: [p.links.play || p.links.demo || p.links.site] } : {}),
    };
    html = html.replace("</head>", `    <script type="application/ld+json">${JSON.stringify(ld)}</script>\n  </head>`);
    return html;
}

for (const p of ALL_PROJECTS) {
    const dir = path.join(DIST, "projects", p.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), pageFor(p));
}

fs.writeFileSync(path.join(DIST, "404.html"), shell);

const today = new Date().toISOString().slice(0, 10);
const urls = [`${SITE}/`, ...ALL_PROJECTS.map((p) => `${SITE}/projects/${p.slug}`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemap);
console.log(`✓ postbuild: ${ALL_PROJECTS.length} project pages, 404.html, sitemap.xml (${urls.length} URLs)`);
