// Home (collage intro) section, loaded eagerly as the first screen.
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Calendar,
  Github,
  GraduationCap,
  Instagram,
  Linkedin,
  Lock,
  Mail,
  MessageSquare,
  Send,
  Trophy,
} from "lucide-react";
import { convertDriveToDirectImage, getSkillIconUrl } from "../AboutPhotoCarousel";
import type { Certification, Education, Experience, ProfileSettings, Project, Skill } from "../../types";
import { certCategoryLabel } from "../../types";
import {
  Lang,
  tv,
  L,
  SocialKind,
  SOCIAL_BASE,
  socialUrl,
  socialLinks,
  SECTION,
  CARD,
  GRADIENT_TEXT,
  OUTLINE,
  TONES,
  GLASS,
  SoftDecor,
  SectionTitle,
  fmtMonth,
  CardHeading,
  CollageCard,
  OpenHint,
  contactHandle,
} from "./shared";

// ---------------------------------------------------------------- HOME (collage intro)

/**
 * Smooth closed blob in a 100x100 box: `radii` are distances from the centre at
 * evenly spaced angles, joined with Catmull-Rom curves. Every shape built with the
 * same number of radii has the same path commands, so motion can morph between them.
 */
function blobPath(radii: number[], cx = 50, cy = 50): string {
  const n = radii.length;
  const pts = radii.map((r, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const f = (v: number) => v.toFixed(2);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + "Z";
}

/**
 * Main backdrop: a soft "puffy" five-point star. Tips and valleys alternate and the
 * Catmull-Rom curve rounds every corner; keyframes nudge the tips so it breathes
 * instead of spinning.
 */
const STAR_MAIN = [
  [48, 31, 46, 30, 47, 32, 45, 30, 47, 31],
  [46, 30, 48, 32, 45, 30, 47, 31, 48, 30],
  [47, 32, 45, 30, 48, 31, 46, 32, 45, 30],
].map((r) => blobPath(r));
/** How much bigger than its 100x100 box the backdrop star is drawn. */
const STAR_SCALE = 1.2;
const BLOB_ACCENT = [
  [30, 25, 32, 27, 31, 24, 29, 26],
  [26, 31, 25, 30, 27, 32, 24, 29],
  [31, 27, 29, 24, 30, 26, 32, 25],
].map((r) => blobPath(r, 50, 50));

/** Node slots (percent of the box) and the curvy links between them. */
// Every slot stays at least ~14% away from the edges so a bubble (and its label) never
// pokes out of the box or gets clipped by the section.
const NET_NODES: { x: number; y: number; size: "lg" | "md" | "sm" }[] = [
  { x: 18, y: 20, size: "lg" },
  { x: 50, y: 11, size: "md" },
  { x: 82, y: 20, size: "lg" },
  { x: 27, y: 55, size: "md" },
  { x: 62, y: 47, size: "lg" },
  { x: 85, y: 70, size: "sm" },
  { x: 15, y: 82, size: "sm" },
  { x: 50, y: 82, size: "sm" },
];
const NET_LINKS: [number, number][] = [[0, 1], [1, 2], [0, 3], [3, 4], [4, 2], [4, 5], [3, 6], [1, 4], [3, 7], [7, 5]];
/** Bubble size as a share of the network width (cqw), capped in px for wide layouts. */
const NODE_SIZE = { lg: { pct: 21, max: 76 }, md: { pct: 18, max: 64 }, sm: { pct: 15, max: 54 } };

/** Short label under a bubble: "Firebase / Firestore" -> "Firebase". */
/** The bio as the admin wrote it: each line break in "Tentang Saya" starts a new paragraph. */
function splitParagraphs(text: string): string[] {
  return (text || "").split(/\n+/).map((x) => x.trim()).filter(Boolean);
}

const shortToolName = (name: string) => name.split(/\s*\/\s*/)[0].trim();

/** Tool icons as round bubbles joined by soft curved pink lines. */
function ToolsNetwork({ skills, reduceMotion }: { skills: Skill[]; reduceMotion: boolean | null }) {
  const nodes = skills.slice(0, NET_NODES.length);
  const links = NET_LINKS.filter(([a, b]) => a < nodes.length && b < nodes.length);
  return (
    <div className="relative w-full aspect-[5/4] max-w-[26rem] mx-auto" style={{ containerType: "inline-size" }}>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
        <defs>
          <linearGradient id="netLine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ef86b2" />
            <stop offset="100%" stopColor="#b095f5" />
          </linearGradient>
        </defs>
        {links.map(([a, b], i) => {
          const A = NET_NODES[a], B = NET_NODES[b];
          const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
          const bend = i % 2 ? 9 : -9; // alternate the bow so the lines look hand-drawn
          const cx = (A.x + B.x) / 2 + (-dy / len) * bend;
          const cy = (A.y + B.y) / 2 + (dx / len) * bend;
          return (
            <path
              key={i}
              d={`M${A.x},${A.y} Q${cx},${cy} ${B.x},${B.y}`}
              fill="none"
              stroke="url(#netLine)"
              strokeWidth={6}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="opacity-70 dark:opacity-40"
            />
          );
        })}
      </svg>
      {nodes.map((s, i) => {
        const slot = NET_NODES[i];
        const icon = getSkillIconUrl(s);
        const { pct, max } = NODE_SIZE[slot.size];
        const size = `min(${pct}cqw, ${max}px)`;
        return (
          <div
            key={s.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
          >
            <motion.div
              title={s.name}
              animate={reduceMotion ? undefined : { y: [0, i % 2 ? 3 : -3, 0] }}
              transition={{ duration: 3 + i * 0.35, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex flex-col items-center"
            >
              <div
                style={{ width: size, height: size }}
                className="rounded-full bg-white dark:bg-[#2a1d33] border-[3px] border-blue-200 dark:border-blue-400/40 shadow-md shadow-blue-300/40 dark:shadow-none flex items-center justify-center transition-transform hover:scale-110"
              >
                {icon ? (
                  <img src={icon} alt={s.name} draggable={false} className="w-[54%] h-[54%] object-contain pointer-events-none" />
                ) : (
                  <span className="text-xs font-black text-blue-700 dark:text-blue-200">
                    {s.name.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="absolute top-full mt-1 whitespace-nowrap px-1.5 rounded-full bg-white/80 dark:bg-[#2a1d33]/80 text-[10px] leading-4 font-bold text-blue-800 dark:text-blue-100 pointer-events-none">
                {shortToolName(s.name)}
              </span>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

// Sparse twinkling stars and soft clouds for the empty corners of Home.
const SKY_STARS: { top: string; left: string; size: number; color: string; delay: number; sm?: boolean }[] = [
  { top: "9%", left: "4%", size: 14, color: "#f472b6", delay: 0 },
  { top: "14%", left: "31%", size: 9, color: "#a78bfa", delay: 1.2, sm: true },
  { top: "7%", left: "58%", size: 11, color: "#fbbf24", delay: 2.1 },
  { top: "12%", left: "93%", size: 15, color: "#a78bfa", delay: 0.6 },
  { top: "38%", left: "1.5%", size: 10, color: "#fbbf24", delay: 1.8, sm: true },
  { top: "47%", left: "97%", size: 9, color: "#f472b6", delay: 2.6, sm: true },
  { top: "70%", left: "3%", size: 12, color: "#a78bfa", delay: 0.9 },
  { top: "86%", left: "22%", size: 9, color: "#f472b6", delay: 2.3, sm: true },
  { top: "91%", left: "52%", size: 13, color: "#fbbf24", delay: 1.4 },
  { top: "80%", left: "78%", size: 10, color: "#a78bfa", delay: 0.3, sm: true },
  { top: "93%", left: "95%", size: 14, color: "#f472b6", delay: 1.9 },
];

// Faint, smoke-like mist: a few blurred soft puffs that slowly drift and breathe.
const SKY_CLOUDS: { top: string; left: string; width: number; drift: number; sm?: boolean }[] = [
  { top: "3%", left: "14%", width: 260, drift: 18 },
  { top: "55%", left: "90%", width: 220, drift: -16, sm: true },
  { top: "84%", left: "34%", width: 300, drift: 22 },
];
const SMOKE_PUFFS = [
  { x: 0, y: 30, w: 55, h: 45 },
  { x: 28, y: 5, w: 50, h: 55 },
  { x: 52, y: 28, w: 48, h: 40 },
];

function SkyDecor({ reduceMotion }: { reduceMotion: boolean | null }) {
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none">
      {SKY_CLOUDS.map((c, i) => (
        <motion.div
          key={`mist-${i}`}
          className={`absolute opacity-60 dark:opacity-[0.12] ${c.sm ? "hidden sm:block" : ""}`}
          style={{ top: c.top, left: c.left, width: c.width, height: c.width * 0.45, x: "-50%", filter: "blur(22px)" }}
          animate={reduceMotion ? undefined : { x: ["-50%", `calc(-50% + ${c.drift}px)`, "-50%"], scale: [1, 1.08, 1] }}
          transition={{ duration: 14 + i * 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {SMOKE_PUFFS.map((p, j) => (
            <span
              key={j}
              className="absolute rounded-full"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.w}%`,
                height: `${p.h * 2}%`,
                background: "radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(255,255,255,0.5) 55%, rgba(255,255,255,0))",
              }}
            />
          ))}
        </motion.div>
      ))}
      {SKY_STARS.map((st, i) => (
        <motion.svg
          key={`star-${i}`}
          viewBox="0 0 24 24"
          width={st.size}
          height={st.size}
          className={`absolute ${st.sm ? "hidden sm:block" : ""}`}
          style={{ top: st.top, left: st.left, color: st.color }}
          animate={reduceMotion ? undefined : { opacity: [0.35, 1, 0.35], scale: [0.8, 1.1, 0.8], rotate: [0, 20, 0] }}
          transition={{ duration: 3.2, delay: st.delay, repeat: Infinity, ease: "easeInOut" }}
        >
          <path fill="currentColor" d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z" />
        </motion.svg>
      ))}
    </div>
  );
}

/** One spoken language: "Indonesia (Native)" → { name: "Indonesia", level: "Native" }. */
type SpokenLanguage = { name: string; level?: string };

function parseLanguages(text: string): SpokenLanguage[] {
  return text
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const m = x.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      return m ? { name: m[1].trim(), level: m[2].trim() } : { name: x };
    });
}

/** Small round flag for the languages we know; anything else gets its initials. */
function LanguageFlag({ name }: { name: string }) {
  const n = name.toLowerCase();
  const ring = "shrink-0 w-8 h-8 rounded-full p-0.5 bg-blue-50 dark:bg-white/10 border border-blue-100 dark:border-white/10 shadow-sm";
  if (n.includes("indonesia")) {
    return (
      <span className={ring}>
        <svg viewBox="0 0 20 20" className="w-full h-full rounded-full overflow-hidden">
          <rect width="20" height="10" fill="#e5383b" />
          <rect y="10" width="20" height="10" fill="#ffffff" />
        </svg>
      </span>
    );
  }
  if (n.includes("inggris") || n.includes("english")) {
    return (
      <span className={ring}>
        <svg viewBox="0 0 60 60" className="w-full h-full rounded-full overflow-hidden">
          <rect width="60" height="60" fill="#1f3a93" />
          <path d="M0 0 60 60M60 0 0 60" stroke="#fff" strokeWidth="12" />
          <path d="M0 0 60 60M60 0 0 60" stroke="#d62839" strokeWidth="4" />
          <path d="M30 0v60M0 30h60" stroke="#fff" strokeWidth="18" />
          <path d="M30 0v60M0 30h60" stroke="#d62839" strokeWidth="10" />
        </svg>
      </span>
    );
  }
  return (
    <span className={`${ring} flex items-center justify-center text-xs font-black text-blue-700 dark:text-blue-200`}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

/** Languages card: round flags and level chips, with a vertical label like Experience. */
function LanguagesCard({ languages, lang }: { languages: SpokenLanguage[]; lang: Lang }) {
  const chip = [
    "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200",
    "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-100",
  ];
  return (
    <CollageCard tilt={-1.5} delay={0.2} className="order-3 lg:order-none w-full max-w-[300px] mx-auto lg:mx-0 lg:self-end bg-white/90 dark:bg-[#2a1d33]/90 p-3.5 pr-12 overflow-hidden">
      <span
        aria-hidden
        className="absolute right-0 top-0 bottom-0 w-9 flex items-center justify-center bg-gradient-to-b from-blue-200 to-sky-200 dark:from-blue-500/30 dark:to-sky-500/30 text-blue-700 dark:text-blue-100 font-black text-[10px] tracking-[0.2em] [writing-mode:vertical-rl]"
      >
        {L(lang, "BAHASA", "LANGUAGES")}
      </span>
      <div className="flex items-center gap-2.5 min-h-[6rem]">
        <ul className="space-y-2 min-w-0">
          {languages.map((l, i) => (
            <li key={`${l.name}-${i}`} className="flex items-center gap-2.5 min-w-0">
              <LanguageFlag name={l.name} />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight truncate">{l.name}</p>
                {l.level && (
                  <span className={`mt-1 inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${chip[i % chip.length]}`}>{l.level}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </CollageCard>
  );
}

/** Detail pages a Home collage card can open. */
export type HomeDetailPage = "experiences" | "skills" | "certifications" | "education";

export function HomeSection({
  profile,
  educations,
  experiences,
  certifications,
  skills,
  lang,
  onContact,
  onOpenDetail,
}: {
  profile: ProfileSettings;
  educations: Education[];
  experiences: Experience[];
  certifications: Certification[];
  skills: Skill[];
  lang: Lang;
  onContact: () => void;
  /** Opens the detail page behind a collage card (Home is the only place general info is shown). */
  onOpenDetail?: (page: HomeDetailPage) => void;
}) {
  const name = (profile.fullName || "Amelia Waruwu").trim();
  const firstName = name.split(/\s+/)[0] || name;
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const photos = (profile.aboutPhotos || []).filter(Boolean);
  const subtitle = tv(profile.aboutCardSubtitle, lang) || tv(profile.heroSubtitle, lang);

  const yearOf = (d?: string | null) => (d ? d.slice(0, 4) : "");
  const expList = [...experiences]
    .sort((a, b) => (b.startDate || "").localeCompare(a.startDate || ""))
    .slice(0, 3);
  // Soft skills (category "Soft Skills") become pills; everything else is a tool bubble.
  const isSoft = (s: Skill) => /soft/i.test(s.category || "");
  const softSkills = skills.filter(isSoft);
  const toolSkills = skills
    .filter((s) => !isSoft(s))
    .sort((a, b) => Number(!!getSkillIconUrl(b)) - Number(!!getSkillIconUrl(a)));
  const languages = parseLanguages(tv(profile.languages, lang));

  const open = (page: HomeDetailPage) => (onOpenDetail ? () => onOpenDetail(page) : undefined);
  const reduceMotion = useReducedMotion();

  const contacts = [
    profile.contactEmail && { icon: <Mail className="w-4 h-4" />, name: "Email", label: profile.contactEmail, url: `mailto:${profile.contactEmail}` },
    // Home keeps it short: email, Instagram and LinkedIn only (the rest live in Contact).
    ...socialLinks(profile)
      .filter((l) => l.key === "instagram" || l.key === "linkedin")
      .map(({ icon: Icon, label, url }) => ({ icon: <Icon className="w-4 h-4" />, name: label, label: contactHandle(url), url })),
  ].filter(Boolean) as { icon: React.ReactNode; name: string; label: string; url: string }[];

  return (
    <section id="home" className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-28 pb-14 md:pb-20 overflow-hidden">
      <SkyDecor reduceMotion={reduceMotion} />
      <div className="relative">
        {/* Soft morphing blob the cards are pinned around */}
        <div aria-hidden className="absolute -inset-x-[6%] md:inset-x-[4%] lg:inset-x-[10%] top-[16rem] h-[34rem] lg:h-auto lg:top-0 lg:bottom-0 pointer-events-none dark:opacity-30">
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="collageBlob" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c7b6ff" />
                <stop offset="55%" stopColor="#dfc8ff" />
                <stop offset="100%" stopColor="#f9c2dc" />
              </linearGradient>
              <linearGradient id="collageBlobAccent" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffd6e8" />
                <stop offset="100%" stopColor="#fff1c9" />
              </linearGradient>
            </defs>
            {/* STAR_SCALE enlarges the star around its centre; the section clips anything past its edges */}
            <g transform={`translate(50 50) scale(${STAR_SCALE}) translate(-50 -50)`}>
              <motion.g
                style={{ transformOrigin: "50px 50px" }}
                animate={reduceMotion ? undefined : { rotate: [-4, 4, -4] }}
                transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
              >
                <motion.path
                  d={STAR_MAIN[0]}
                  fill="url(#collageBlob)"
                  opacity={0.85}
                  initial={{ d: STAR_MAIN[0] }}
                  animate={reduceMotion ? undefined : { d: [...STAR_MAIN, STAR_MAIN[0]] }}
                  transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.g>
            </g>
            <motion.path
              d={BLOB_ACCENT[0]}
              transform="translate(22 26)"
              fill="url(#collageBlobAccent)"
              opacity={0.55}
              initial={{ d: BLOB_ACCENT[0] }}
                animate={reduceMotion ? undefined : { d: [...BLOB_ACCENT, BLOB_ACCENT[0]] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            />
          </svg>
        </div>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-5 items-start">
          {/* ---------- Right column: photo, experience, languages */}
          <div className="contents lg:flex lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:flex-col lg:gap-12 lg:pt-6">
            <CollageCard tilt={-3} className="order-1 lg:order-none bg-white/90 dark:bg-[#2a1d33]/90 p-2.5 max-w-[220px] sm:max-w-[240px] lg:max-w-[220px] mx-auto w-full">
              <div className="relative aspect-[3/4] rounded-[1.1rem] overflow-hidden bg-gradient-to-b from-blue-100 via-sky-100 to-cyan-100 dark:from-blue-500/20 dark:to-[#2a1d33] dark:via-[#2a1d33]">
                {profile.avatarUrl || photos.length > 0 ? (
                  <img
                    src={convertDriveToDirectImage(profile.avatarUrl || photos[0])}
                    alt={name}
                    draggable={false}
                    className="w-full h-full object-cover object-center pointer-events-none"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className={`text-8xl font-black tracking-tighter ${GRADIENT_TEXT}`}>{initials}</span>
                  </div>
                )}
              </div>
              <span className="absolute -bottom-4 left-6 rotate-[-4deg] px-5 py-1.5 rounded-xl bg-gradient-to-r from-amber-200 to-yellow-100 border border-white text-amber-800 font-black tracking-[0.2em] text-sm shadow-md">
                {firstName.toUpperCase()}
              </span>
            </CollageCard>

            <CollageCard tilt={1.5} delay={0.15} onOpen={open("experiences")} openLabel={L(lang, "Lihat detail pengalaman", "View experience details")} className="order-4 lg:order-none group bg-white/90 dark:bg-[#2a1d33]/90 p-4 pr-12 overflow-hidden">
              <span
                aria-hidden
                className="absolute right-0 top-0 bottom-0 w-11 flex items-center justify-center bg-gradient-to-b from-blue-200 to-sky-200 dark:from-blue-500/30 dark:to-sky-500/30 text-blue-700 dark:text-blue-100 font-black text-xs tracking-[0.35em] [writing-mode:vertical-rl]"
              >
                {L(lang, "PENGALAMAN", "EXPERIENCE")}
              </span>
              {expList.length === 0 && <p className="text-sm text-slate-500">-</p>}
              <ul className="space-y-3">
                {expList.map((e) => (
                  <li key={e.id} className="leading-tight">
                    <p className="text-sm md:text-base font-bold text-slate-800 dark:text-white">
                      <span className="text-blue-600 dark:text-blue-300">{yearOf(e.startDate)}</span> · {e.role}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{e.company}</p>
                  </li>
                ))}
              </ul>
              {onOpenDetail && <OpenHint label={L(lang, `Lihat detail (${experiences.length})`, `View details (${experiences.length})`)} className="text-blue-700 dark:text-blue-200" />}
            </CollageCard>

            {languages.length > 0 && <LanguagesCard languages={languages} lang={lang} />}
          </div>

          {/* ---------- Centre: the greeting, sitting on the blob */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="order-2 lg:order-none relative z-10 lg:col-span-4 lg:col-start-5 lg:row-start-1 text-center lg:pt-16 px-2"
          >
            <p className="text-2xl md:text-3xl font-black tracking-tight text-blue-700 dark:text-blue-200">Hi!</p>
            <h2 className={`text-3xl md:text-4xl font-black tracking-tight pb-1 mb-3 lg:mb-8 ${GRADIENT_TEXT}`}>
              {L(lang, "Saya", "I'm")} {firstName}
            </h2>
            {subtitle && (
              <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-blue-600 dark:text-blue-300 mb-4">{subtitle}</p>
            )}
            <div className="space-y-3 text-slate-700 dark:text-slate-300 text-sm md:text-base leading-relaxed font-medium">
              {splitParagraphs(tv(profile.aboutMe, lang)).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onContact}
                className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white px-6 py-3 text-sm font-semibold shadow-md shadow-blue-500/30 transition-transform hover:scale-105 cursor-pointer"
              >
                {L(lang, "Mari berkolaborasi", "Let's collaborate")} <ArrowUpRight className="w-4 h-4 ml-2" />
              </button>
              {profile.cvUrl && (
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full bg-white/80 dark:bg-transparent border-2 border-blue-300 dark:border-blue-400/50 text-blue-700 dark:text-blue-200 px-6 py-[10px] text-sm font-semibold transition-transform hover:scale-105"
                >
                  {L(lang, "Lihat CV", "View CV")}
                </a>
              )}
            </div>

            {contacts.length > 0 && (
              <div className="mt-9">
                <p className="text-2xl md:text-3xl font-black tracking-[0.18em] text-white mb-4 [text-shadow:2px_2px_0_#e070a2,-1px_-1px_0_#e070a2,1px_-1px_0_#e070a2,-1px_1px_0_#e070a2]">
                  {L(lang, "KONTAK SAYA", "CONTACT ME")}
                </p>
                <ul className="inline-flex flex-col items-start gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {contacts.map((c) => (
                    <li key={c.url}>
                      <a
                        href={c.url}
                        target={c.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        title={c.name}
                        aria-label={`${c.name}: ${c.label}`}
                        className="group/contact max-w-full inline-flex items-center gap-3 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
                      >
                        <span className="shrink-0 w-8 h-8 rounded-full bg-white/90 dark:bg-white/10 border border-blue-200 dark:border-blue-400/30 shadow-sm flex items-center justify-center text-blue-600 dark:text-blue-300 transition-transform group-hover/contact:scale-110">
                          {c.icon}
                        </span>
                        <span className="text-left truncate max-w-[15rem]">{c.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>

          {/* ---------- Left column: certifications, education, skills */}
          <div className="contents lg:flex lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:flex-col lg:gap-6 lg:pt-20">
            {certifications.length > 0 && (
              <CollageCard tilt={3} delay={0.1} onOpen={open("certifications")} openLabel={L(lang, "Lihat detail sertifikat & prestasi", "View certificates & awards")} className="order-5 lg:order-none group bg-gradient-to-br from-amber-100 via-yellow-50 to-white dark:from-amber-500/15 dark:to-[#2a1d33] dark:via-[#2a1d33] p-5">
                <CardHeading className="text-amber-700 dark:text-amber-200 flex items-center gap-2">
                  <Award className="w-5 h-5" /> {L(lang, "Sertifikat & Prestasi", "Certificates & Awards")}
                </CardHeading>
                <ul className="space-y-2.5">
                  {[...certifications]
                    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
                    .slice(0, 3)
                    .map((c) => (
                    <li key={c.id} className="leading-tight">
                      <p className="text-sm font-bold text-slate-800 dark:text-white">
                        {c.issuedAt && <span className="text-amber-700 dark:text-amber-200">{c.issuedAt.slice(0, 4)} · </span>}
                        {c.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-amber-700/80 dark:text-amber-200/80">{certCategoryLabel(c, lang)}</span>
                        {c.issuer && <> · {c.issuer}</>}
                      </p>
                    </li>
                  ))}
                </ul>
                {onOpenDetail && <OpenHint label={L(lang, `Lihat detail (${certifications.length})`, `View details (${certifications.length})`)} className="text-amber-700 dark:text-amber-200" />}
              </CollageCard>
            )}

            <CollageCard
              id="education"
              tilt={-2}
              delay={0.2}
              onOpen={open("education")}
              openLabel={L(lang, "Lihat detail pendidikan", "View education details")}
              className="order-6 lg:order-none group bg-gradient-to-br from-blue-100 via-white to-sky-100 dark:from-blue-500/15 dark:to-[#2a1d33] dark:via-[#2a1d33] p-5 pt-6"
            >
              {/* decoration: soft blob + dot grid, clipped to the card */}
              <div aria-hidden className="absolute inset-0 rounded-[1.5rem] overflow-hidden pointer-events-none">
                <div className="absolute -top-10 -left-10 w-36 h-36 rounded-full bg-gradient-to-br from-sky-300/40 to-blue-300/30 blur-2xl" />
                <div className="absolute bottom-3 right-3 w-20 h-14 opacity-40 dark:opacity-20 bg-[radial-gradient(circle,#c084fc_1.2px,transparent_1.6px)] [background-size:10px_10px]" />
              </div>

              <CardHeading className="relative text-blue-700 dark:text-blue-200 flex items-center gap-2 justify-end">
                <GraduationCap className="w-5 h-5" /> {L(lang, "Pendidikan", "Education")}
              </CardHeading>
              {educations.length === 0 && <p className="relative text-sm text-slate-500">-</p>}
              <div className="relative space-y-4">
                {educations.slice(0, 2).map((e) => {
                  const gpaValue = e.gpa?.split(/\s/)[0];
                  const [degreeTitle, major] = (e.degree || "").split(/\s+-\s+/);
                  return (
                    <div key={e.id} className="flex items-center gap-4">
                      {/* medal: gradient ring around a cap icon */}
                      <div className="relative shrink-0">
                        <div className="w-[4.5rem] h-[4.5rem] rounded-full p-[3px] bg-gradient-to-br from-blue-500 via-sky-400 to-amber-300 shadow-lg shadow-blue-300/40 dark:shadow-none">
                          <div className="w-full h-full rounded-full bg-white dark:bg-[#2a1d33] flex flex-col items-center justify-center border-4 border-dashed border-blue-100 dark:border-white/10">
                            <GraduationCap className="w-7 h-7 text-blue-600 dark:text-blue-300" />
                            <span className="text-[10px] font-black tracking-wider text-sky-700 dark:text-sky-200 mt-0.5">
                              {e.endYear || "NOW"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="min-w-0 text-left">
                        <p className="text-sm md:text-base font-black text-slate-800 dark:text-white leading-tight">{e.institution}</p>
                        {degreeTitle && <p className="text-xs font-semibold text-blue-700 dark:text-blue-200 mt-1 leading-snug">{degreeTitle}</p>}
                        {major && <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{major}</p>}
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 dark:bg-white/5 border border-sky-200 dark:border-sky-400/30 text-[10px] font-bold text-sky-800 dark:text-sky-100">
                            <Calendar className="w-3 h-3" /> {e.startYear} – {e.endYear || L(lang, "Sekarang", "Present")}
                          </span>
                          {gpaValue && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-blue-500 to-sky-500 text-white text-[10px] font-bold shadow-sm">
                              <Trophy className="w-3 h-3" /> {L(lang, "IPK", "GPA")} {gpaValue}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {onOpenDetail && <div className="text-right"><OpenHint label={L(lang, "Lihat detail", "View details")} className="text-blue-700 dark:text-blue-200" /></div>}
            </CollageCard>

            {toolSkills.length > 0 && (
              <div
                role={onOpenDetail ? "link" : undefined}
                tabIndex={onOpenDetail ? 0 : undefined}
                aria-label={L(lang, "Lihat detail keahlian", "View skill details")}
                onClick={open("skills")}
                onKeyDown={(e) => {
                  if (onOpenDetail && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onOpenDetail("skills");
                  }
                }}
                className={`order-7 lg:order-none relative px-1 ${onOpenDetail ? "cursor-pointer" : ""}`}
              >
                <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-700 dark:text-blue-200 text-center mb-2">
                  {L(lang, "Keahlian & Tools", "Skills & Tools")}
                </p>
                <ToolsNetwork skills={toolSkills} reduceMotion={reduceMotion} />
              </div>
            )}

            {softSkills.length > 0 && (
              <CollageCard
                tilt={2}
                delay={0.3}
                onOpen={open("skills")}
                openLabel={L(lang, "Lihat detail keahlian", "View skill details")}
                className="order-8 lg:order-none group bg-gradient-to-br from-sky-200/80 via-sky-100 to-blue-100 dark:from-sky-500/20 dark:via-[#2a1d33] dark:to-[#2a1d33] p-5"
              >
                <CardHeading className="text-white text-xl md:text-2xl [text-shadow:2px_2px_0_#a084ec,-1px_-1px_0_#a084ec,1px_-1px_0_#a084ec,-1px_1px_0_#a084ec]">
                  Soft Skills
                </CardHeading>
                <div className="flex flex-wrap gap-2">
                  {softSkills.slice(0, 9).map((s, i) => (
                    <span
                      key={s.id}
                      style={{ rotate: `${[-3, 2, -1, 3, -2][i % 5]}deg` }}
                      className="px-3.5 py-1.5 rounded-full border-2 border-white/90 dark:border-sky-300/30 bg-white/40 dark:bg-white/5 text-xs md:text-sm font-bold text-sky-800 dark:text-sky-100 shadow-sm"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
                {onOpenDetail && <OpenHint label={L(lang, `Lihat detail (${skills.length})`, `View details (${skills.length})`)} className="text-sky-800 dark:text-sky-200" />}
              </CollageCard>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- SKILLS
