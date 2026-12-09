// Detail pages opened from the Home collage cards (skills, certificates,
// education). Experience keeps its own page in App.tsx.
import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Briefcase, Calendar, ChevronDown, Github, GraduationCap, LayoutGrid, Trophy } from "lucide-react";
import type { CertCategory, Certification, Education, Project, Skill } from "../../types";
import { CERT_CATEGORIES, certCategoryOf } from "../../types";
import { Lang, L, tv, GLASS, GRADIENT_TEXT, TONES, fmtMonth } from "./shared";
import { SkillsGrid, CertificationsGrid } from "./LandingSections";
import { convertDriveToDirectImage } from "../AboutPhotoCarousel";

/** Shared page frame: back button, eyebrow, title, intro and a counter. */
function DetailShell({
  lang,
  onBack,
  eyebrow,
  title,
  intro,
  count,
  countLabel,
  children,
}: {
  lang: Lang;
  onBack: () => void;
  eyebrow: string;
  title: string;
  intro: string;
  count: number;
  countLabel: string;
  children: React.ReactNode;
}) {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10 animate-fadeIn">
      <div className="space-y-6 border-b border-slate-200 dark:border-blue-500/20 pb-8">
        <motion.button
          whileHover={{ x: -4 }}
          whileTap={{ scale: 0.96 }}
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#2f2139] text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-blue-950/80 font-extrabold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>{L(lang, "Kembali ke Beranda", "Back to Home")}</span>
        </motion.button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span>{eyebrow}</span>
            </div>
            <h1 className={`font-sans font-extrabold text-3xl sm:text-5xl tracking-tight ${GRADIENT_TEXT}`}>{title}</h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl">{intro}</p>
          </div>
          <div className="text-right hidden md:block">
            <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">{count}</span>
            <p className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 tracking-wider">{countLabel}</p>
          </div>
        </div>
      </div>

      {children}

      <footer className="border-t border-slate-200 dark:border-blue-500/20 pt-8 text-center text-xs text-slate-500 dark:text-zinc-400">
        <p>© {new Date().getFullYear()} • Amel's Portfolio. Built with React & Tailwind CSS.</p>
      </footer>
    </main>
  );
}

export function SkillsPage({ skills, lang, onBack }: { skills: Skill[]; lang: Lang; onBack: () => void }) {
  const grouped = skills.reduce((acc: Record<string, Skill[]>, s) => {
    const cat = s.category || "Others";
    (acc[cat] ||= []).push(s);
    return acc;
  }, {});
  return (
    <DetailShell
      lang={lang}
      onBack={onBack}
      eyebrow={L(lang, "Keahlian", "Skills")}
      title={L(lang, "Layanan & Keahlian", "Services & Skills")}
      intro={L(
        lang,
        "Teknologi dan alat yang saya gunakan, dikelompokkan per bidang.",
        "The technologies and tools I work with, grouped by area."
      )}
      count={skills.length}
      countLabel={L(lang, "Keahlian", "Skills")}
    >
      <SkillsGrid groupedSkills={grouped} lang={lang} />
    </DetailShell>
  );
}

export function CertificationsPage({
  certifications,
  lang,
  onBack,
}: {
  certifications: Certification[];
  lang: Lang;
  onBack: () => void;
}) {
  const [filter, setFilter] = React.useState<CertCategory | "all">("all");
  const tabs = [
    { id: "all" as const, label: L(lang, "Semua", "All"), n: certifications.length },
    ...CERT_CATEGORIES.map((k) => ({
      id: k.id,
      label: L(lang, k.label[0], k.label[1]),
      n: certifications.filter((c) => certCategoryOf(c) === k.id).length,
    })).filter((t) => t.n > 0),
  ];
  const shown = filter === "all" ? certifications : certifications.filter((c) => certCategoryOf(c) === filter);
  return (
    <DetailShell
      lang={lang}
      onBack={onBack}
      eyebrow={L(lang, "Penghargaan", "Awards")}
      title={L(lang, "Sertifikat & Prestasi", "Certificates & Awards")}
      intro={L(
        lang,
        "Sertifikasi, bootcamp & pelatihan, serta lomba yang pernah saya ikuti. Klik kartu bertanda Terverifikasi untuk membuka kredensialnya.",
        "Certifications, bootcamps & training, and competitions I have taken part in. Click a Verified card to open its credential."
      )}
      count={certifications.length}
      countLabel={L(lang, "Sertifikat", "Certificates")}
    >
      {tabs.length > 2 && (
        <div role="tablist" className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={filter === t.id}
              onClick={() => setFilter(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${
                filter === t.id
                  ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white border-transparent"
                  : "bg-white/70 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-blue-300"
              }`}
            >
              {t.label} <span className="opacity-70">({t.n})</span>
            </button>
          ))}
        </div>
      )}
      <CertificationsGrid certifications={shown} lang={lang} />
    </DetailShell>
  );
}

export function EducationPage({ educations, lang, onBack }: { educations: Education[]; lang: Lang; onBack: () => void }) {
  return (
    <DetailShell
      lang={lang}
      onBack={onBack}
      eyebrow={L(lang, "Pendidikan", "Education")}
      title={L(lang, "Riwayat Pendidikan", "Education History")}
      intro={L(lang, "Jenjang pendidikan formal yang telah saya tempuh.", "The formal education I have completed.")}
      count={educations.length}
      countLabel={L(lang, "Jenjang", "Entries")}
    >
      {educations.length === 0 ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-12">{L(lang, "Belum ada data pendidikan.", "No education yet.")}</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {educations.map((e, i) => {
            const [degreeTitle, major] = (e.degree || "").split(/\s+-\s+/).filter((p) => p.trim() && p.trim() !== "-");
            return (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: (i % 2) * 0.08 }}
                className={`${GLASS} relative overflow-hidden bg-gradient-to-br from-blue-100 via-white to-sky-100 dark:from-blue-500/15 dark:to-[#2a1d33] dark:via-[#2a1d33] p-6 flex items-center gap-5`}
              >
                <div className="w-20 h-20 shrink-0 rounded-full p-[3px] bg-gradient-to-br from-blue-500 via-sky-400 to-amber-300 shadow-lg shadow-blue-300/40 dark:shadow-none">
                  <div className="w-full h-full rounded-full bg-white dark:bg-[#2a1d33] flex flex-col items-center justify-center border-4 border-dashed border-blue-100 dark:border-white/10">
                    <GraduationCap className="w-8 h-8 text-blue-600 dark:text-blue-300" />
                    <span className="text-[10px] font-black tracking-wider text-sky-700 dark:text-sky-200 mt-0.5">{e.endYear || "NOW"}</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg md:text-xl font-black text-slate-800 dark:text-white leading-tight">{e.institution}</h3>
                  {degreeTitle && <p className="text-sm font-semibold text-blue-700 dark:text-blue-200 mt-1">{degreeTitle}</p>}
                  {major && <p className="text-sm text-slate-500 dark:text-slate-400">{major}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/5 border border-sky-200 dark:border-sky-400/30 text-xs font-bold text-sky-800 dark:text-sky-100">
                      <Calendar className="w-3.5 h-3.5" /> {e.startYear} – {e.endYear || L(lang, "Sekarang", "Present")}
                    </span>
                    {e.gpa && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-blue-500 to-sky-500 text-white text-xs font-bold shadow-sm">
                        <Trophy className="w-3.5 h-3.5" /> {L(lang, "IPK", "GPA")} {e.gpa}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </DetailShell>
  );
}

/** Compact experience card: header + first few points, expandable. */
export function ExperienceCard({
  company,
  role,
  startDate,
  endDate,
  imageUrl,
  points: rawPoints,
  current,
  lang,
}: {
  company: string;
  role: string;
  startDate: string;
  endDate: string | null;
  imageUrl?: string;
  points: string[];
  current?: boolean;
  lang: Lang;
}) {
  const LIMIT = 3;
  // drop empty placeholders such as "-" so they don't render as blank bullets
  const points = rawPoints.filter((p) => /[\p{L}\p{N}]/u.test(p));
  const period = `${fmtMonth(startDate, lang)} – ${fmtMonth(endDate, lang)}`;
  const [open, setOpen] = React.useState(false);
  const shown = open ? points : points.slice(0, LIMIT);
  const hidden = points.length - LIMIT;
  return (
    <div className="h-full flex flex-col rounded-[1.25rem] border border-blue-100 dark:border-blue-500/20 bg-white/85 dark:bg-[#2a1d33]/80 backdrop-blur p-5 shadow-sm shadow-blue-200/40 dark:shadow-none hover:border-blue-300 dark:hover:border-blue-400/40 transition-colors">
      <div className="flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-xl border border-blue-100 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/10 p-2.5 flex items-center justify-center text-blue-600 dark:text-sky-300 shrink-0 overflow-hidden">
          {imageUrl ? <img src={imageUrl} alt={company} className="w-full h-full object-contain" /> : <Briefcase size={20} />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-extrabold text-base sm:text-lg leading-snug text-slate-800 dark:text-white">{role}</h3>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 truncate">{company}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200 border border-blue-100 dark:border-blue-500/20">
          <Calendar size={12} /> {period}
        </span>
        {current && (
          <span className="rounded-full px-3 py-1 text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20">
            {L(lang, "Saat ini", "Current")}
          </span>
        )}
      </div>
      {points.length > 0 && (
        <ul className="mt-4 pt-4 border-t border-slate-100 dark:border-blue-500/10 space-y-2 flex-1">
          {shown.map((p, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400 mt-2 shrink-0" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-3 self-start inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-sky-300 hover:underline cursor-pointer"
        >
          {open ? L(lang, "Tampilkan lebih sedikit", "Show less") : L(lang, `Lihat selengkapnya (+${hidden})`, `Show more (+${hidden})`)}
          <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- PROJECT PAGE

/** Big initials on a pastel gradient, used when a project has no screenshot. */
function InitialsScreen({ title }: { title: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-sky-100 via-white to-amber-50 dark:from-[#2f2139] dark:via-[#2a1d33] dark:to-[#1f1627]">
      <span className={`text-6xl md:text-7xl font-black ${GRADIENT_TEXT}`}>{title.slice(0, 2).toUpperCase()}</span>
    </div>
  );
}

/** CSS laptop: dark bezel with the project's main screenshot, plus a thin base. */
export function LaptopMockup({ project, className = "" }: { project: Project; className?: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className={`relative w-full ${className}`}>
      <div className="relative mx-auto w-[88%] rounded-t-2xl bg-slate-800 dark:bg-black p-[2.2%] pb-[2.6%] shadow-2xl shadow-blue-300/40 dark:shadow-none">
        <span aria-hidden className="absolute top-[0.9%] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-600" />
        <div className="relative w-full aspect-[16/10] overflow-hidden rounded-md bg-white">
          {project.imageUrl && !broken ? (
            <img
              src={convertDriveToDirectImage(project.imageUrl)}
              alt={project.title}
              loading="lazy"
              draggable={false}
              onError={() => setBroken(true)}
              className="absolute inset-0 w-full h-full object-contain"
            />
          ) : (
            <InitialsScreen title={project.title} />
          )}
        </div>
      </div>
      <div className="relative mx-auto w-full h-3 md:h-4 rounded-b-[1.2rem] bg-gradient-to-b from-slate-300 to-slate-400 dark:from-slate-600 dark:to-slate-700 shadow-lg">
        <span aria-hidden className="absolute top-0 left-1/2 -translate-x-1/2 w-[14%] h-1.5 rounded-b-lg bg-slate-400/80 dark:bg-slate-800" />
      </div>
    </div>
  );
}

const TILE_TILTS = ["-rotate-3", "rotate-2", "-rotate-2", "rotate-3"];

/** One page screenshot as a slightly tilted white-framed tile. */
export function ScreenshotTile({ src, alt, index, href }: { src: string; alt: string; index: number; href?: string; key?: React.Key }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  const img = (
    <img
      src={convertDriveToDirectImage(src)}
      alt={alt}
      loading="lazy"
      draggable={false}
      onError={() => setBroken(true)}
      className="w-full aspect-[16/10] object-cover object-top rounded-lg"
    />
  );
  const cls = `block p-1.5 rounded-xl bg-white dark:bg-[#2a1d33] border border-white dark:border-white/10 shadow-lg shadow-blue-200/50 dark:shadow-none transition-transform duration-300 hover:rotate-0 hover:scale-105 hover:z-10 ${TILE_TILTS[index % TILE_TILTS.length]}`;
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {img}
    </a>
  ) : (
    <div className={cls}>{img}</div>
  );
}

const LINK_BTN =
  "inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/80 dark:bg-transparent border-2 border-blue-300 dark:border-blue-400/50 text-blue-700 dark:text-blue-200 text-xs font-semibold transition-transform hover:scale-105";

/** Live demo / source links shared by the showcase and the detail page. */
export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.demoUrl && (
        <a href={project.demoUrl} target="_blank" rel="noreferrer" className={LINK_BTN}>
          Live Demo <ArrowUpRight className="w-4 h-4" />
        </a>
      )}
      {project.repoUrl && (
        <a href={project.repoUrl} target="_blank" rel="noreferrer" className={LINK_BTN}>
          <Github className="w-4 h-4" /> Source Code
        </a>
      )}
    </>
  );
}

export function SkillChips({ skills, offset = 0 }: { skills: string[]; offset?: number }) {
  if (!skills || skills.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map((s, k) => (
        <span key={s} className={`px-3 py-1 rounded-full border bg-white/80 dark:bg-white/5 text-[11px] md:text-xs font-semibold ${TONES[(offset + k) % TONES.length].chip}`}>
          {s}
        </span>
      ))}
    </div>
  );
}

/** Single project page at /projects/<id>: big mockup, full write-up, every screenshot. */
export function ProjectDetailPage({
  project,
  index,
  total,
  lang,
  onBack,
  onAll,
}: {
  project: Project;
  index: number;
  total: number;
  lang: Lang;
  onBack: () => void;
  onAll: () => void;
}) {
  const gallery = project.gallery || [];
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 animate-fadeIn">
      <div className="flex flex-wrap items-center gap-3">
        <motion.button
          whileHover={{ x: -4 }}
          whileTap={{ scale: 0.96 }}
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#2f2139] text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-blue-950/80 font-extrabold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>{L(lang, "Kembali ke Beranda", "Back to Home")}</span>
        </motion.button>
        <button
          onClick={onAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-blue-300 dark:border-blue-400/40 text-blue-700 dark:text-sky-300 font-extrabold text-xs sm:text-sm hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
        >
          <LayoutGrid size={16} />
          <span>{L(lang, "Semua Proyek", "All Projects")}</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 relative">
          <div aria-hidden className="absolute -inset-3 md:-inset-5 rounded-[2.5rem] bg-gradient-to-br from-sky-100 via-white to-amber-100 dark:from-sky-500/10 dark:via-transparent dark:to-transparent" />
          <div className="relative p-3 md:p-6">
            <LaptopMockup project={project} />
          </div>
        </div>
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span>
              {L(lang, "Proyek", "Project")} {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
          <h1 className={`font-sans font-extrabold text-3xl sm:text-5xl tracking-tight pb-1 ${GRADIENT_TEXT}`}>{project.title}</h1>
          {tv(project.tagline, lang) && (
            <p className="font-bold text-lg sm:text-xl text-slate-800 dark:text-white leading-snug">{tv(project.tagline, lang)}</p>
          )}
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line text-justify">{tv(project.description, lang)}</p>
          <SkillChips skills={project.skills} />
          <div className="flex flex-wrap items-center gap-2.5">
            <ProjectLinks project={project} />
          </div>
        </div>
      </div>

      {gallery.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">{L(lang, "Tampilan Halaman", "Page Screens")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 p-2">
            {gallery.map((src, k) => (
              <ScreenshotTile key={src + k} src={src} alt={`${project.title} ${k + 1}`} index={k} href={src} />
            ))}
          </div>
        </section>
      )}

      <footer className="border-t border-slate-200 dark:border-blue-500/20 pt-8 text-center text-xs text-slate-500 dark:text-zinc-400">
        <p>© {new Date().getFullYear()} • Amel's Portfolio. Built with React & Tailwind CSS.</p>
      </footer>
    </main>
  );
}
