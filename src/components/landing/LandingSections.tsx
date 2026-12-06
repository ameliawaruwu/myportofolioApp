// Landing page sections, laid out after the reference portfolio
// (collage-board Home/intro, hover-fill Skills, centred timeline,
// draggable project stack, certificate marquee, big-type Contact) but in the
// site's soft pastel palette and fed entirely by this portfolio's CMS data.
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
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
import Stack from "./Stack";
import { convertDriveToDirectImage, getSkillIconUrl } from "../AboutPhotoCarousel";
import type { Certification, Education, Experience, ProfileSettings, Project, Skill } from "../../types";

type Lang = "id" | "en";

const tv = (obj: any, lang: Lang): string => (obj ? obj[lang] || obj.id || obj.en || "" : "");
const L = (lang: Lang, id: string, en: string) => (lang === "id" ? id : en);

// Contact fields accept a full link or just a username ("@amel", "amel").
type SocialKind = "instagram" | "github" | "linkedin" | "whatsapp";
const SOCIAL_BASE: Record<SocialKind, string> = {
  instagram: "https://instagram.com/",
  github: "https://github.com/",
  linkedin: "https://linkedin.com/in/",
  whatsapp: "https://wa.me/",
};
const socialUrl = (kind: SocialKind, raw?: string): string => {
  const v = (raw || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (kind === "whatsapp") return SOCIAL_BASE.whatsapp + v.replace(/\D/g, "");
  if (/^(www\.)?[a-z0-9-]+\.[a-z]{2,}\//i.test(v)) return `https://${v}`;
  return SOCIAL_BASE[kind] + v.replace(/^@/, "");
};
const socialLinks = (profile: ProfileSettings) =>
  [
    { key: "instagram", label: "Instagram", icon: Instagram, url: socialUrl("instagram", profile.contactInstagram) },
    { key: "linkedin", label: "LinkedIn", icon: Linkedin, url: socialUrl("linkedin", profile.contactLinkedin) },
    { key: "github", label: "GitHub", icon: Github, url: socialUrl("github", profile.contactGithub) },
    { key: "whatsapp", label: "WhatsApp", icon: MessageSquare, url: socialUrl("whatsapp", profile.contactWhatsapp) },
  ].filter((l) => l.url);

const SECTION = "relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28";
const CARD =
  "rounded-[1.25rem] border border-blue-100 dark:border-blue-500/20 bg-white/80 dark:bg-[#2a1d33]/70 backdrop-blur shadow-sm shadow-blue-200/40 dark:shadow-none";
const GRADIENT_TEXT =
  "bg-gradient-to-r from-blue-600 via-blue-500 to-sky-600 dark:from-blue-300 dark:to-sky-300 bg-clip-text text-transparent";
const OUTLINE: React.CSSProperties = { WebkitTextStroke: "2px #e070a2", color: "transparent" };

/** Soft pastel tones cycled across cards, matching the Home collage (blue = pink, sky = lavender). */
const TONES = [
  {
    fill: "from-blue-100 via-white to-sky-100 dark:from-blue-500/15 dark:via-[#2a1d33] dark:to-[#2a1d33]",
    text: "text-blue-700 dark:text-blue-200",
    chip: "border-blue-200 dark:border-blue-400/30 text-blue-800 dark:text-blue-100",
    badge: "from-blue-500 to-sky-500",
  },
  {
    fill: "from-sky-100 via-white to-blue-100 dark:from-sky-500/15 dark:via-[#2a1d33] dark:to-[#2a1d33]",
    text: "text-sky-700 dark:text-sky-200",
    chip: "border-sky-300/70 dark:border-sky-400/30 text-sky-800 dark:text-sky-100",
    badge: "from-sky-500 to-blue-500",
  },
  {
    fill: "from-amber-100 via-yellow-50 to-white dark:from-amber-500/15 dark:via-[#2a1d33] dark:to-[#2a1d33]",
    text: "text-amber-700 dark:text-amber-200",
    chip: "border-amber-300/70 dark:border-amber-400/30 text-amber-800 dark:text-amber-100",
    badge: "from-amber-400 to-orange-400",
  },
];

/** Glassy card shell shared with the Home collage cards. */
const GLASS =
  "rounded-[1.5rem] border border-white/80 dark:border-white/10 shadow-lg shadow-blue-200/50 dark:shadow-none backdrop-blur";

/** Soft blob + dot grid decoration (parent must be relative + overflow-hidden). */
const SoftDecor = () => (
  <div aria-hidden className="absolute inset-0 pointer-events-none">
    <div className="absolute -top-10 -left-10 w-36 h-36 rounded-full bg-gradient-to-br from-sky-300/40 to-blue-300/30 blur-2xl" />
    <div className="absolute top-4 right-4 w-20 h-14 opacity-40 dark:opacity-20 bg-[radial-gradient(circle,#c084fc_1.2px,transparent_1.6px)] [background-size:10px_10px]" />
  </div>
);

/** Big faint watermark word behind a section heading. */
function SectionTitle({ watermark, title }: { watermark: string; title: string }) {
  return (
    <div className="relative mb-14 md:mb-20 text-center md:text-left">
      <span
        aria-hidden
        className="absolute -top-10 md:-top-16 left-1/2 md:left-0 -translate-x-1/2 md:translate-x-0 text-[14vw] md:text-[8vw] leading-none font-black text-blue-500/10 dark:text-blue-300/10 select-none pointer-events-none whitespace-nowrap"
      >
        {watermark}
      </span>
      <h2 className={`relative z-10 text-3xl md:text-5xl font-extrabold tracking-tight pb-1 ${GRADIENT_TEXT}`}>{title}</h2>
    </div>
  );
}

const fmtMonth = (date: string | null | undefined, lang: Lang) => {
  if (!date) return L(lang, "Sekarang", "Present");
  const d = new Date(date.length === 7 ? date + "-01" : date);
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", { month: "short", year: "numeric" });
};

// ---------------------------------------------------------------- HOME (collage intro)

/** Five-point star in a 100x100 box; the thick round-joined stroke softens its tips. */
const STAR_PATH = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 43 : 24;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(54 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();

/** A slightly tilted, softly draggable card on the collage board. */
function CollageCard({
  tilt = 0,
  delay = 0,
  className = "",
  id,
  children,
}: {
  tilt?: number;
  delay?: number;
  className?: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 30, rotate: 0 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 120, damping: 16, delay }}
      drag
      dragSnapToOrigin
      dragElastic={0.25}
      whileHover={{ scale: 1.03, rotate: 0, zIndex: 30 }}
      whileDrag={{ scale: 1.05, zIndex: 40, cursor: "grabbing" }}
      className={`relative z-10 cursor-grab rounded-[1.5rem] border border-white/80 dark:border-white/10 shadow-lg shadow-blue-200/50 dark:shadow-none backdrop-blur ${className}`}
    >
      {children}
    </motion.div>
  );
}

const CardHeading = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <h4 className={`text-lg md:text-xl font-black tracking-tight mb-3 ${className}`}>{children}</h4>
);

export function HomeSection({
  profile,
  educations,
  experiences,
  certifications,
  skills,
  lang,
  onContact,
}: {
  profile: ProfileSettings;
  educations: Education[];
  experiences: Experience[];
  certifications: Certification[];
  skills: Skill[];
  lang: Lang;
  onContact: () => void;
}) {
  const name = (profile.fullName || "Amelia Waruwu").trim();
  const firstName = name.split(/\s+/)[0] || name;
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const photos = (profile.aboutPhotos || []).filter(Boolean);
  const subtitle = tv(profile.aboutCardSubtitle, lang) || tv(profile.heroSubtitle, lang);

  const yearOf = (d?: string | null) => (d ? d.slice(0, 4) : "");
  const expList = [...experiences]
    .sort((a, b) => (b.startDate || "").localeCompare(a.startDate || ""))
    .slice(0, 5);
  const iconSkills = skills.filter((s) => getSkillIconUrl(s)).slice(0, 6);

  const contacts = [
    profile.contactEmail && { icon: <Mail className="w-4 h-4" />, label: profile.contactEmail, url: `mailto:${profile.contactEmail}` },
    ...socialLinks(profile).map(({ icon: Icon, label, url }) => ({ icon: <Icon className="w-4 h-4" />, label, url })),
  ].filter(Boolean) as { icon: React.ReactNode; label: string; url: string }[];

  return (
    <section id="home" className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-32 pb-20 md:pb-24 overflow-hidden">
      <div className="relative">
        {/* Soft rounded star the cards are pinned around */}
        <div aria-hidden className="absolute -inset-x-[6%] md:inset-x-[4%] lg:inset-x-[8%] -top-[2%] bottom-0 pointer-events-none dark:opacity-30">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id="collageStar" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#c7b6ff" />
              <stop offset="55%" stopColor="#dfc8ff" />
              <stop offset="100%" stopColor="#f9c2dc" />
            </linearGradient>
          </defs>
          <path
            d={STAR_PATH}
            fill="url(#collageStar)"
            stroke="url(#collageStar)"
            strokeWidth={14}
            strokeLinejoin="round"
            opacity={0.85}
          />
        </svg>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-5 items-start">
          {/* ---------- Left column: photo + experience */}
          <div className="lg:col-span-4 flex flex-col gap-12 lg:pt-6">
            <CollageCard tilt={-3} className="bg-white/90 dark:bg-[#2a1d33]/90 p-3 max-w-[300px] lg:max-w-[260px] mx-auto w-full">
              <div className="relative aspect-[3/4] rounded-[1.1rem] overflow-hidden bg-gradient-to-b from-blue-100 via-sky-100 to-cyan-100 dark:from-blue-500/20 dark:to-[#2a1d33]">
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

            <CollageCard tilt={1.5} delay={0.15} className="bg-white/90 dark:bg-[#2a1d33]/90 p-5 pr-14 overflow-hidden">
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
            </CollageCard>
          </div>

          {/* ---------- Centre: the greeting, sitting on the blob */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative z-10 lg:col-span-4 md:col-span-2 lg:col-start-5 lg:row-start-1 text-center lg:pt-16 px-2"
          >
            <p className="text-3xl md:text-4xl font-black tracking-tight text-blue-700 dark:text-blue-200">Hi!</p>
            <h2 className={`text-4xl md:text-5xl font-black tracking-tight pb-1 mb-4 ${GRADIENT_TEXT}`}>
              {L(lang, "Saya", "I'm")} {firstName}
            </h2>
            {subtitle && (
              <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-blue-600 dark:text-blue-300 mb-4">{subtitle}</p>
            )}
            <p className="text-slate-700 dark:text-slate-300 text-sm md:text-base leading-relaxed font-medium">{tv(profile.aboutMe, lang)}</p>
            {tv(profile.heroBadge, lang) && (
              <p className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-[#2a1d33]/80 text-xs md:text-sm font-semibold text-blue-700 dark:text-blue-200">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                </span>
                {tv(profile.heroBadge, lang)}
              </p>
            )}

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
              <div className="mt-8">
                <p className="text-xl md:text-2xl font-black tracking-[0.15em] text-blue-700 dark:text-blue-200 mb-3">
                  {L(lang, "KONTAK SAYA", "CONTACT ME")}
                </p>
                <ul className="inline-flex flex-col items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  {contacts.map((c) => (
                    <li key={c.url}>
                      <a
                        href={c.url}
                        target={c.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
                      >
                        <span className="text-blue-500 dark:text-blue-300">{c.icon}</span>
                        {c.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>

          {/* ---------- Right column: certifications, education, skills, tools */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {certifications.length > 0 && (
              <CollageCard tilt={3} delay={0.1} className="bg-gradient-to-br from-amber-100 via-yellow-50 to-white dark:from-amber-500/15 dark:to-[#2a1d33] p-5">
                <CardHeading className="text-amber-700 dark:text-amber-200 flex items-center gap-2">
                  <Award className="w-5 h-5" /> {L(lang, "Sertifikasi", "Certifications")}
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
                      <p className="text-xs text-slate-500 dark:text-slate-400">{c.issuer}</p>
                    </li>
                  ))}
                </ul>
              </CollageCard>
            )}

            <CollageCard
              id="education"
              tilt={-2}
              delay={0.2}
              className="bg-gradient-to-br from-blue-100 via-white to-sky-100 dark:from-blue-500/15 dark:to-[#2a1d33] p-5 pt-6"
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
                        <div className="w-[5.5rem] h-[5.5rem] rounded-full p-[3px] bg-gradient-to-br from-blue-500 via-sky-400 to-amber-300 shadow-lg shadow-blue-300/40 dark:shadow-none">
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
            </CollageCard>

            {skills.length > 0 && (
              <CollageCard tilt={2} delay={0.3} className="bg-gradient-to-br from-sky-100 via-white to-blue-100 dark:from-sky-500/15 dark:to-[#2a1d33] p-5">
                <CardHeading className="text-sky-700 dark:text-sky-200">{L(lang, "Keahlian", "Skills")}</CardHeading>
                <div className="flex flex-wrap gap-2">
                  {skills.slice(0, 10).map((s) => (
                    <span
                      key={s.id}
                      className="px-3 py-1 rounded-full border border-sky-300/70 dark:border-sky-400/30 bg-white/80 dark:bg-white/5 text-xs font-semibold text-sky-800 dark:text-sky-100"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </CollageCard>
            )}

            {iconSkills.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="relative flex flex-wrap justify-center gap-3 py-2"
              >
                {iconSkills.map((s, i) => (
                  <motion.div
                    key={s.id}
                    title={s.name}
                    animate={{ y: [0, i % 2 ? 6 : -6, 0] }}
                    transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-14 h-14 rounded-2xl bg-white dark:bg-[#2a1d33] border-2 border-blue-200 dark:border-blue-500/30 shadow-md shadow-blue-200/50 dark:shadow-none flex items-center justify-center"
                  >
                    <img src={getSkillIconUrl(s)!} alt={s.name} className="w-8 h-8 object-contain" />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- SKILLS

const CATEGORY_ORDER = ["Frontend", "Backend", "Database", "Tools", "Mobile", "Design"];
const CATEGORY_DESC: Record<string, [string, string]> = {
  frontend: ["Membangun antarmuka web yang rapi, responsif, dan mudah dikembangkan.", "Building clear, responsive and scalable web interfaces."],
  backend: ["Mengembangkan API dan logika server yang andal.", "Developing robust APIs and server-side logic."],
  database: ["Merancang penyimpanan data yang efisien dan aman.", "Designing efficient and secure data storage."],
  tools: ["Alur kerja modern dan version control.", "Modern workflows and version control."],
  mobile: ["Membuat aplikasi mobile yang responsif.", "Creating responsive mobile applications."],
  design: ["Merancang pengalaman dan tampilan yang nyaman digunakan.", "Designing pleasant, usable experiences."],
};

export function SkillsSection({ groupedSkills, lang }: { groupedSkills: Record<string, Skill[]>; lang: Lang }) {
  const categories = Object.keys(groupedSkills).sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a);
    const ib = CATEGORY_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <section id="skills" className={SECTION}>
      <SectionTitle watermark={L(lang, "KEAHLIAN", "SERVICES")} title={L(lang, "LAYANAN & KEAHLIAN", "SERVICES & SKILLS")} />

      {categories.length === 0 ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-12">{L(lang, "Belum ada keahlian.", "No skills yet.")}</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          {categories.map((cat, i) => {
            const list = groupedSkills[cat];
            const desc = CATEGORY_DESC[cat.toLowerCase()];
            const tone = TONES[i % TONES.length];
            // an odd last card spans the full row so the grid stays even
            const wide = categories.length % 2 === 1 && i === categories.length - 1;
            return (
              <motion.div
                key={cat}
                initial={{ opacity: 0, y: 30, rotate: 0 }}
                whileInView={{ opacity: 1, y: 0, rotate: wide ? 0 : i % 2 ? 1 : -1 }}
                whileHover={{ rotate: 0, y: -4 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ type: "spring", stiffness: 120, damping: 16, delay: (i % 2) * 0.08 }}
                className={`group relative flex flex-col ${GLASS} bg-white/85 dark:bg-[#2a1d33]/85 overflow-hidden ${wide ? "md:col-span-2" : ""}`}
              >
                <div className={`relative flex items-start justify-between gap-4 p-6 md:p-7 bg-gradient-to-br ${tone.fill} overflow-hidden`}>
                  <SoftDecor />
                  <span
                    aria-hidden
                    className="absolute right-20 -bottom-4 text-[5.5rem] leading-none font-black text-white/80 dark:text-white/5 pointer-events-none select-none"
                  >
                    {String(list.length).padStart(2, "0")}
                  </span>
                  <div className="relative min-w-0">
                    <span className={`inline-block mb-3 px-2.5 py-0.5 rounded-full bg-gradient-to-r ${tone.badge} text-[10px] font-black tracking-[0.2em] text-white shadow-sm`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className={`text-2xl md:text-3xl font-black tracking-tight leading-none ${tone.text}`}>{cat.toUpperCase()}</h3>
                    {desc && (
                      <p className="mt-3 text-sm md:text-base font-medium text-slate-600 dark:text-slate-300 max-w-md">{lang === "id" ? desc[0] : desc[1]}</p>
                    )}
                  </div>
                  <span
                    className={`relative shrink-0 w-11 h-11 rounded-full bg-white/80 dark:bg-white/10 border border-white dark:border-white/10 shadow-sm flex items-center justify-center ${tone.text} transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-sky-600 group-hover:text-white group-hover:rotate-45`}
                  >
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 p-5 md:p-6">
                  {list.map((s) => {
                    const icon = getSkillIconUrl(s);
                    return (
                      <span
                        key={s.id}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${tone.chip} bg-white/80 dark:bg-white/5 text-xs md:text-sm font-semibold`}
                      >
                        {icon && <img src={icon} alt="" className="w-4 h-4 object-contain" />}
                        {s.name}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- EXPERIENCE

export function ExperienceSection({
  experiences,
  lang,
  onSeeAll,
  limit = 4,
}: {
  experiences: Experience[];
  lang: Lang;
  onSeeAll: () => void;
  limit?: number;
}) {
  const shown = experiences.slice(0, limit);
  const [active, setActive] = useState(0);
  const idx = Math.min(active, Math.max(shown.length - 1, 0));
  const exp = shown[idx];
  const tone = TONES[idx % TONES.length];

  return (
    <section id="resume" className={SECTION}>
      <SectionTitle watermark={L(lang, "PENGALAMAN", "EXPERIENCE")} title={L(lang, "PENGALAMAN", "EXPERIENCE")} />

      {!exp ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-12">{L(lang, "Belum ada pengalaman.", "No experience yet.")}</p>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          {/* tab list: vertical on desktop, horizontal scroll on mobile */}
          <div
            role="tablist"
            aria-label={L(lang, "Daftar pengalaman", "Experience list")}
            className="lg:col-span-4 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible py-2 -mx-4 px-4 lg:mx-0 lg:px-0 snap-x"
          >
            {shown.map((e, i) => {
              const on = i === idx;
              const t = TONES[i % TONES.length];
              return (
                <button
                  key={e.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className={`group snap-start shrink-0 w-56 lg:w-full flex items-center gap-3 text-left px-4 py-3 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    on
                      ? `border-white dark:border-white/10 bg-gradient-to-br ${t.fill} shadow-lg shadow-blue-200/60 dark:shadow-none lg:translate-x-2`
                      : "border-white/80 dark:border-white/10 bg-white/70 dark:bg-white/5 shadow-sm shadow-blue-200/40 dark:shadow-none hover:bg-white dark:hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black transition-colors ${
                      on ? `bg-gradient-to-br ${t.badge} text-white shadow-md` : "bg-white dark:bg-white/10 border border-blue-100 dark:border-white/10 text-blue-600 dark:text-blue-200"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-black ${on ? t.text : "text-slate-700 dark:text-slate-200"}`}>{e.company}</span>
                    <span className="block truncate text-xs font-semibold text-slate-500 dark:text-slate-400">{e.role}</span>
                  </span>
                  <ArrowRight
                    className={`hidden lg:block w-4 h-4 shrink-0 transition-all ${on ? `${t.text} opacity-100` : "opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0"}`}
                  />
                </button>
              );
            })}

            {experiences.length > limit && (
              <button
                onClick={onSeeAll}
                className="group shrink-0 w-56 lg:w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed border-blue-200 dark:border-blue-400/30 text-sm font-bold text-blue-700 dark:text-blue-200 hover:border-blue-400 hover:bg-white/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                {L(lang, `Lihat Semua (${experiences.length})`, `See All (${experiences.length})`)}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>

          {/* detail panel */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={exp.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 16, rotate: 0 }}
                animate={{ opacity: 1, y: 0, rotate: -0.6 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className={`relative ${GLASS} rounded-[1.75rem] bg-white/85 dark:bg-[#2a1d33]/85 overflow-hidden`}
              >
                <div className={`relative px-6 md:px-8 pt-6 md:pt-8 pb-6 bg-gradient-to-br ${tone.fill} overflow-hidden`}>
                  <SoftDecor />
                  <span
                    aria-hidden
                    className="absolute -right-2 -bottom-6 text-[7rem] md:text-[9rem] leading-none font-black text-white/80 dark:text-white/5 pointer-events-none select-none"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="relative flex flex-wrap items-center gap-2 mb-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-white/5 border border-sky-200 dark:border-sky-400/30 text-xs font-bold text-sky-800 dark:text-sky-100">
                      <Calendar className="w-3.5 h-3.5" />
                      {fmtMonth(exp.startDate, lang)} – {fmtMonth(exp.endDate, lang)}
                    </span>
                    {!exp.endDate && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500 to-sky-500 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" /> {L(lang, "Sekarang", "Now")}
                      </span>
                    )}
                  </div>
                  <div className="relative flex items-center gap-4">
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white dark:bg-[#2a1d33] border border-white dark:border-white/10 shadow-md shadow-blue-200/50 dark:shadow-none text-blue-600 dark:text-blue-200 flex items-center justify-center overflow-hidden shrink-0 rotate-[-4deg]">
                      {exp.imageUrl ? (
                        <img src={convertDriveToDirectImage(exp.imageUrl)} alt={exp.company} className="w-full h-full object-contain" />
                      ) : (
                        <Briefcase className="w-6 h-6" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-2xl md:text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-none">{exp.role}</h3>
                      <p className={`mt-1.5 text-sm md:text-base font-bold ${tone.text}`}>{exp.company}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 md:p-8">
                  <p className="text-[11px] font-black tracking-[0.2em] text-slate-400 mb-2">{L(lang, "TENTANG PERAN", "ABOUT THE ROLE")}</p>
                  <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line min-h-[4.5rem]">
                    {tv(exp.description, lang) || "—"}
                  </p>

                  {shown.length > 1 && (
                    <div className="mt-6 pt-5 border-t-2 border-dashed border-blue-100 dark:border-blue-400/20 flex items-center justify-between gap-3">
                      <span className="text-xs font-black tracking-[0.2em] text-blue-600/70 dark:text-blue-200/60">
                        {String(idx + 1).padStart(2, "0")} / {String(shown.length).padStart(2, "0")}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setActive((idx - 1 + shown.length) % shown.length)}
                          aria-label={L(lang, "Sebelumnya", "Previous")}
                          className="w-10 h-10 rounded-full bg-white/80 dark:bg-transparent border-2 border-blue-200 dark:border-blue-400/40 flex items-center justify-center text-blue-600 dark:text-blue-200 hover:border-blue-400 transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4 rotate-180" />
                        </button>
                        <button
                          onClick={() => setActive((idx + 1) % shown.length)}
                          aria-label={L(lang, "Berikutnya", "Next")}
                          className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/30 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- PROJECTS

/** Project screenshot in a soft white frame; falls back to big initials when missing or broken. */
function ProjectVisual({ project }: { project: Project }) {
  const [broken, setBroken] = useState(false);
  if (!project.imageUrl || broken) {
    return (
      <span className="relative w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white dark:bg-[#2a1d33] border border-white dark:border-white/10 shadow-lg shadow-blue-200/50 dark:shadow-none rotate-[-4deg] flex items-center justify-center">
        <span className={`text-4xl md:text-5xl font-black ${GRADIENT_TEXT}`}>{project.title.slice(0, 2).toUpperCase()}</span>
      </span>
    );
  }
  return (
    <img
      src={convertDriveToDirectImage(project.imageUrl)}
      alt={project.title}
      draggable={false}
      onError={() => setBroken(true)}
      className="relative max-w-full max-h-full object-contain rounded-xl border-4 border-white dark:border-white/10 bg-white shadow-lg shadow-blue-200/50 dark:shadow-none"
    />
  );
}

export function ProjectsSection({
  projects,
  lang,
  loading,
  onSeeAll,
}: {
  projects: Project[];
  lang: Lang;
  loading: boolean;
  onSeeAll: () => void;
}) {
  const cards = useMemo(
    () =>
      projects.map((p, i) => {
        const tone = TONES[i % TONES.length];
        return (
          <div
            key={p.id}
            className="w-full h-full flex flex-col rounded-[1.5rem] border border-white dark:border-white/10 bg-white dark:bg-[#2a1d33] shadow-xl shadow-blue-200/50 dark:shadow-none overflow-hidden select-none transform-gpu"
          >
            {/* top bar: soft window chrome with the project number */}
            <div className="flex items-center justify-between px-5 py-2.5 border-b border-blue-50 dark:border-white/10">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-300" />
                <span className="w-3 h-3 rounded-full bg-amber-200" />
                <span className="w-3 h-3 rounded-full bg-sky-300" />
              </div>
              <span className={`text-[11px] font-black tracking-[0.2em] ${tone.text}`}>
                {String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
              </span>
            </div>

            {/* visual block: pastel gradient, image in a white frame */}
            <div className={`relative w-full h-[42%] shrink-0 flex items-center justify-center p-5 bg-gradient-to-br ${tone.fill} overflow-hidden`}>
              <SoftDecor />
              <span
                aria-hidden
                className="absolute right-4 bottom-0 text-[7rem] md:text-[9rem] leading-[0.8] font-black text-white/80 dark:text-white/10 pointer-events-none"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <ProjectVisual project={p} />
            </div>

            <div className="p-5 md:p-7 flex flex-col flex-1 min-h-0">
              <h3 className="text-xl md:text-3xl font-black tracking-tight text-slate-800 dark:text-white mb-2">{p.title}</h3>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 font-medium mb-4 line-clamp-3">{tv(p.description, lang)}</p>
              {p.skills && p.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {p.skills.map((s, k) => (
                    <span
                      key={s}
                      className={`px-3 py-1 rounded-full border bg-white/80 dark:bg-white/5 text-[11px] md:text-xs font-semibold ${TONES[(i + k) % TONES.length].chip}`}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2.5 mt-auto">
                {p.demoUrl && (
                  <a
                    href={p.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    draggable={false}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white text-xs md:text-sm font-semibold shadow-md shadow-blue-500/30 transition-transform hover:scale-105"
                  >
                    Live Demo <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {p.repoUrl && (
                  <a
                    href={p.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    draggable={false}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white/80 dark:bg-transparent border-2 border-blue-300 dark:border-blue-400/50 text-blue-700 dark:text-blue-200 text-xs md:text-sm font-semibold transition-transform hover:scale-105"
                  >
                    <Github className="w-4 h-4" /> Source Code
                  </a>
                )}
              </div>
            </div>
          </div>
        );
      }),
    // The parent re-creates the project array on every render; key on its content
    // so the stack doesn't reset its order while the user is browsing it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(projects), lang]
  );

  return (
    <section id="projects" className={SECTION}>
      <SectionTitle watermark="PORTFOLIO" title={L(lang, "KARYA PILIHAN", "SELECTED WORK")} />

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-20 font-medium">{L(lang, "Belum ada proyek.", "No projects yet.")}</p>
      ) : (
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* side panel: collage-style intro + counter */}
          <div className="lg:col-span-4 order-2 lg:order-1 flex flex-col gap-6">
            <CollageCard tilt={-2} className="bg-gradient-to-br from-amber-100 via-yellow-50 to-white dark:from-amber-500/15 dark:to-[#2a1d33] p-6 pt-7">
              <span className="absolute -top-3.5 left-6 rotate-[-4deg] px-4 py-1 rounded-xl bg-gradient-to-r from-amber-200 to-yellow-100 border border-white text-amber-800 font-black tracking-[0.2em] text-[11px] uppercase shadow-md">
                {L(lang, "Proyek", "Projects")}
              </span>
              <p className={`text-6xl md:text-7xl font-black leading-none mt-2 pb-1 ${GRADIENT_TEXT}`}>{String(projects.length).padStart(2, "0")}</p>
              <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                {L(
                  lang,
                  "Kumpulan karya yang saya bangun, dari ide sampai rilis.",
                  "A collection of things I've built, from idea to launch."
                )}
              </p>
            </CollageCard>

            <div className="flex items-center gap-3 rounded-2xl bg-white/70 dark:bg-white/5 border border-white/80 dark:border-white/10 shadow-sm shadow-blue-200/40 dark:shadow-none px-4 py-3">
              <span className="shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm flex items-center justify-center">
                <ArrowRight className="w-4 h-4 -rotate-45" />
              </span>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {L(lang, "Geser atau klik kartu untuk melihat proyek berikutnya", "Drag or click a card to see the next project")}
              </p>
            </div>

            <button
              onClick={onSeeAll}
              className="group self-start inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white text-sm font-semibold shadow-md shadow-blue-500/30 transition-transform hover:scale-105 cursor-pointer"
            >
              {L(lang, `Lihat Semua Proyek (${projects.length})`, `See All Projects (${projects.length})`)}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* the stack, sitting on a soft pastel blob */}
          <div className="lg:col-span-8 order-1 lg:order-2 relative">
            <div aria-hidden className="absolute inset-4 md:inset-8 rounded-[2.5rem] bg-gradient-to-br from-sky-200/70 via-blue-100/50 to-amber-100/60 dark:from-sky-500/10 dark:via-blue-500/5 dark:to-transparent blur-[2px]" />
            <div aria-hidden className="absolute inset-10 md:inset-14 rounded-[2rem] opacity-40 dark:opacity-20 bg-[radial-gradient(circle,#c084fc_1.2px,transparent_1.6px)] [background-size:16px_16px]" />
            <div className="relative w-full max-w-2xl mx-auto h-[70vh] min-h-[520px] md:min-h-[540px] max-h-[600px]">
              <Stack key={projects.map((p) => p.id).join()} cards={cards} randomRotation sensitivity={100} sendToBackOnClick />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- CERTIFICATIONS

export function CertificationsSection({ certifications, lang }: { certifications: Certification[]; lang: Lang }) {
  if (certifications.length === 0) return null;
  // Repeat the list so the marquee always fills the screen and loops seamlessly.
  const loop = [...certifications, ...certifications, ...certifications, ...certifications];

  return (
    <section id="certifications" className="relative w-full py-20 md:py-28 overflow-hidden">
      <style>{`
        @keyframes cert-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .cert-marquee { animation: cert-marquee ${Math.max(certifications.length * 15, 30)}s linear infinite; }
        .cert-marquee-wrap:hover .cert-marquee { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .cert-marquee { animation: none; } }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle watermark={L(lang, "PENGHARGAAN", "AWARDS")} title={L(lang, "SERTIFIKASI", "CERTIFICATIONS")} />
      </div>

      <div
        className="relative flex w-full cert-marquee-wrap"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
        }}
      >
        <div className="flex w-max cert-marquee">
          {loop.map((c, idx) => (
            <div key={`${c.id}-${idx}`} className="w-[85vw] sm:w-[340px] px-3 shrink-0 py-4">
              <a
                href={c.credentialUrl || undefined}
                target={c.credentialUrl ? "_blank" : undefined}
                rel={c.credentialUrl ? "noopener noreferrer" : undefined}
                className={`${CARD} group h-full p-6 rounded-[2rem] flex flex-col hover:-translate-y-2 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-200/50 transition-all duration-500 relative overflow-hidden`}
              >
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden mb-6 border border-blue-100 dark:border-blue-500/20 bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 dark:from-blue-500/10 dark:to-sky-500/5 flex items-center justify-center">
                  {c.imageUrl ? (
                    <img
                      src={convertDriveToDirectImage(c.imageUrl)}
                      alt={c.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <Award className="w-16 h-16 text-blue-300" />
                  )}
                </div>
                <div className="flex justify-between items-start gap-4 flex-1">
                  <div className="flex flex-col h-full">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">
                      {c.title}
                    </h3>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 line-clamp-2 mb-1">{c.issuer}</p>
                    {c.credentialId && (
                      <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mb-3 truncate" title={c.credentialId}>
                        ID: {c.credentialId}
                      </p>
                    )}
                    {(c.issuedAt || c.credentialUrl) && (
                      <div className="mt-auto pt-3 flex flex-wrap items-center gap-2">
                        {c.issuedAt && (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200 border border-blue-100 dark:border-blue-500/20">
                            {fmtMonth(c.issuedAt, lang)}
                          </span>
                        )}
                        {c.credentialUrl && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            {L(lang, "Terverifikasi", "Verified")}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {c.credentialUrl && (
                    <div className="w-10 h-10 rounded-full border border-blue-200 dark:border-blue-500/30 text-blue-500 flex items-center justify-center shrink-0 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-sky-600 group-hover:text-white group-hover:border-transparent transition-colors">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  )}
                </div>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- CONTACT

export function ContactSection({
  profile,
  lang,
  form,
  setForm,
  onSubmit,
  submitting,
  status,
  labels,
}: {
  profile: ProfileSettings;
  lang: Lang;
  form: { name: string; email: string; message: string };
  setForm: (f: { name: string; email: string; message: string }) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  status: "success" | "error" | null;
  labels: { name: string; email: string; message: string; submit: string; submitting: string; success: string; error: string };
}) {
  const [showForm, setShowForm] = useState(false);
  const input =
    "w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#1e1424] border border-blue-100 dark:border-blue-500/20 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300";

  return (
    <section id="contact" className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 md:py-40 overflow-hidden">
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[28vw] md:text-[22vw] font-black text-blue-500/[0.06] dark:text-blue-300/[0.05] pointer-events-none select-none whitespace-nowrap"
      >
        {L(lang, "KONTAK", "CONTACT")}
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <h2 className="text-[14vw] md:text-[9vw] xl:text-[8rem] font-black tracking-tighter leading-[0.85] mb-10 flex flex-col items-center">
          <span className={GRADIENT_TEXT}>{L(lang, "PUNYA", "HAVE A")}</span>
          <span className="bg-clip-text italic pr-2" style={OUTLINE}>
            {L(lang, "PROYEK", "PROJECT")}
          </span>
          <span className={GRADIENT_TEXT}>{L(lang, "BARU?", "IN MIND?")}</span>
        </h2>
        <p className="text-base md:text-xl font-medium text-slate-600 dark:text-slate-300 mb-12 max-w-2xl leading-relaxed">
          {L(
            lang,
            "Terbuka untuk kolaborasi, freelance, maupun peluang kerja. Mari wujudkan solusi digital yang berdampak bersama.",
            "Open to collaborations, freelance work and job opportunities. Let's build impactful digital solutions together."
          )}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          {profile.contactEmail && (
            <a
              href={`mailto:${profile.contactEmail}`}
              className="group relative inline-flex items-center overflow-hidden rounded-full border-2 border-blue-400 px-9 py-4 md:px-12 md:py-5 text-lg md:text-xl font-black uppercase tracking-widest text-blue-700 dark:text-blue-200 transition-colors hover:text-white"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-sky-600 translate-y-[101%] transition-transform duration-300 ease-out group-hover:translate-y-0" />
              <span className="relative z-10 flex items-center">
                {L(lang, "Kirim Email", "Email Me")}
                <ArrowUpRight className="w-7 h-7 ml-3 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:-translate-y-1.5" />
              </span>
            </a>
          )}
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-blue-700 dark:text-blue-200 bg-white/80 dark:bg-[#2a1d33]/80 border border-blue-100 dark:border-blue-500/20 hover:border-blue-300 transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            {L(lang, "Tulis pesan di sini", "Leave a message here")}
          </button>
        </div>

        {socialLinks(profile).length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {socialLinks(profile).map(({ key, label, icon: Icon, url }) => (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-[#2a1d33]/80 border border-blue-100 dark:border-blue-500/20 hover:border-blue-300 hover:text-blue-700 dark:hover:text-white transition-colors"
              >
                <Icon className="w-4 h-4" />
                {label}
              </a>
            ))}
          </div>
        )}

        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={onSubmit}
            className={`${CARD} w-full max-w-xl mt-10 p-6 md:p-8 text-left space-y-4`}
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <input className={input} placeholder={labels.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input
                className={input}
                type="email"
                placeholder={labels.email}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <textarea
              className={`${input} min-h-32 resize-y`}
              placeholder={labels.message}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
            />
            {status && (
              <p className={`text-sm font-medium ${status === "success" ? "text-emerald-600" : "text-rose-500"}`}>
                {status === "success" ? labels.success : labels.error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white px-6 py-3 text-sm font-semibold shadow-md shadow-blue-500/30 disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? labels.submitting : labels.submit}
            </button>
          </motion.form>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- FOOTER

export function FooterSection({
  profile,
  quote,
  onAdmin,
}: {
  profile: ProfileSettings;
  quote: string;
  onAdmin: () => void;
}) {
  const name = profile.fullName || "Amelia Waruwu";
  const short = name.split(/\s+/)[0].toUpperCase() + ".";
  const links = socialLinks(profile).filter((l) => l.key !== "whatsapp");

  return (
    <footer className="relative w-full border-t border-blue-100 dark:border-blue-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-semibold">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 text-center sm:text-left">
          <span className={`font-black tracking-tight ${GRADIENT_TEXT}`}>{short}</span>
          <span className="text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} {name}. All rights reserved.
          </span>
          {quote && <span className="italic font-medium text-slate-400 dark:text-slate-500">"{quote}"</span>}
        </div>
        <div className="flex items-center gap-5 text-slate-600 dark:text-slate-300">
          {links.map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 dark:hover:text-white transition-colors">
              {l.label}
            </a>
          ))}
          {/* Discreet admin access — icon only, blends with the footer */}
          <button
            onClick={onAdmin}
            id="footerAdminBtn"
            title="Admin Panel"
            className="p-1.5 rounded-lg text-slate-300 dark:text-slate-600 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors cursor-pointer"
          >
            <Lock size={12} />
          </button>
        </div>
      </div>
    </footer>
  );
}
