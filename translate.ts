/**
 * Automatic Indonesian -> English translation for multilingual CMS fields,
 * fully offline: no API key, no external translation service.
 *
 * The admin only writes Indonesian ({ id }); whenever a row is saved, every
 * { id, en } object inside it gets `en` regenerated from `id` here, so the
 * language switch on the site always has an English version.
 *
 * Engine: transformers.js running the Helsinki-NLP "opus-mt-id-en" model
 * (quantized, ~100MB) on the server. The model is downloaded once into
 * ./models on first use and then loaded from disk. If translation fails, the
 * previous English is kept (or the Indonesian when there is none) and the next
 * save tries again.
 */
import path from "path";

type Translator = (text: string) => Promise<Array<{ translation_text: string }>>;

const MODEL = "Xenova/opus-mt-id-en";
const cache = new Map<string, string>();
let translatorPromise: Promise<Translator> | null = null;

function getTranslator(): Promise<Translator> {
  if (!translatorPromise) {
    translatorPromise = (async () => {
      const { pipeline, env } = await import("@huggingface/transformers");
      env.cacheDir = path.join(process.cwd(), "models");
      const t0 = Date.now();
      const pipe: any = await pipeline("translation", MODEL, { dtype: "q8" });
      console.log(`[translate] model ${MODEL} siap (${Date.now() - t0} ms)`);
      return (text: string) => pipe(text);
    })().catch((err) => {
      translatorPromise = null; // let the next call try again
      throw err;
    });
  }
  return translatorPromise;
}

/** Starts loading the model in the background so the first admin save isn't slow. */
export function warmUpTranslator() {
  getTranslator().catch((err) => console.warn("[translate] model belum bisa dimuat:", err?.message || err));
}

// Common Indonesian words. Text without any of them (e.g. "Full-Stack Web Developer")
// is most likely already English or a name, and is kept as is.
const ID_WORDS = new Set(
  `yang dan di ke dari untuk dengan saya kami kita adalah pada ini itu sebagai dalam tidak akan atau juga
  sudah telah bisa dapat oleh para seorang sebuah tersedia membangun mengembangkan membuat memimpin
  berfokus fokus pembuatan pengembangan aplikasi tim proyek berbasis menggunakan sistem halo hai
  tahun bulan sekarang saat selama berkomitmen bersih tinggi rendah baik baru lama kerja pekerjaan
  pengalaman pendidikan keahlian sertifikat kursus magang lulusan mahasiswa universitas sekolah
  ilmu dasar data belajar hingga performa mengoptimalkan responsif beranggotakan orang mempelajari meningkatkan mengelola memelihara mengintegrasikan merancang
  desain antarmuka pengguna kolaborasi hubungi kontak tentang narasi motto bahasa`.split(/\s+/)
);

// Language names, used when the text is only a list of languages ("Indonesia, Inggris").
const LANGUAGE_NAMES: Record<string, string> = {
  indonesia: "Indonesian",
  "bahasa indonesia": "Indonesian",
  inggris: "English",
  "bahasa inggris": "English",
  jawa: "Javanese",
  sunda: "Sundanese",
  batak: "Batak",
  nias: "Nias",
  melayu: "Malay",
  jepang: "Japanese",
  korea: "Korean",
  mandarin: "Mandarin",
  arab: "Arabic",
  jerman: "German",
  prancis: "French",
  belanda: "Dutch",
  spanyol: "Spanish",
};

function languageList(text: string): string | null {
  const items = text
    .split(/\s*,\s*|\s+(?:dan|&)\s+/i)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!items.length || !items.every((s) => s in LANGUAGE_NAMES)) return null;
  return items.map((s) => LANGUAGE_NAMES[s]).join(", ");
}

const looksIndonesian = (text: string) => (text.toLowerCase().match(/[a-z]+/g) || []).some((w) => ID_WORDS.has(w));

/** Splits a line into sentences so each model call stays short. */
// A sentence ends at . ! ? followed by whitespace or the end, so "Node.js" stays whole.
const sentences = (line: string) => line.match(/.+?(?:[.!?]+(?=\s|$)|$)\s*/g) || [line];

// Product names the model tends to split or rename.
const TERM_FIXES: Array<[RegExp, string]> = [
  [/\bFire ?Base\b/gi, "Firebase"],
  [/\bthe CSS tailwind\b/gi, "Tailwind CSS"],
  [/\bCSS tailwind\b/gi, "Tailwind CSS"],
  [/\b(?:Node\. ?js|No\.js)\b/gi, "Node.js"],
  [/\bautenations?\b/gi, "authentication"],
  [/\baut(?:h)?entic?i?ations?\b/gi, "authentication"],
  [/\bin a central way\b/gi, "centrally"],
  [/\bBerkomitment(?: on)?\b/g, "Committed to"],
  [/\b(\w+)-man team\b/gi, "$1-person team"],
  [/^(\w+) Narration$/, "$1's Story"],
];
const fixTerms = (t: string) => TERM_FIXES.reduce((acc, [re, to]) => acc.replace(re, to), t);

// English loanwords inside Indonesian text that the model garbles ("insight" -> "a scan");
// swapped for the Indonesian word first, which it translates well.
const LOANWORDS: Array<[RegExp, string]> = [
  [/\binsights?\b/gi, "wawasan"],
  [/\bloading page\b/gi, "pemuatan halaman"],
];

// Product names and English feature names the model mangles ("KroomSpace" -> "Kroom Shannon",
// "AI Analysis" -> "Al-Dictional"): a CamelCase word, or an acronym plus the capitalized words
// after it. They are swapped for placeholders the model copies as is, then put back.
const PROTECTED = /\b(?:[A-Z]{2,}[a-z]*(?:\s+[A-Z][a-z]+)*|[A-Z]?[a-z]+[A-Z][A-Za-z]*)\b/g;
const placeholder = (i: number) => "ZQ" + String.fromCharCode(65 + i);

async function translateSentence(core: string, tr: Translator): Promise<string> {
  const src = LOANWORDS.reduce((acc, [re, to]) => acc.replace(re, to), core);
  const terms: string[] = [];
  const masked = src.replace(PROTECTED, (m) => {
    let i = terms.indexOf(m);
    if (i < 0) i = terms.push(m) - 1;
    return i < 26 ? placeholder(i) : m;
  });
  if (terms.length) {
    const [res] = await tr(masked);
    let out = res?.translation_text ?? "";
    // Only trust the masked run when every placeholder came back.
    if (terms.every((_, i) => new RegExp(`\\b${placeholder(i)}\\b`, "i").test(out))) {
      terms.forEach((t, i) => (out = out.replace(new RegExp(`\\b${placeholder(i)}\\b`, "gi"), t)));
      return fixTerms(out);
    }
  }
  const [res] = await tr(src);
  return fixTerms(res?.translation_text ?? core);
}

// The caller already decided the whole text is Indonesian, so every sentence is translated.
async function translateLine(line: string, tr: Translator): Promise<string> {
  if (!line.trim() || !/[A-Za-z]/.test(line)) return line;
  const out: string[] = [];
  for (const s of sentences(line)) {
    const lead = s.match(/^\s*/)![0];
    const trail = s.match(/\s*$/)![0];
    const core = s.trim();
    if (!core || !/[A-Za-z]{2}/.test(core)) {
      out.push(s);
      continue;
    }
    out.push(lead + (await translateSentence(core, tr)) + trail);
  }
  return out.join("");
}

/** Translates Indonesian text to English (cached). Returns null when translation failed. */
export async function translateToEn(text: string): Promise<string | null> {
  const src = text ?? "";
  if (!src.trim()) return src;
  const hit = cache.get(src);
  if (hit !== undefined) return hit;

  const langs = languageList(src);
  if (langs) {
    cache.set(src, langs);
    return langs;
  }
  if (!looksIndonesian(src)) {
    cache.set(src, src);
    return src;
  }

  try {
    const tr = await getTranslator();
    const out: string[] = [];
    for (const line of src.split("\n")) out.push(await translateLine(line, tr));
    const result = out.join("\n");
    cache.set(src, result);
    return result;
  } catch (err: any) {
    console.warn("[translate] gagal:", err?.message || err);
    return null;
  }
}

/** True for a { id, en } object (and nothing else), the shape of MultilingualText. */
function isMultilingual(v: any): v is { id: string; en?: string } {
  if (!v || typeof v !== "object" || Array.isArray(v) || typeof v.id !== "string") return false;
  return Object.keys(v).every((k) => k === "id" || k === "en");
}

/**
 * Walks any value and fills `en` of every { id, en } object from its `id`.
 * Mutates in place; returns the number of fields translated.
 */
export async function translateDeep(value: any): Promise<number> {
  if (!value || typeof value !== "object") return 0;
  if (isMultilingual(value)) {
    // No Indonesian text: keep whatever English there is (older English-only content).
    if (!value.id.trim()) return 0;
    const en = await translateToEn(value.id);
    // On failure keep the previous English (or fall back to the Indonesian); the next save retries.
    value.en = en ?? (value.en || value.id);
    return en === null ? 0 : 1;
  }
  let n = 0;
  for (const child of Array.isArray(value) ? value : Object.values(value)) n += await translateDeep(child);
  return n;
}
