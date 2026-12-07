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

/** Keyframes for the main blob and a smaller accent blob behind the intro. */
const BLOB_MAIN = [
  [44, 40, 46, 41, 45, 39, 47, 42],
  [40, 46, 41, 45, 39, 47, 42, 44],
  [46, 41, 44, 39, 47, 42, 43, 40],
].map((r) => blobPath(r));
const BLOB_ACCENT = [
  [30, 25, 32, 27, 31, 24, 29, 26],
  [26, 31, 25, 30, 27, 32, 24, 29],
  [31, 27, 29, 24, 30, 26, 32, 25],
].map((r) => blobPath(r, 50, 50));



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
  const reduceMotion = useReducedMotion();

  const contacts = [
    profile.contactEmail && { icon: <Mail className="w-4 h-4" />, label: profile.contactEmail, url: `mailto:${profile.contactEmail}` },
    ...socialLinks(profile).map(({ icon: Icon, label, url }) => ({ icon: <Icon className="w-4 h-4" />, label, url })),
  ].filter(Boolean) as { icon: React.ReactNode; label: string; url: string }[];

  return (
    <section id="home" className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-28 pb-14 md:pb-20 overflow-hidden">
      <div className="relative">
        {/* Soft morphing blob the cards are pinned around */}
        <div aria-hidden className="absolute -inset-x-[6%] md:inset-x-[4%] lg:inset-x-[10%] top-0 bottom-0 pointer-events-none dark:opacity-30">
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
            <motion.g
              style={{ transformOrigin: "50px 50px" }}
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
            >
              <motion.path
                d={BLOB_MAIN[0]}
                fill="url(#collageBlob)"
                opacity={0.85}
                initial={{ d: BLOB_MAIN[0] }}
                animate={reduceMotion ? undefined : { d: [...BLOB_MAIN, BLOB_MAIN[0]] }}
                transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.g>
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

        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-5 items-start">
          {/* ---------- Left column: photo + experience */}
          <div className="lg:col-span-4 flex flex-col gap-12 lg:pt-6">
            <CollageCard tilt={-3} className="bg-white/90 dark:bg-[#2a1d33]/90 p-2.5 max-w-[220px] sm:max-w-[240px] lg:max-w-[220px] mx-auto w-full">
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

            <CollageCard tilt={1.5} delay={0.15} className="bg-white/90 dark:bg-[#2a1d33]/90 p-4 pr-12 overflow-hidden">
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
            <p className="text-2xl md:text-3xl font-black tracking-tight text-blue-700 dark:text-blue-200">Hi!</p>
            <h2 className={`text-3xl md:text-4xl font-black tracking-tight pb-1 mb-3 ${GRADIENT_TEXT}`}>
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
                <p className="text-lg md:text-xl font-black tracking-[0.15em] text-blue-700 dark:text-blue-200 mb-3">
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
                    className="w-11 h-11 rounded-xl bg-white dark:bg-[#2a1d33] border-2 border-blue-200 dark:border-blue-500/30 shadow-md shadow-blue-200/50 dark:shadow-none flex items-center justify-center"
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
