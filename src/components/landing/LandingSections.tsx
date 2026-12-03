// Landing page sections, laid out after the reference portfolio
// (collage-board Home/intro, hover-fill Skills, centred timeline,
// draggable project stack, certificate marquee, big-type Contact) but in the
// site's soft pastel palette and fed entirely by this portfolio's CMS data.
import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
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
import { AboutPhotoCarousel, convertDriveToDirectImage, getSkillIconUrl } from "../AboutPhotoCarousel";
import type { Certification, Education, Experience, ProfileSettings, Project, Skill } from "../../types";

type Lang = "id" | "en";

const tv = (obj: any, lang: Lang): string => (obj ? obj[lang] || obj.id || obj.en || "" : "");
const L = (lang: Lang, id: string, en: string) => (lang === "id" ? id : en);

const SECTION = "relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28";
const CARD =
  "rounded-[1.25rem] border border-blue-100 dark:border-blue-500/20 bg-white/80 dark:bg-[#2a1d33]/70 backdrop-blur shadow-sm shadow-blue-200/40 dark:shadow-none";
const GRADIENT_TEXT =
  "bg-gradient-to-r from-blue-600 via-blue-500 to-sky-600 dark:from-blue-300 dark:to-sky-300 bg-clip-text text-transparent";
const OUTLINE: React.CSSProperties = { WebkitTextStroke: "2px #e070a2", color: "transparent" };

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
    profile.contactWhatsapp && {
      icon: <MessageSquare className="w-4 h-4" />,
      label: profile.contactWhatsapp,
      url: `https://wa.me/${profile.contactWhatsapp.replace(/\D/g, "")}`,
    },
    profile.contactLinkedin && { icon: <Linkedin className="w-4 h-4" />, label: "LinkedIn", url: profile.contactLinkedin },
    profile.contactGithub && { icon: <Github className="w-4 h-4" />, label: "GitHub", url: profile.contactGithub },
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
          <div className="lg:col-span-4 flex flex-col gap-6 lg:pt-6">
            <CollageCard tilt={-3} className="bg-white/90 dark:bg-[#2a1d33]/90 p-3 max-w-[300px] mx-auto w-full">
              <div
                className={`relative ${
                  !profile.avatarUrl && photos.length > 0 ? "" : "aspect-[4/5]"
                } rounded-[1.1rem] overflow-hidden bg-gradient-to-b from-blue-100 via-sky-100 to-cyan-100 dark:from-blue-500/20 dark:to-[#2a1d33]`}
              >
                {profile.avatarUrl ? (
                  <img
                    src={convertDriveToDirectImage(profile.avatarUrl)}
                    alt={name}
                    draggable={false}
                    className="w-full h-full object-cover object-top pointer-events-none"
                  />
                ) : photos.length > 0 ? (
                  <AboutPhotoCarousel photos={photos} lang={lang} />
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
                  {certifications.slice(0, 3).map((c) => (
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
              className="bg-gradient-to-br from-blue-100 via-white to-sky-100 dark:from-blue-500/15 dark:to-[#2a1d33] p-5"
            >
              <CardHeading className="text-blue-700 dark:text-blue-200 flex items-center gap-2 justify-end">
                <GraduationCap className="w-5 h-5" /> {L(lang, "Pendidikan", "Education")}
              </CardHeading>
              {educations.length === 0 && <p className="text-sm text-slate-500">-</p>}
              <div className="flex flex-wrap justify-center gap-4">
                {educations.slice(0, 2).map((e) => (
                  <div key={e.id} className="flex flex-col items-center text-center w-[8.5rem]">
                    <div className="w-[8.5rem] h-[8.5rem] rounded-full border-4 border-white bg-white/70 dark:bg-white/5 shadow-inner flex flex-col items-center justify-center p-3">
                      <p className="text-xs font-bold text-slate-800 dark:text-white leading-snug line-clamp-3">{e.institution}</p>
                      {e.gpa && <p className="text-[10px] mt-1 text-blue-600 dark:text-blue-300 font-semibold">IPK {e.gpa.split(/\s/)[0]}</p>}
                    </div>
                    <p className="mt-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {e.startYear} – {e.endYear || L(lang, "Sekarang", "Present")}
                    </p>
                  </div>
                ))}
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
  const [hovered, setHovered] = useState<string | null>(null);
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
        <div className="flex flex-col border-t border-blue-100 dark:border-blue-500/20">
          {categories.map((cat) => {
            const list = groupedSkills[cat];
            const on = hovered === cat;
            const desc = CATEGORY_DESC[cat.toLowerCase()];
            return (
              <div
                key={cat}
                className="group relative border-b border-blue-100 dark:border-blue-500/20 overflow-hidden"
                onMouseEnter={() => setHovered(cat)}
                onMouseLeave={() => setHovered(null)}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-r from-blue-400 via-blue-300 to-sky-400 dark:from-blue-500/60 dark:to-sky-500/50 transition-transform duration-500 origin-left ${
                    on ? "scale-x-100" : "scale-x-0"
                  }`}
                />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between py-10 md:py-12 px-4 md:px-6">
                  <div className="w-full md:w-1/2">
                    <h3
                      className={`text-3xl md:text-5xl font-bold mb-3 transition-colors duration-300 ${
                        on ? "text-white" : "text-slate-800 dark:text-white"
                      }`}
                    >
                      {cat.toUpperCase()}
                    </h3>
                    {desc && (
                      <p className={`text-sm md:text-base max-w-sm transition-colors duration-300 ${on ? "text-white/90" : "text-slate-500 dark:text-slate-400"}`}>
                        {lang === "id" ? desc[0] : desc[1]}
                      </p>
                    )}
                  </div>
                  <div className="w-full md:w-1/2 flex items-center justify-between md:justify-end mt-6 md:mt-0 gap-6">
                    <div className={`flex flex-wrap gap-2 md:mr-6 transition-opacity duration-300 ${on ? "md:opacity-0" : "opacity-100"}`}>
                      {list.map((s) => (
                        <span
                          key={s.id}
                          className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200 border border-blue-100 dark:border-blue-500/20"
                        >
                          {s.name}
                        </span>
                      ))}
                    </div>
                    <ArrowUpRight
                      className={`w-8 h-8 shrink-0 transition-all duration-300 ${on ? "text-white rotate-45" : "text-blue-400"}`}
                    />
                  </div>
                </div>

                {/* Floating preview card on hover */}
                <motion.div
                  initial={false}
                  animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.9, rotate: on ? 5 : 0 }}
                  className="absolute right-[18%] top-1/2 -translate-y-1/2 pointer-events-none hidden lg:block z-20"
                >
                  <div className="w-56 min-h-32 bg-white rounded-xl shadow-2xl shadow-blue-400/30 p-4 flex flex-wrap gap-2 items-center justify-center border border-blue-100">
                    {list.slice(0, 6).map((s) => {
                      const icon = getSkillIconUrl(s);
                      return (
                        <div key={s.id} className="flex items-center gap-1.5 text-xs font-bold bg-blue-50 px-2 py-1 rounded text-slate-700">
                          {icon && <img src={icon} alt="" className="w-4 h-4 object-contain" />}
                          {s.name}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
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
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = experiences.slice(0, limit);

  return (
    <section id="resume" className={SECTION}>
      <SectionTitle watermark={L(lang, "PENGALAMAN", "EXPERIENCE")} title={L(lang, "PENGALAMAN", "EXPERIENCE")} />

      {shown.length === 0 ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-12">{L(lang, "Belum ada pengalaman.", "No experience yet.")}</p>
      ) : (
        <div className="relative max-w-5xl mx-auto">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-blue-300 dark:via-blue-500/40 to-transparent" />

          <div className="space-y-12 md:space-y-20">
            {shown.map((exp, idx) => {
              const on = hovered === idx;
              const even = idx % 2 === 0;
              const period = `${fmtMonth(exp.startDate, lang)} – ${fmtMonth(exp.endDate, lang)}`;
              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className={`relative flex flex-col md:flex-row ${even ? "md:flex-row-reverse" : ""} items-start md:items-center gap-8 md:gap-16`}
                  onMouseEnter={() => setHovered(idx)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div
                    className={`absolute left-4 md:left-1/2 w-5 h-5 rounded-full border-4 -translate-x-1/2 mt-7 md:mt-0 z-10 transition-all duration-500 ${
                      on
                        ? "bg-blue-500 border-white dark:border-[#1e1424] scale-125 shadow-lg shadow-blue-400/60"
                        : "bg-white dark:bg-[#1e1424] border-blue-400 shadow shadow-blue-200/60"
                    }`}
                  />

                  <div className={`hidden md:flex flex-1 ${even ? "justify-start" : "justify-end"}`}>
                    <span
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold tracking-wider transition-all duration-500 ${
                        on
                          ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white scale-105"
                          : "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200"
                      }`}
                    >
                      <Calendar className="w-4 h-4" />
                      {period}
                    </span>
                  </div>

                  <div className="flex-1 w-full pl-12 md:pl-0">
                    <div
                      className={`${CARD} group relative p-6 md:p-8 rounded-3xl hover:border-blue-300 hover:shadow-xl hover:shadow-blue-200/50 transition-all duration-500 overflow-hidden ${
                        on ? "-translate-y-1" : ""
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-transparent to-sky-50 dark:from-blue-500/10 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="relative z-10">
                        <span className="md:hidden inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200 text-xs font-bold tracking-wider">
                          <Calendar className="w-3 h-3" />
                          {period}
                        </span>
                        <div className="flex items-center gap-3 mb-1">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-300 hidden sm:flex items-center justify-center overflow-hidden shrink-0">
                            {exp.imageUrl ? (
                              <img src={convertDriveToDirectImage(exp.imageUrl)} alt={exp.company} className="w-full h-full object-contain" />
                            ) : (
                              <Briefcase className="w-5 h-5" />
                            )}
                          </div>
                          <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white">{exp.company}</h3>
                        </div>
                        <p className="text-base md:text-lg text-blue-600 dark:text-blue-300 font-semibold sm:ml-[3.25rem] mb-3">{exp.role}</p>
                        {tv(exp.description, lang) && (
                          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed sm:ml-[3.25rem]">
                            {tv(exp.description, lang)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {experiences.length > limit && (
            <div className="flex justify-center pt-14">
              <button
                onClick={onSeeAll}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white text-sm font-semibold shadow-md shadow-blue-500/30 hover:scale-105 transition-transform cursor-pointer"
              >
                {L(lang, `Lihat Semua Pengalaman (${experiences.length})`, `See All Experience (${experiences.length})`)}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- PROJECTS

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
      projects.map((p) => (
        <div
          key={p.id}
          className="w-full h-full flex flex-col border border-blue-100 dark:border-blue-500/20 rounded-[1.5rem] bg-white dark:bg-[#2a1d33] overflow-hidden select-none transform-gpu"
        >
          <div className="relative w-full h-[45%] shrink-0 flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 dark:from-blue-500/10 dark:to-sky-500/5">
            {p.imageUrl ? (
              <img src={convertDriveToDirectImage(p.imageUrl)} alt={p.title} draggable={false} className="w-full h-full object-contain" />
            ) : (
              <span className={`text-6xl font-black ${GRADIENT_TEXT}`}>{p.title.slice(0, 2).toUpperCase()}</span>
            )}
          </div>
          <div className="p-6 md:p-8 flex flex-col flex-1 min-h-0">
            {p.skills && p.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {p.skills.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-full border border-blue-200 dark:border-blue-500/30 text-[10px] md:text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-200"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
            <h3 className="text-xl md:text-3xl font-black tracking-tight text-slate-800 dark:text-white mb-2 md:mb-3">{p.title}</h3>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 font-medium mb-4 flex-1 line-clamp-3">
              {tv(p.description, lang)}
            </p>
            <div className="flex items-center gap-5 mt-auto">
              {p.demoUrl && (
                <a
                  href={p.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  draggable={false}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs md:text-sm font-bold text-blue-700 dark:text-blue-200 border-b-2 border-blue-300 pb-0.5 hover:border-blue-600 transition-colors"
                >
                  Live Demo
                </a>
              )}
              {p.repoUrl && (
                <a
                  href={p.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  draggable={false}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs md:text-sm font-bold text-blue-700 dark:text-blue-200 border-b-2 border-blue-300 pb-0.5 hover:border-blue-600 transition-colors"
                >
                  Source Code
                </a>
              )}
            </div>
          </div>
        </div>
      )),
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
        <>
          <div className="w-full max-w-3xl mx-auto h-[70vh] min-h-[520px] md:min-h-[600px] max-h-[720px] relative">
            <Stack key={projects.map((p) => p.id).join()} cards={cards} randomRotation sensitivity={100} sendToBackOnClick />
          </div>
          <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-8">
            {L(lang, "Geser atau klik kartu untuk melihat proyek berikutnya", "Drag or click a card to see the next project")}
          </p>
          <div className="flex justify-center pt-6">
            <button
              onClick={onSeeAll}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white text-sm font-semibold shadow-md shadow-blue-500/30 hover:scale-105 transition-transform cursor-pointer"
            >
              {L(lang, `Lihat Semua Proyek (${projects.length})`, `See All Projects (${projects.length})`)}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </>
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
            <div key={`${c.id}-${idx}`} className="w-[85vw] sm:w-[380px] px-3 shrink-0 py-4">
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
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{c.issuer}</p>
                    {c.issuedAt && (
                      <div className="mt-auto">
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200 border border-blue-100 dark:border-blue-500/20">
                          {fmtMonth(c.issuedAt, lang)}
                        </span>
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

        {(profile.contactLinkedin || profile.contactWhatsapp || profile.contactGithub) && (
          <div className="flex flex-wrap justify-center gap-5 mt-8 text-sm font-semibold text-slate-500 dark:text-slate-400">
            {profile.contactLinkedin && (
              <a href={profile.contactLinkedin} target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
                LinkedIn
              </a>
            )}
            {profile.contactWhatsapp && (
              <a href={profile.contactWhatsapp} target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
                WhatsApp
              </a>
            )}
            {profile.contactGithub && (
              <a href={profile.contactGithub} target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
                GitHub
              </a>
            )}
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
  const links = [
    { label: "LinkedIn", url: profile.contactLinkedin },
    { label: "GitHub", url: profile.contactGithub },
    { label: "Instagram", url: profile.contactInstagram },
  ].filter((l) => l.url);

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
