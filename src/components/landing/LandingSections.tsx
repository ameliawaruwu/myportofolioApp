// Landing page sections, laid out after the reference portfolio
// (collage-board Home/intro, hover-fill Skills, centred timeline,
// project slider, certificate marquee, big-type Contact) but in the
// site's soft pastel palette and fed entirely by this portfolio's CMS data.
import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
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
  Play,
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
} from "./shared";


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
  return (
    <section id="skills" className={SECTION}>
      <SectionTitle watermark={L(lang, "KEAHLIAN", "SERVICES")} title={L(lang, "LAYANAN & KEAHLIAN", "SERVICES & SKILLS")} />
      <SkillsGrid groupedSkills={groupedSkills} lang={lang} />
    </section>
  );
}

/** Skill categories as cards (used by the Skills section and the Skills detail page). */
export function SkillsGrid({ groupedSkills, lang }: { groupedSkills: Record<string, Skill[]>; lang: Lang }) {
  const categories = Object.keys(groupedSkills).sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a);
    const ib = CATEGORY_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <>
      {categories.length === 0 ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-12">{L(lang, "Belum ada keahlian.", "No skills yet.")}</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-5 md:gap-6">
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
                <div className={`relative flex items-start justify-between gap-4 p-5 bg-gradient-to-br ${tone.fill} overflow-hidden`}>
                  <SoftDecor />
                  <span
                    aria-hidden
                    className="absolute right-16 -bottom-3 text-[4.25rem] leading-none font-black text-white/80 dark:text-white/5 pointer-events-none select-none"
                  >
                    {String(list.length).padStart(2, "0")}
                  </span>
                  <div className="relative min-w-0">
                    <span className={`inline-block mb-3 px-2.5 py-0.5 rounded-full bg-gradient-to-r ${tone.badge} text-[10px] font-black tracking-[0.2em] text-white shadow-sm`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className={`text-xl md:text-2xl font-black tracking-tight leading-none ${tone.text}`}>{cat.toUpperCase()}</h3>
                    {desc && (
                      <p className="mt-3 text-sm md:text-base font-medium text-slate-600 dark:text-slate-300 max-w-md">{lang === "id" ? desc[0] : desc[1]}</p>
                    )}
                  </div>
                  <span
                    className={`relative shrink-0 w-9 h-9 rounded-full bg-white/80 dark:bg-white/10 border border-white dark:border-white/10 shadow-sm flex items-center justify-center ${tone.text} transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-sky-600 group-hover:text-white group-hover:rotate-45`}
                  >
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 md:gap-2 p-4 md:p-5">
                  {list.map((s) => {
                    const icon = getSkillIconUrl(s);
                    return (
                      <span
                        key={s.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${tone.chip} bg-white/80 dark:bg-white/5 text-xs font-semibold`}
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
    </>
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
                  className={`group snap-start shrink-0 w-48 sm:w-56 lg:w-full flex items-center gap-3 text-left px-3.5 py-2.5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    on
                      ? `border-white dark:border-white/10 bg-gradient-to-br ${t.fill} shadow-lg shadow-blue-200/60 dark:shadow-none lg:translate-x-2`
                      : "border-white/80 dark:border-white/10 bg-white/70 dark:bg-white/5 shadow-sm shadow-blue-200/40 dark:shadow-none hover:bg-white dark:hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-[11px] font-black transition-colors ${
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
                className="group shrink-0 w-48 sm:w-56 lg:w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border-2 border-dashed border-blue-200 dark:border-blue-400/30 text-sm font-bold text-blue-700 dark:text-blue-200 hover:border-blue-400 hover:bg-white/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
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
                <div className={`relative px-5 md:px-6 pt-5 md:pt-6 pb-5 bg-gradient-to-br ${tone.fill} overflow-hidden`}>
                  <SoftDecor />
                  <span
                    aria-hidden
                    className="absolute -right-2 -bottom-5 text-[5rem] md:text-[6.5rem] leading-none font-black text-white/80 dark:text-white/5 pointer-events-none select-none"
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
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white dark:bg-[#2a1d33] border border-white dark:border-white/10 shadow-md shadow-blue-200/50 dark:shadow-none text-blue-600 dark:text-blue-200 flex items-center justify-center overflow-hidden shrink-0 rotate-[-4deg]">
                      {exp.imageUrl ? (
                        <img src={convertDriveToDirectImage(exp.imageUrl)} alt={exp.company} className="w-full h-full object-contain" />
                      ) : (
                        <Briefcase className="w-6 h-6" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl md:text-2xl lg:text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">{exp.role}</h3>
                      <p className={`mt-1.5 text-sm md:text-base font-bold ${tone.text}`}>{exp.company}</p>
                    </div>
                  </div>
                </div>

                <div className="p-5 md:p-6">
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

/** Screenshot inside the browser mockup; falls back to big initials when missing or broken. */
function ProjectVisual({ project }: { project: Project }) {
  const [broken, setBroken] = useState(false);
  if (!project.imageUrl || broken) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-sky-50 dark:from-blue-500/10 dark:via-[#2a1d33] dark:to-sky-500/10">
        <span className={`text-6xl md:text-7xl font-black ${GRADIENT_TEXT}`}>{project.title.slice(0, 2).toUpperCase()}</span>
      </div>
    );
  }
  return (
    <img
      src={convertDriveToDirectImage(project.imageUrl)}
      alt={project.title}
      draggable={false}
      loading="lazy"
      onError={() => setBroken(true)}
      className="w-full h-full object-cover object-top select-none"
    />
  );
}

/** Small hand-drawn style spark lines used as decoration next to the counter. */
function Sparks({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={`pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M20 4v9" />
      <path d="M33 11l-6 6" />
      <path d="M36 25h-9" />
    </svg>
  );
}

const SLIDE = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -60 : 60 }),
};

export function ProjectsSection({
  projects,
  lang,
  loading,
  onSeeAll,
  onOpenProject,
  skills = [],
}: {
  projects: Project[];
  lang: Lang;
  loading: boolean;
  onSeeAll: () => void;
  onOpenProject?: (id: string) => void;
  skills?: Skill[];
}) {
  const reduce = useReducedMotion();
  const [[index, dir], setSlide] = useState<[number, number]>([0, 0]);
  const count = projects.length;
  const i = count ? ((index % count) + count) % count : 0;
  const p = projects[i];

  const go = (step: number) => {
    if (count < 2) return;
    setSlide(([cur]) => [cur + step, step]);
  };
  const goTo = (target: number) => {
    if (target === i) return;
    setSlide(([cur]) => [cur + (target - i), target > i ? 1 : -1]);
  };

  // Custom icons uploaded in the Skills CMS win over the devicon name match.
  const iconFor = (name: string) => {
    const sk = skills.find((s) => s.name.toLowerCase() === name.toLowerCase());
    return getSkillIconUrl({ name, iconUrl: sk?.iconUrl });
  };

  const pad = (n: number) => String(n).padStart(2, "0");
  const tagline = p ? tv(p.tagline, lang) : "";
  const shownSkills = p?.skills?.slice(0, 3) ?? [];
  const extraSkills = (p?.skills?.length ?? 0) - shownSkills.length;
  const anim = reduce ? {} : { custom: dir, variants: SLIDE, initial: "enter", animate: "center", exit: "exit" };

  return (
    <section id="projects" className={SECTION}>
      <SectionTitle watermark="PORTFOLIO" title={L(lang, "PROYEK", "PROJECT")} />

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !p ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-20 font-medium">{L(lang, "Belum ada proyek.", "No projects yet.")}</p>
      ) : (
        <div
          className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center outline-none"
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label={L(lang, "Slider proyek", "Project slider")}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
          }}
        >
          {/* ---- left: info card ---- */}
          <div className="lg:col-span-5 order-2 lg:order-1 relative pt-6 pl-2">
            <div aria-hidden className="absolute inset-x-6 top-10 bottom-0 rounded-[2rem] bg-amber-100 dark:bg-amber-500/10 rotate-[-3deg]" />
            <span className="absolute top-0 left-6 z-20 rotate-[-6deg] px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-200 to-yellow-100 border border-white text-amber-800 font-black tracking-[0.15em] text-sm shadow-md">
              {pad(i + 1)} / {pad(count)}
            </span>

            <div className="relative z-10 rounded-[2rem] bg-white/90 dark:bg-[#2a1d33] border border-white dark:border-white/10 shadow-xl shadow-blue-200/50 dark:shadow-none p-6 md:p-8 pt-10 md:pt-11 min-h-[22rem] overflow-hidden">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.div key={p.id} {...anim} transition={{ duration: 0.3, ease: "easeOut" }} className="flex flex-col h-full">
                  <div className="flex items-start gap-3">
                    <h3 className={`text-2xl md:text-3xl font-black tracking-tight leading-tight ${GRADIENT_TEXT}`}>{p.title}</h3>
                    {onOpenProject && (
                      <button
                        onClick={() => onOpenProject(p.id)}
                        aria-label={L(lang, `Lihat detail ${p.title}`, `View ${p.title} details`)}
                        className="shrink-0 mt-1 w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-300 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {tagline && <p className="mt-2 text-base md:text-lg font-bold text-slate-800 dark:text-white leading-snug">{tagline}</p>}
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed line-clamp-3">{tv(p.description, lang)}</p>

                  {shownSkills.length > 0 && (
                    <div className="mt-5">
                      <p className="text-xs font-bold text-sky-600 dark:text-sky-300 mb-2">Tech Stack :</p>
                      <div className="flex flex-wrap gap-2">
                        {shownSkills.map((s) => {
                          const icon = iconFor(s);
                          return (
                            <span
                              key={s}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-100 dark:border-white/10 bg-white dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                            >
                              {icon && <img src={icon} alt="" className="w-4 h-4 object-contain" loading="lazy" />}
                              {s}
                            </span>
                          );
                        })}
                        {extraSkills > 0 && (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 text-xs font-bold text-blue-600 dark:text-blue-300">
                            +{extraSkills}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {(p.demoUrl || p.repoUrl) && (
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      {p.demoUrl && (
                        <a
                          href={p.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group inline-flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white text-sm font-semibold shadow-md shadow-blue-500/30 transition-transform hover:scale-105"
                        >
                          <span className="w-7 h-7 rounded-full bg-white/25 flex items-center justify-center">
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </span>
                          Live Demo
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        </a>
                      )}
                      {p.repoUrl && (
                        <a
                          href={p.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-blue-300 dark:border-blue-400/50 bg-white/80 dark:bg-transparent text-blue-700 dark:text-blue-200 text-sm font-semibold transition-transform hover:scale-105"
                        >
                          <Github className="w-4 h-4" /> Source Code
                        </a>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ---- right: browser mockup on a lavender blob ---- */}
          <div className="lg:col-span-7 order-1 lg:order-2 relative px-6 sm:px-8">
            <div aria-hidden className="absolute inset-x-0 top-[6%] bottom-[12%] rounded-[45%_55%_50%_50%/55%_45%_55%_45%] bg-gradient-to-br from-sky-200/80 via-sky-100/70 to-blue-100/60 dark:from-sky-500/15 dark:via-sky-500/5 dark:to-blue-500/10" />
            <Sparks className="absolute top-0 right-6 w-8 h-8 text-amber-300 rotate-[100deg]" />

            <div className="relative">
              <motion.div
                className="relative rotate-[2deg] rounded-2xl bg-white dark:bg-[#2a1d33] border border-white dark:border-white/10 shadow-2xl shadow-blue-300/40 dark:shadow-none overflow-hidden touch-pan-y"
                drag={count > 1 && !reduce ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) go(1);
                  else if (info.offset.x > 60) go(-1);
                }}
              >
                <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-blue-50 dark:border-white/10 bg-white dark:bg-[#2a1d33]">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="w-3 h-3 rounded-full bg-amber-300" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-[#1e1424]">
                  <AnimatePresence mode="popLayout" custom={dir} initial={false}>
                    <motion.div key={p.id} {...anim} transition={{ duration: 0.35, ease: "easeOut" }} className="absolute inset-0">
                      <ProjectVisual project={p} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>

              {count > 1 && (
                <>
                  <button
                    onClick={() => go(-1)}
                    aria-label={L(lang, "Proyek sebelumnya", "Previous project")}
                    className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 rounded-full bg-white dark:bg-[#2a1d33] border border-blue-100 dark:border-white/10 text-blue-600 dark:text-blue-300 shadow-lg shadow-blue-200/60 dark:shadow-none flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => go(1)}
                    aria-label={L(lang, "Proyek berikutnya", "Next project")}
                    className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-lg shadow-blue-500/30 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {count > 1 && (
              <div className="relative mt-8 flex justify-center gap-2">
                {projects.map((proj, k) => (
                  <button
                    key={proj.id}
                    onClick={() => goTo(k)}
                    aria-label={L(lang, `Proyek ${k + 1}`, `Project ${k + 1}`)}
                    aria-current={k === i}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      k === i ? "w-8 bg-gradient-to-r from-blue-600 to-sky-600" : "w-2.5 bg-blue-200 dark:bg-white/20 hover:bg-blue-300"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-12 order-3 flex justify-center">
            <button
              onClick={onSeeAll}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white text-sm font-semibold shadow-md shadow-blue-500/30 transition-transform hover:scale-105 cursor-pointer"
            >
              {L(lang, `Lihat Semua Proyek (${count})`, `See All Projects (${count})`)}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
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
    <section id="certifications" className="relative w-full py-14 md:py-20 overflow-hidden">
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
            <div key={`${c.id}-${idx}`} className="w-[72vw] sm:w-[270px] px-2.5 shrink-0 py-3">
              <CertCard c={c} lang={lang} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One certificate card (marquee on the landing page, grid on the detail page). */
export function CertCard({ c, lang }: { c: Certification; lang: Lang }) {
  return (
    <a
      href={c.credentialUrl || undefined}
      target={c.credentialUrl ? "_blank" : undefined}
      rel={c.credentialUrl ? "noopener noreferrer" : undefined}
      className={`${CARD} group h-full p-4 rounded-[1.25rem] flex flex-col hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-200/50 transition-all duration-500 relative overflow-hidden`}
    >
      <div className="w-full aspect-[4/3] rounded-xl overflow-hidden mb-6 border border-blue-100 dark:border-blue-500/20 bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 dark:from-blue-500/10 dark:to-sky-500/5 dark:via-[#2a1d33] flex items-center justify-center">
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
          <span className="self-start mb-2 text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-200 border border-amber-200 dark:border-amber-500/20">
            {certCategoryLabel(c, lang)}
          </span>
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
  );
}

/** All certificates in a responsive grid (detail page). */
export function CertificationsGrid({ certifications, lang }: { certifications: Certification[]; lang: Lang }) {
  if (certifications.length === 0)
    return <p className="text-center text-slate-500 dark:text-slate-400 py-12">{L(lang, "Belum ada sertifikat.", "No certificates yet.")}</p>;
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {certifications.map((c, i) => (
        <motion.div
          key={c.id}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
          className="h-full"
        >
          <CertCard c={c} lang={lang} />
        </motion.div>
      ))}
    </div>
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
    <section id="contact" className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 overflow-hidden">
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[17vw] md:text-[12vw] xl:text-[10rem] font-black text-blue-500/[0.06] dark:text-blue-300/[0.05] pointer-events-none select-none whitespace-nowrap"
      >
        {L(lang, "KONTAK", "CONTACT")}
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <h2 className="text-[10vw] md:text-5xl xl:text-6xl font-black tracking-tighter leading-[0.95] mb-6 flex flex-col items-center">
          <span className={GRADIENT_TEXT}>{L(lang, "PUNYA", "HAVE A")}</span>
          <span className="bg-clip-text italic pr-2" style={OUTLINE}>
            {L(lang, "PROYEK", "PROJECT")}
          </span>
          <span className={`${GRADIENT_TEXT} pb-1`}>{L(lang, "BARU?", "IN MIND?")}</span>
        </h2>
        <p className="text-sm md:text-base font-medium text-slate-600 dark:text-slate-300 mb-8 max-w-xl leading-relaxed">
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
              className="group relative inline-flex items-center overflow-hidden rounded-full border-2 border-blue-400 px-6 py-2.5 md:px-8 md:py-3 text-sm md:text-base font-black uppercase tracking-widest text-blue-700 dark:text-blue-200 transition-colors hover:text-white"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-sky-600 translate-y-[101%] transition-transform duration-300 ease-out group-hover:translate-y-0" />
              <span className="relative z-10 flex items-center">
                {L(lang, "Kirim Email", "Email Me")}
                <ArrowUpRight className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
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
            className={`${CARD} w-full max-w-xl mt-10 p-5 md:p-6 text-left space-y-4`}
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <input className={input} placeholder={labels.name} aria-label={labels.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input
                className={input}
                type="email"
                placeholder={labels.email}
                aria-label={labels.email}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <textarea
              className={`${input} min-h-32 resize-y`}
              placeholder={labels.message}
              aria-label={labels.message}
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
