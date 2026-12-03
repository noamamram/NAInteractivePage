/**
 * Generates share / app icons from the existing NA logo (public/logo.png):
 *   public/og-image.png         1200×630 Open Graph / Twitter card
 *   public/apple-touch-icon.png 180×180
 *   public/icon-192.png, icon-512.png (manifest)
 *   public/favicon.png          64×64 + favicon-32.png 32×32 (transparent)
 * Run: npm run brand
 */
import fs from "node:fs";
import sharp from "sharp";

const BG = "#0a0e14";
const LOGO = "public/logo.png";
const logoSrc = fs.readFileSync(LOGO);

async function squareIcon(size, out, pad = 0.14) {
    const inner = Math.round(size * (1 - pad * 2));
    const logo = await sharp(logoSrc).resize({ width: inner, height: inner, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
        .composite([{ input: logo, gravity: "center", blend: "screen" }])
        .png({ compressionLevel: 9 })
        .toFile(out);
}

/** Browser-tab favicon: the logo alone on a transparent background (no tile). */
async function transparentIcon(size, out) {
    await sharp(logoSrc)
        .resize({ width: size, height: size, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png({ compressionLevel: 9 })
        .toFile(out);
}

async function ogImage() {
    const W = 1200;
    const H = 630;
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#1e88e5" stroke-opacity="0.09" stroke-width="1"/>
    </pattern>
    <radialGradient id="v" cx="0.3" cy="0.5" r="0.8">
      <stop offset="0" stop-color="#0d2847" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${BG}" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="${BG}"/>
  <rect width="100%" height="100%" fill="url(#v)"/>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <g fill="none" stroke="#4fc3f7" stroke-width="2">
    <path d="M28 60V28h32"/><path d="M${W - 60} 28h32v32"/><path d="M28 ${H - 60}v32h32"/><path d="M${W - 60} ${H - 28}h32v-32"/>
  </g>
  <text x="470" y="176" font-family="Consolas, 'Courier New', monospace" font-size="22" letter-spacing="5" fill="#ff8c42">// NA_INTERACTIVE</text>
  <text x="466" y="282" font-family="Consolas, 'Courier New', monospace" font-weight="700" font-size="92" fill="#e8edf5">NOAM</text>
  <text x="466" y="372" font-family="Consolas, 'Courier New', monospace" font-weight="700" font-size="92" fill="#ff6b35">AMRAM<tspan fill="#1e88e5">_</tspan></text>
  <text x="470" y="446" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="29" fill="#e8edf5">Unity Developer | XR &amp; Interactive Systems</text>
  <text x="470" y="486" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="29" fill="#e8edf5">System Design &amp; 3D | AI Integration</text>
  <text x="470" y="548" font-family="Consolas, 'Courier New', monospace" font-size="20" fill="#5aa9f0">na-interactive-page.vercel.app</text>
  <rect x="80" y="${H / 2 - 160}" width="320" height="320" fill="none" stroke="#1e88e5" stroke-opacity="0.35"/>
</svg>`;
    const logo = await sharp(logoSrc).resize({ width: 290, height: 290, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
    await sharp(Buffer.from(svg))
        .composite([{ input: logo, left: 95, top: Math.round(H / 2 - 145), blend: "screen" }])
        .png({ compressionLevel: 9 })
        .toFile("public/og-image.png");
}

await ogImage();
await squareIcon(180, "public/apple-touch-icon.png");
await squareIcon(192, "public/icon-192.png");
await squareIcon(512, "public/icon-512.png");
await transparentIcon(64, "public/favicon.png");
await transparentIcon(32, "public/favicon-32.png");
console.log("✓ brand assets written");
