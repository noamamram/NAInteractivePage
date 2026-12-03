/**
 * Builds web-optimized project media from the raw sources in media-src/.
 *
 *   media-src/projects/<project-id>/*  →  public/media/projects/<project-id>/*
 *
 * Images → responsive WebP (800w + 1600w) with recorded dimensions.
 * Videos → H.264 MP4 (max 1280w, faststart) + WebP poster. Needs an ffmpeg
 *          binary: set FFMPEG_PATH, or have `ffmpeg` on PATH. Without one,
 *          videos that were already built are kept and new ones are skipped.
 *
 * Writes the manifest to src/data/media.generated.js. Outputs are committed,
 * so a normal `npm run build` (and Vercel) never needs sharp or ffmpeg.
 *
 *   npm run media            # incremental
 *   npm run media -- --force # rebuild everything
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import sharp from "sharp";

const SRC_ROOT = "media-src/projects";
const OUT_ROOT = "public/media/projects";
const MANIFEST = "src/data/media.generated.js";
const FORCE = process.argv.includes("--force");

/** Optional explicit cover per project (source file name). Defaults to the first image. */
const COVER_OVERRIDES = {};

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov", ".m4v"]);
const IMAGE_WIDTHS = [800, 1600];

const ffmpeg = process.env.FFMPEG_PATH || "ffmpeg";
const hasFfmpeg = spawnSync(ffmpeg, ["-version"], { stdio: "ignore" }).status === 0;
if (!hasFfmpeg) console.warn("! ffmpeg not found — existing video outputs are kept, new videos are skipped.");

const fresh = (out, src) => !FORCE && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;

async function buildImage(srcFile, outDir, base) {
    const meta = await sharp(srcFile).metadata();
    const width = meta.width;
    const height = meta.height;
    const variants = [];
    for (const w of IMAGE_WIDTHS) {
        const targetW = Math.min(w, width);
        const name = `${base}-w${w}.webp`;
        const out = path.join(outDir, name);
        if (!fresh(out, srcFile)) {
            await sharp(srcFile).resize({ width: targetW, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(out);
        }
        variants.push({ name, w: targetW });
        if (targetW === width) break;
    }
    const largest = variants[variants.length - 1];
    return {
        type: "image",
        variants,
        width: largest.w,
        height: Math.round((largest.w / width) * height),
    };
}

function probeVideo(file) {
    // ffmpeg prints stream info to stderr; parse "1920x1080" from the video stream line.
    const res = spawnSync(ffmpeg, ["-hide_banner", "-i", file], { encoding: "utf8" });
    const m = /Video:.*?(\d{2,5})x(\d{2,5})/.exec(res.stderr || "");
    return m ? { width: +m[1], height: +m[2] } : null;
}

async function buildVideo(srcFile, outDir, base) {
    const name = `${base}.mp4`;
    const poster = `${base}-poster.webp`;
    const out = path.join(outDir, name);
    const posterOut = path.join(outDir, poster);
    if (!hasFfmpeg) {
        if (!fs.existsSync(out)) return null;
    } else if (!fresh(out, srcFile)) {
        console.log(`  encoding ${path.basename(srcFile)} …`);
        execFileSync(ffmpeg, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-i", srcFile,
            "-vf", "scale='min(1280,iw)':-2,fps=30",
            "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p",
            "-profile:v", "high", "-movflags", "+faststart",
            "-c:a", "aac", "-b:a", "96k", "-ac", "2",
            out,
        ]);
    }
    if (hasFfmpeg && !fresh(posterOut, srcFile)) {
        const tmp = path.join(outDir, `${base}-poster.png`);
        execFileSync(ffmpeg, ["-y", "-hide_banner", "-loglevel", "error", "-ss", "1", "-i", out, "-frames:v", "1", tmp]);
        await sharp(tmp).webp({ quality: 74 }).toFile(posterOut);
        fs.rmSync(tmp);
    }
    const dims = (hasFfmpeg && probeVideo(out)) || (fs.existsSync(posterOut) ? await sharp(posterOut).metadata() : { width: 1280, height: 720 });
    return { type: "video", name, poster: fs.existsSync(posterOut) ? poster : null, width: dims.width, height: dims.height };
}

const manifest = {};
const ids = fs.readdirSync(SRC_ROOT).filter((d) => fs.statSync(path.join(SRC_ROOT, d)).isDirectory()).sort();

for (const id of ids) {
    const srcDir = path.join(SRC_ROOT, id);
    const outDir = path.join(OUT_ROOT, id);
    fs.mkdirSync(outDir, { recursive: true });
    const files = fs.readdirSync(srcDir).filter((f) => !f.startsWith(".") && f !== "desktop.ini").sort();
    console.log(`▸ ${id} (${files.length} files)`);

    const images = [];
    const videos = [];
    let i = 0;
    for (const file of files) {
        const ext = path.extname(file).toLowerCase();
        const srcFile = path.join(srcDir, file);
        const base = String(++i).padStart(2, "0");
        if (IMAGE_EXT.has(ext)) images.push({ file, ...(await buildImage(srcFile, outDir, base)) });
        else if (VIDEO_EXT.has(ext)) {
            const v = await buildVideo(srcFile, outDir, base);
            if (v) videos.push({ file, ...v });
        }
    }

    const url = (name) => `/media/projects/${id}/${name}`;
    const toItem = (it) =>
        it.type === "image"
            ? {
                  type: "image",
                  src: url(it.variants[it.variants.length - 1].name),
                  srcSet: it.variants.map((v) => `${url(v.name)} ${v.w}w`).join(", "),
                  width: it.width,
                  height: it.height,
              }
            : { type: "video", src: url(it.name), poster: it.poster ? url(it.poster) : null, width: it.width, height: it.height };

    const coverSrc = images.find((im) => im.file === COVER_OVERRIDES[id]) || images[0];
    manifest[id] = {
        cover: coverSrc ? toItem(coverSrc) : null,
        items: [...videos, ...images].map(toItem),
    };
}

const body = `/* Auto-generated by scripts/build-media.mjs — do not edit by hand. */
export const MEDIA = ${JSON.stringify(manifest, null, 4)};
`;
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, body, "utf8");
console.log(`✓ wrote ${MANIFEST}`);
