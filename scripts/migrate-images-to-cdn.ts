/**
 * Moves every image the portfolio references into the CDN and rewrites the
 * URLs stored in MySQL.
 *
 *   npm run cdn:migrate            -> preview only, changes nothing
 *   npm run cdn:migrate -- --apply -> upload and update the database
 *
 * Covered: local files under /uploads/... and external image links
 * (e.g. Unsplash) in any image-like field of every table. A link whose response
 * is not an image (for example a page URL typed into an image field) is skipped.
 * The same source URL is uploaded only once.
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { initDatabase, loadDB, saveDB } from "../db";
import { isCdnEnabled, isCdnUrl, uploadToCdn } from "../cdn";

const APPLY = process.argv.includes("--apply");
const IMAGE_KEY = /(image|photo|icon|avatar|logo|gallery|cover|thumb|banner|picture)/i;
const EXT_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

const done = new Map<string, string>(); // source URL -> CDN URL
const skipped: string[] = [];
let found = 0;

async function readSource(url: string): Promise<{ buffer: Buffer; mime: string; name: string } | null> {
  if (url.startsWith("/uploads/")) {
    const file = path.join(process.cwd(), "public", decodeURIComponent(url.split("?")[0]));
    if (!fs.existsSync(file)) return null;
    const ext = path.extname(file).toLowerCase();
    return { buffer: fs.readFileSync(file), mime: EXT_MIME[ext] || "application/octet-stream", name: path.basename(file) };
  }
  const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30_000) });
  const mime = (res.headers.get("content-type") || "").split(";")[0].trim();
  if (!res.ok || !mime.startsWith("image/")) return null;
  const ext = Object.entries(EXT_MIME).find(([, m]) => m === mime)?.[0] || "";
  const base = path.basename(new URL(url).pathname).replace(/[^A-Za-z0-9._-]/g, "") || "image";
  return { buffer: Buffer.from(await res.arrayBuffer()), mime, name: path.extname(base) ? base : base + ext };
}

function isCandidate(url: string) {
  return (url.startsWith("/uploads/") || /^https?:\/\//i.test(url)) && !isCdnUrl(url);
}

async function migrateUrl(url: string): Promise<string> {
  found++;
  if (done.has(url)) return done.get(url)!;
  if (!APPLY) {
    console.log("  akan dipindah:", url);
    done.set(url, url);
    return url;
  }
  try {
    const src = await readSource(url);
    if (!src) {
      skipped.push(`${url} (bukan gambar / tidak ditemukan)`);
      done.set(url, url);
      return url;
    }
    const cdnUrl = await uploadToCdn(src.buffer, src.name, src.mime);
    console.log("  ✓", url, "->", cdnUrl);
    done.set(url, cdnUrl);
    return cdnUrl;
  } catch (err: any) {
    skipped.push(`${url} (${err.message})`);
    done.set(url, url);
    return url;
  }
}

/** Walks any JSON value; strings under an image-like key are migrated. */
async function walk(value: any, imageContext: boolean): Promise<any> {
  if (typeof value === "string") {
    return imageContext && isCandidate(value) ? migrateUrl(value) : value;
  }
  if (Array.isArray(value)) {
    const out = [];
    for (const v of value) out.push(await walk(v, imageContext));
    return out;
  }
  if (value && typeof value === "object") {
    const out: any = {};
    for (const [k, v] of Object.entries(value)) out[k] = await walk(v, imageContext || IMAGE_KEY.test(k));
    return out;
  }
  return value;
}

async function main() {
  if (!isCdnEnabled()) {
    console.error("Isi CDN_API_URL dan CDN_API_KEY di .env terlebih dahulu.");
    process.exit(1);
  }
  await initDatabase();
  const data = await loadDB();
  console.log(APPLY ? "Memindahkan gambar ke CDN..." : "Pratinjau (tanpa perubahan). Jalankan dengan --apply untuk eksekusi.");

  for (const key of Object.keys(data.profileSettings)) {
    data.profileSettings[key] = await walk(data.profileSettings[key], IMAGE_KEY.test(key));
  }
  for (const key of ["skills", "experiences", "educations", "certifications", "projects", "customSections"] as const) {
    data[key] = await walk(data[key], false);
  }

  if (APPLY) await saveDB(data);
  const moved = [...done.entries()].filter(([a, b]) => a !== b).length;
  console.log(`\nDitemukan ${found} referensi gambar (${done.size} unik).`);
  if (APPLY) console.log(`Dipindah ke CDN: ${moved}. Database diperbarui.`);
  if (skipped.length) console.log("Dilewati:\n  " + skipped.join("\n  "));
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
