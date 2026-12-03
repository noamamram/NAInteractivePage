// Content & link integrity checks. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { PROJECTS, WEB_SITES, ALL_PROJECTS, CATEGORIES } from "../src/data/projects.js";
import { MEDIA } from "../src/data/media.generated.js";
import { translations, CONTACT_LINK_HREFS } from "../src/i18n/translations.js";

const keysOf = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([k, v]) =>
        v && typeof v === "object" && !Array.isArray(v) ? keysOf(v, `${prefix}${k}.`) : [`${prefix}${k}`]
    );

test("English and Hebrew UI strings have identical keys", () => {
    assert.deepEqual(keysOf(translations.he).sort(), keysOf(translations.en).sort());
});

test("project and site slugs are unique, URL-safe and categorised", () => {
    const slugs = ALL_PROJECTS.map((p) => p.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const p of PROJECTS) {
        assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, p.slug);
        assert.ok(CATEGORIES.includes(p.category) && p.category !== "all", `${p.slug} category`);
    }
    for (const s of WEB_SITES) {
        assert.match(s.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, s.slug);
        assert.equal(s.category, "web");
        assert.match(s.links.site, /^https:\/\//, `${s.slug} has a public site URL`);
    }
});

test("every project and site is fully bilingual", () => {
    for (const item of [...PROJECTS, ...WEB_SITES]) {
        for (const lang of ["en", "he"]) {
            const c = item[lang];
            assert.ok(c?.title && c?.summary, `${item.slug} ${lang} title/summary`);
            assert.ok(Array.isArray(c.body) && c.body.length, `${item.slug} ${lang} body`);
            if (c.highlights) assert.equal(c.highlights.length, item.en.highlights.length, `${item.slug} highlight parity`);
        }
    }
});

test("Hebrew copy uses the agreed spelling and punctuation", () => {
    const he = JSON.stringify([translations.he, PROJECTS.map((p) => p.he), WEB_SITES.map((s) => s.he)]);
    assert.ok(!he.includes("איפיון"), "use אפיון, not איפיון");
    assert.ok(!he.includes("אינטרקטיב"), "use אינטראקטיבי");
    assert.ok(!/ [,.:;](?=\s|$)/.test(he.replace(/\\n/g, " ")), "no space before punctuation");
    assert.ok(!JSON.stringify([translations, PROJECTS]).includes("Aaptic"), "Haptic, not Aaptic");
});

test("external links are https, safe and never a Vercel dashboard", () => {
    const urls = [
        ...ALL_PROJECTS.flatMap((p) => Object.values(p.links)),
        ...CONTACT_LINK_HREFS.map((c) => c.href).filter((h) => h.startsWith("http")),
    ];
    for (const u of urls) {
        assert.match(u, /^https:\/\//, u);
        assert.ok(!u.includes("vercel.com/"), `dashboard link leaked: ${u}`);
    }
    for (const p of ALL_PROJECTS) {
        for (const key of ["play", "demo", "site"]) {
            if (p.links[key]) assert.ok(!p.links[key].includes("github.com"), `${p.slug}: GitHub is not a ${key} link`);
        }
        if (p.links.source) assert.match(p.links.source, /^https:\/\/github\.com\/noamamram\/[\w-]+$/, `${p.slug} source`);
    }
});

test("Iron Word stays playable", () => {
    const iw = PROJECTS.find((p) => p.slug === "iron-word");
    assert.equal(iw.links.play, "https://noamamram.itch.io/ironword");
});

test("all referenced media files exist with dimensions", () => {
    for (const item of [...PROJECTS, ...WEB_SITES]) {
        const m = MEDIA[item.mediaId];
        assert.ok(m?.cover, `${item.mediaId} has a cover`);
        for (const it of [m.cover, ...m.items]) {
            assert.ok(it.width > 0 && it.height > 0, `${it.src} dimensions`);
            assert.ok(fs.existsSync(path.join("public", decodeURI(it.src))), `${it.src} exists`);
            if (it.poster) assert.ok(fs.existsSync(path.join("public", it.poster)), `${it.poster} exists`);
        }
    }
});

test("build output: prerendered project pages, sitemap and 404 (after npm run build)", { skip: !fs.existsSync("dist/index.html") }, () => {
    const sitemap = fs.readFileSync("dist/sitemap.xml", "utf8");
    assert.ok(fs.existsSync("dist/404.html"));
    for (const p of ALL_PROJECTS) {
        const html = fs.readFileSync(`dist/projects/${p.slug}/index.html`, "utf8");
        const url = `https://na-interactive-page.vercel.app/projects/${p.slug}`;
        assert.ok(html.includes(`<link rel="canonical" href="${url}" />`), `${p.slug} canonical`);
        assert.ok(html.includes(`<meta property="og:url" content="${url}" />`), `${p.slug} og:url`);
        assert.ok(sitemap.includes(`<loc>${url}</loc>`), `${p.slug} in sitemap`);
    }
});
