/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import Lenis from "lenis";
import { motion, AnimatePresence } from "motion/react";
import {
  Sun,
  Moon,
  Languages,
  Download,
  Mail,
  Github,
  ExternalLink,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Sliders,
  Code2,
  Briefcase,
  GraduationCap,
  Award,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  User,
  X,
  Upload,
  Layers,
  Inbox,
  Lock,
  Sparkles,
  Eye,
  FileText,
  MessageSquare,
  Save,
  Search,
  ArrowLeft,
  House,
  FolderKanban,
} from "lucide-react";
import { api, AUTH_EXPIRED_EVENT } from "./lib/api";
import { translations, Language, Theme } from "./lib/translations";
import { CustomSectionBlock } from "./components/CustomSectionBlock";
import { HomeSection } from "./components/landing/HomeSection";
import { LoadingScreen } from "./components/LoadingScreen";
import { CustomCursor } from "./components/CustomCursor";
import { CMS_CHANGED_EVENT, sortByOrder, isShown } from "./components/admin/AdminMetaControls";
import {
  Project,
  Skill,
  Education,
  Experience,
  Certification,
  Contact,
  ProfileSettings, CustomSection, CertCategory } from "./types";
import {
  BentoSkeleton,
  TimelineSkeleton,
  ProjectGridSkeleton,
  ProfileSkeleton,
  SkeletonBlock
} from "./components/SkeletonLoader";
import { AboutPhotoCarousel, convertDriveToDirectImage, getSkillIconUrl } from "./components/AboutPhotoCarousel";
// Everything below the first screen (and the whole admin panel) is split into
// separate chunks so the landing page opens with less JavaScript.
const landing = () => import("./components/landing/LandingSections");
const ProjectsSection = lazy(() => landing().then((m) => ({ default: m.ProjectsSection })));
const ContactSection = lazy(() => landing().then((m) => ({ default: m.ContactSection })));
const FooterSection = lazy(() => landing().then((m) => ({ default: m.FooterSection })));
const detailPages = () => import("./components/landing/DetailPages");
const SkillsPage = lazy(() => detailPages().then((m) => ({ default: m.SkillsPage })));
const CertificationsPage = lazy(() => detailPages().then((m) => ({ default: m.CertificationsPage })));
const EducationPage = lazy(() => detailPages().then((m) => ({ default: m.EducationPage })));
const ProjectDetailPage = lazy(() => detailPages().then((m) => ({ default: m.ProjectDetailPage })));
const ExperienceCard = lazy(() => detailPages().then((m) => ({ default: m.ExperienceCard })));
import { ConfirmDialogHost, confirmDelete, noticeDialog, successAlert } from "./components/ConfirmDialog";
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard").then((m) => ({ default: m.AdminDashboard })));
const CmsModal = lazy(() => import("./components/admin/CmsModal").then((m) => ({ default: m.CmsModal })));

type AdminTab = "profile" | "projects" | "skills" | "experience" | "education" | "certs" | "sections" | "inbox";
const ADMIN_TABS: AdminTab[] = ["profile", "projects", "skills", "experience", "education", "certs", "sections", "inbox"];

/** Reads "/xadmin" or "/xadmin/panel/<tab>" from the address bar. */
const parseAdminPath = (): { wantsAdmin: boolean; tab: AdminTab | null } => {
  const path = window.location.pathname.replace(/\/+$/, "");
  const m = path.match(/^\/xadmin(?:\/panel(?:\/([a-z]+))?)?$/);
  if (!m) return { wantsAdmin: false, tab: null };
  // Old bookmarks: the combined "timeline" tab is now "experience".
  const name = m[1] === "timeline" ? "experience" : m[1];
  const tab = name && (ADMIN_TABS as string[]).includes(name) ? (name as AdminTab) : null;
  return { wantsAdmin: true, tab };
};

/** Public detail pages and the address each one lives at. */
type DetailView = "projects" | "experiences" | "skills" | "certifications" | "education";
const DETAIL_PATHS: Record<DetailView, string> = {
  projects: "/projects",
  experiences: "/experience",
  skills: "/skills",
  certifications: "/certifications",
  education: "/education",
};

/** Reads a public detail page ("/skills", "/projects", ...) from the address bar. */
const parseDetailPath = (): DetailView | null => {
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase();
  const hit = (Object.keys(DETAIL_PATHS) as DetailView[]).find((v) => DETAIL_PATHS[v] === path);
  return hit || null;
};

/** Reads a single project page ("/projects/<id>") from the address bar. */
const parseProjectId = (): string | null => {
  const m = window.location.pathname.replace(/\/+$/, "").match(/^\/projects\/([^/]+)$/i);
  return m ? decodeURIComponent(m[1]) : null;
};

/** Which public page the current address points at. */
const publicViewFromPath = () => (parseProjectId() ? "project" : parseDetailPath() || "public") as "project" | DetailView | "public";

/** Placeholder that keeps some height while a lazy section downloads. */
const SectionFallback = () => <div className="min-h-[40vh]" aria-hidden />;

/** Shown at /projects/<id> when that project no longer exists. */
const ProjectNotFound = ({ lang, onAll }: { lang: "id" | "en"; onAll: () => void }) => (
  <main className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
    <p className="text-lg font-bold text-slate-600 dark:text-zinc-300">
      {lang === "id" ? "Proyek ini tidak ditemukan." : "This project could not be found."}
    </p>
    <button
      onClick={onAll}
      className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-sky-600 text-white text-sm font-semibold shadow-md cursor-pointer"
    >
      {lang === "id" ? "Lihat Semua Proyek" : "See All Projects"}
    </button>
  </main>
);

/* Continuous A-W Wave Logo (Reference geometric wave stroke with blue crossbar and dot) */
const AWLogo = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Continuous A-W Wave Stroke */}
    <path
      d="M 6 42 L 18 10 L 28 36 L 38 18 L 48 36 L 56 24"
      stroke="currentColor"
      strokeWidth="4.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* A Crossbar Pill in Blue (#EF86B2) */}
    <path
      d="M 11 26 L 25 26"
      stroke="#EF86B2"
      strokeWidth="4.8"
      strokeLinecap="round"
    />
    {/* W Valley Circle Accent Dot in Blue (#EF86B2) */}
    <circle cx="33.5" cy="27" r="3.8" fill="#EF86B2" />
  </svg>
);

// Portfolio menu: Home holds all general info (education, experience, skills,
// certificates); below it come only Projects and Contact. Each item also stays
// highlighted while scrolling through the sections listed in `covers`.
const reboundNavItems: { id: string; labelId: string; labelEn: string; covers?: string[] }[] = [
  { id: "home", labelId: "Beranda", labelEn: "Home" },
  { id: "projects", labelId: "Proyek", labelEn: "Projects" },
  { id: "contact", labelId: "Kontak", labelEn: "Contact" },
];

interface FocusCoverflowCarouselProps<T> {
  items: T[];
  renderItem: (item: T, isCenter: boolean) => React.ReactNode;
}

function FocusCoverflowCarousel<T>({ items, renderItem }: FocusCoverflowCarouselProps<T>) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Autoplay functionality (Jalan sendiri otomatis setiap 4 detik)
  useEffect(() => {
    if (!items || items.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [items.length, isPaused]);

  if (!items || items.length === 0) return null;

  const total = items.length;

  const paginate = (direction: number) => {
    let nextIndex = (currentIndex + direction) % total;
    if (nextIndex < 0) nextIndex = total - 1;
    setCurrentIndex(nextIndex);
  };

  // Calculate indices for Left, Center, Right items
  const prevIndex = (currentIndex - 1 + total) % total;
  const nextIndex = (currentIndex + 1) % total;

  return (
    <div
      className="space-y-8 py-4 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Coverflow Stage */}
      <div className="relative flex items-center justify-center min-h-[460px] md:min-h-[500px] px-1 sm:px-14 overflow-hidden">
        {/* Left Arrow Button (circular dark pill) */}
        {total > 1 && (
          <button
            onClick={() => paginate(-1)}
            className="absolute left-1 sm:left-3 z-30 w-12 h-12 rounded-full bg-slate-800/90 hover:bg-blue-600 text-white shadow-xl hover:shadow-blue-500/30 flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 cursor-pointer border border-slate-700/60"
            aria-label="Previous Slide"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        {/* Cards Display Container - Side-by-side flex layout so cards DO NOT OVERLAP (Tidak memumpuk) */}
        <div className="relative w-full max-w-7xl flex items-center justify-center min-h-[440px]">
          {total === 1 ? (
            /* Single card */
            <div className="w-full max-w-xl z-20 transition-all duration-500">
              {renderItem(items[0], true)}
            </div>
          ) : total === 2 ? (
            /* Two cards side-by-side with gap, no overlap */
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 w-full max-w-5xl">
              {items.map((item, idx) => {
                const isCenter = idx === currentIndex;
                return (
                  <div
                    key={idx}
                    onClick={() => !isCenter && setCurrentIndex(idx)}
                    className={`transition-all duration-500 ease-out cursor-pointer ${
                      isCenter
                        ? "w-full max-w-lg z-20 scale-100 opacity-100 shadow-2xl"
                        : "w-full max-w-md z-10 scale-95 opacity-70 hover:opacity-95"
                    }`}
                  >
                    {renderItem(item, isCenter)}
                  </div>
                );
              })}
            </div>
          ) : (
            /* 3+ Cards Coverflow side-by-side cleanly without overlapping (Tidak memumpuk): Left, Center, Right */
            <div className="flex items-center justify-center gap-4 xl:gap-8 w-full min-h-[460px]">
              {/* Left Side Card (No overlap, side-by-side) */}
              <div
                onClick={() => setCurrentIndex(prevIndex)}
                className="hidden lg:flex flex-col w-[260px] xl:w-[320px] shrink-0 z-10 cursor-pointer opacity-65 hover:opacity-90 scale-90 transition-all duration-500 transform -rotate-1 hover:rotate-0"
              >
                <div className="pointer-events-none">
                  {renderItem(items[prevIndex], false)}
                </div>
              </div>

              {/* Center Active Card (No overlap, prominent) */}
              <div
                key={`center-${currentIndex}`}
                className="w-full max-w-md sm:max-w-lg xl:max-w-xl shrink-0 z-20 scale-100 opacity-100 shadow-2xl transition-all duration-500 transform animate-fadeIn"
              >
                {renderItem(items[currentIndex], true)}
              </div>

              {/* Right Side Card (No overlap, side-by-side) */}
              <div
                onClick={() => setCurrentIndex(nextIndex)}
                className="hidden lg:flex flex-col w-[260px] xl:w-[320px] shrink-0 z-10 cursor-pointer opacity-65 hover:opacity-90 scale-90 transition-all duration-500 transform rotate-1 hover:rotate-0"
              >
                <div className="pointer-events-none">
                  {renderItem(items[nextIndex], false)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Arrow Button (circular dark pill) */}
        {total > 1 && (
          <button
            onClick={() => paginate(1)}
            className="absolute right-1 sm:right-3 z-30 w-12 h-12 rounded-full bg-slate-800/90 hover:bg-blue-600 text-white shadow-xl hover:shadow-blue-500/30 flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 cursor-pointer border border-slate-700/60"
            aria-label="Next Slide"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>

      {/* Pagination Dots Row below the coverflow stage (`• • • • •` like the picture) */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-2.5 pt-2">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`rounded-full transition-all duration-300 cursor-pointer ${
                currentIndex === idx
                  ? "w-6 h-3.5 rounded-full bg-blue-400 dark:bg-blue-400 shadow-md scale-105"
                  : "w-3 h-3 bg-slate-300 dark:bg-zinc-700 hover:bg-slate-400 dark:hover:bg-zinc-600"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Helper to split text into bullet points cleanly
const parseBulletPoints = (text: string): string[] => {
  if (!text) return [];
  const lines = text
    .split(/\r?\n|(?<=[.!?])\s+(?=[A-Z0-9•\-*])/)
    .map(s => s.replace(/^[•\-\*\d\.\s]+/, "").trim())
    .filter(s => s.length > 3);
  return lines.length > 0 ? lines : [text];
};

interface ModernExperienceCarouselProps<T = any> {
  items: T[];
  renderCard: (item: T, idx: number) => React.ReactNode;
  columns?: number;
}

function ModernExperienceCarousel<T = any>({ items, renderCard, columns = 2 }: ModernExperienceCarouselProps<T>) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [perPage, setPerPage] = useState(columns);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      // Desktop (>=1024px): `columns` cards (default 2, or 3 for certifications!), Tablet (768-1023px): 2 cards, Mobile (<768px): 1 card
      setPerPage(window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? Math.min(2, columns) : columns);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [columns]);

  if (!items || items.length === 0) return null;

  // Determine sliding step: if we have at least 2 full pages (e.g. 4+ items and perPage 2), step by perPage; otherwise step by 1 for continuous smooth sliding
  const step = items.length >= perPage * 2 && perPage > 1 ? perPage : 1;
  const totalSteps = Math.ceil(items.length / step);

  const paginate = (newDirection: number) => {
    if (items.length <= 1) return;
    setDirection(newDirection);
    setCurrentIndex((prev) => {
      let next = prev + newDirection * step;
      if (next < 0) next = items.length - ((items.length % step) || step);
      if (next >= items.length) next = 0;
      return next;
    });
  };

  // Autoplay setiap 3.5 detik (3500ms), pause saat hover
  useEffect(() => {
    if (!items || items.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      paginate(1);
    }, 3500);
    return () => clearInterval(timer);
  }, [items.length, step, isPaused, currentIndex]);

  // Build displayed cards array starting at currentIndex
  const actualPerPage = Math.min(items.length, perPage);
  const displayedItems = Array.from({ length: actualPerPage }).map((_, idx) => {
    const itemIdx = (currentIndex + idx) % items.length;
    return { item: items[itemIdx], originalIdx: itemIdx };
  });

  const activeStepIdx = Math.floor(currentIndex / step);

  return (
    <div
      className="space-y-6 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Slides Window */}
      <div className="relative overflow-hidden min-h-[420px] pt-3 pb-6 px-1">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            initial={{ opacity: 0, x: direction >= 0 ? 100 : -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction >= 0 ? -100 : 100 }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }} // 800ms smooth transition with ease-in-out!
            className={`grid grid-cols-1 ${perPage === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"} gap-6 sm:gap-8`}
          >
            {displayedItems.map(({ item, originalIdx }, idx) => (
              <div key={`${currentIndex}-${originalIdx}-${idx}`} className="h-full flex flex-col">
                {renderCard(item, originalIdx)}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls & Pagination Dots */}
      {items.length > 1 && (
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/60 dark:border-blue-500/10">
          {/* Dots */}
          <div className="flex items-center gap-2">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  const targetIdx = idx * step;
                  setDirection(targetIdx > currentIndex ? 1 : -1);
                  setCurrentIndex(targetIdx);
                }}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeStepIdx === idx
                    ? "w-8 bg-blue-600 dark:bg-blue-400 shadow-sm shadow-blue-500/30"
                    : "w-2.5 bg-slate-300 dark:bg-zinc-700 hover:bg-slate-400 dark:hover:bg-zinc-600"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Prev/Next Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => paginate(-1)}
              className="p-3 rounded-2xl border border-[#F7DCE8] dark:border-blue-500/20 bg-white dark:bg-[#2a1d33] hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-sm hover:shadow-md cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => paginate(1)}
              className="p-3 rounded-2xl border border-[#F7DCE8] dark:border-blue-500/20 bg-white dark:bg-[#2a1d33] hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-sm hover:shadow-md cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const getProfileFormState = (p: ProfileSettings) => ({
  fullName: p.fullName || "Amelia Waruwu",
  avatarUrl: p.avatarUrl || "",
  heroBadgeId: p.heroBadge?.id || "Tersedia untuk Kolaborasi",
  heroBadgeEn: p.heroBadge?.en || "Available for Opportunities",
  heroTitleId: p.heroTitle?.id || "Halo, Saya Amel 🚀",
  heroTitleEn: p.heroTitle?.en || "Hello, I am Amel 🚀",
  heroSubtitleId: p.heroSubtitle?.id || "Full-Stack Web Developer & Frontend Specialist",
  heroSubtitleEn: p.heroSubtitle?.en || "Full-Stack Web Developer & Frontend Specialist",
  aboutCardTitleId: p.aboutCardTitle?.id || "Narasi Amelia",
  aboutCardTitleEn: p.aboutCardTitle?.en || "Amel's Narrative",
  aboutCardSubtitleId: p.aboutCardSubtitle?.id || "Full-Stack Engineer & Frontend Specialist",
  aboutCardSubtitleEn: p.aboutCardSubtitle?.en || "Full-Stack Engineer & Frontend Specialist",
  aboutMeId: p.aboutMe?.id || "",
  aboutMeEn: p.aboutMe?.en || "",
  cvUrl: p.cvUrl || "",
  aboutPhotosText: p.aboutPhotos ? p.aboutPhotos.join("\n") : "",
  contactEmail: p.contactEmail ?? "",
  contactLinkedin: p.contactLinkedin ?? "",
  contactWhatsapp: p.contactWhatsapp ?? "",
  contactGithub: p.contactGithub ?? "",
  contactInstagram: p.contactInstagram ?? "",
  footerQuoteId: p.footerQuote?.id || "Berkomitmen pada arsitektur bersih berkinerja tinggi",
  footerQuoteEn: p.footerQuote?.en || "Dedicated to high-performance clean architecture",
  languagesId: p.languages?.id ?? "",
  languagesEn: p.languages?.en ?? "",
});

export default function App() {
  // Lang & Theme states
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem("amel_portfolio_lang");
    return (saved as Language) || "id";
  });
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("amel_portfolio_theme");
    return (saved as Theme) || "light";
  });

  // Active view: 'public' | 'projects' | 'experiences' | 'login' | 'admin'
  const [view, setView] = useState<"public" | "projects" | "project" | "experiences" | "skills" | "certifications" | "education" | "login" | "admin">("public");
  const [projectId, setProjectId] = useState<string | null>(() => parseProjectId());
  const [activeSection, setActiveSection] = useState("home");


  // Loading States
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [loadingExperiences, setLoadingExperiences] = useState(true);
  const [loadingEducations, setLoadingEducations] = useState(true);
  const [loadingCertifications, setLoadingCertifications] = useState(true);

  // App data states
  const [profile, setProfile] = useState<ProfileSettings>({
    fullName: "Amelia Waruwu",
    avatarUrl: "",
    heroBadge: { id: "Tersedia untuk Kolaborasi", en: "Available for Opportunities" },
    heroTitle: { id: "Halo, Saya Amel 🚀", en: "Hello, I am Amel 🚀" },
    heroSubtitle: {
      id: "Full-Stack Web Developer & Frontend Specialist",
      en: "Full-Stack Web Developer & Frontend Specialist",
    },
    aboutCardTitle: { id: "Narasi Amelia", en: "Amel's Narrative" },
    aboutCardSubtitle: { id: "Full-Stack Engineer & Frontend Specialist", en: "Full-Stack Engineer & Frontend Specialist" },
    aboutMe: {
      id: "Saya adalah seorang Software Engineer yang berfokus pada pembuatan website modern berkualitas tinggi. Dengan keahlian mendalam di React, Node.js, dan Firebase, saya membangun sistem yang cepat, aman, dan responsif sesuai kebutuhan industri.",
      en: "I am a Software Engineer focused on crafting high-quality, modern web applications. With in-depth expertise in React, Node.js, and Firebase, I build fast, secure, and responsive systems customized for industry needs.",
    },
    cvUrl: "",
    aboutPhotos: [],
    contactEmail: "",
    contactLinkedin: "",
    contactWhatsapp: "",
    contactGithub: "",
    contactInstagram: "",
    footerQuote: {
      id: "Berkomitmen pada arsitektur bersih berkinerja tinggi",
      en: "Dedicated to high-performance clean architecture",
    },
  });
  const [allProjects, setProjects] = useState<Project[]>([]);
  const [allSkills, setSkills] = useState<Skill[]>([]);
  const [allExperiences, setExperiences] = useState<Experience[]>([]);
  const [allEducations, setEducations] = useState<Education[]>([]);
  const [allCertifications, setCertifications] = useState<Certification[]>([]);
  const [allCustomSections, setCustomSections] = useState<CustomSection[]>([]);

  // Admin sees every item in CMS order; the public page only sees visible ones.
  function cmsList<T extends { isVisible?: boolean; order?: number }>(list: T[]): T[] {
    const sorted: T[] = sortByOrder<T>(list);
    return view === "admin" ? sorted : sorted.filter((x) => isShown(x));
  }
  const projects = cmsList<Project>(allProjects);
  const skills = cmsList<Skill>(allSkills);
  // Newest first by default; a CMS order (once set) takes precedence.
  const experiences = cmsList<Experience>(
    [...allExperiences].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
  );
  const educations = cmsList<Education>(allEducations);
  const certifications = cmsList<Certification>(allCertifications);
  const customSections = cmsList<CustomSection>(allCustomSections);

  // Custom sections are rendered between Projects and Contact, so they fall
  // under the "Projects" menu item rather than adding more menu entries.
  const navItems = reboundNavItems.map((i) =>
    i.id === "projects" ? { ...i, covers: [...(i.covers || []), ...customSections.map((c) => c.slug)] } : i
  );
  const navItemsRef = useRef(navItems);
  navItemsRef.current = navItems;

  // Smooth wheel/touch scrolling (Lenis), same settings as the reference portfolio.
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      // Let modals and other inner scroll areas scroll natively.
      prevent: (node) => !!node.closest?.(".overflow-y-auto, .overflow-auto, textarea"),
    });
    lenisRef.current = lenis;
    let rafId = requestAnimationFrame(function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Scroll to a section, leaving room for the sticky navbar.
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -100 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  // Automatically sync Rebound pill highlight on scroll
  useEffect(() => {
    if (view !== "public") return;
    const handleScroll = () => {
      const scrollPos = window.scrollY + 250;
      const items = navItemsRef.current;
      // At the very bottom the last section (Contact) may never reach the trigger line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setActiveSection(items[items.length - 1].id);
        return;
      }
      // The active item owns the lowest section whose top has passed the trigger line,
      // so the gaps between sections keep the previous item highlighted.
      let best: { id: string; top: number } | null = null;
      for (const item of items) {
        for (const id of [item.id, ...(item.covers || [])]) {
          const el = document.getElementById(id);
          if (el && el.offsetTop <= scrollPos && (!best || el.offsetTop > best.top)) {
            best = { id: item.id, top: el.offsetTop };
          }
        }
      }
      if (best) setActiveSection(best.id);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [view]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Public Contact Form States
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState<"success" | "error" | null>(null);

  // Project Filter & Search
  const [projectFilter, setProjectFilter] = useState("All");
  const [projectSearchQuery, setProjectSearchQuery] = useState("");
  const [experienceSearchQuery, setExperienceSearchQuery] = useState("");

  // Admin Login Form States
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Admin CMS panel active tab: see ADMIN_TABS
  const [adminTab, setAdminTab] = useState<AdminTab>(() => parseAdminPath().tab || "profile");

  // CMS Form States (modal/add/edit states)
  const [isCmsModalOpen, setIsCmsModalOpen] = useState(false);
  const [cmsActionType, setCmsActionType] = useState<"add" | "edit">("add");
  const [cmsTargetId, setCmsTargetId] = useState<string | null>(null);

  // CMS Field Variables (Dynamic objects to avoid single variable clutter)
  const [projectForm, setProjectForm] = useState<{
    title: string;
    descId: string;
    descEn: string;
    imageUrl: string;
    demoUrl: string;
    repoUrl: string;
    skills: string[];
    gallery: string[];
  }>({ title: "", descId: "", descEn: "", imageUrl: "", demoUrl: "", repoUrl: "", skills: [], gallery: [] });

  const [projectFile, setProjectFile] = useState<File | null>(null);
  const [skillFile, setSkillFile] = useState<File | null>(null);

  const [skillForm, setSkillForm] = useState({ name: "", category: "Frontend", iconUrl: "" });
  const [eduForm, setEduForm] = useState({ institution: "", degree: "", startYear: "", endYear: "", gpa: "" });
  const [expForm, setExpForm] = useState({
    company: "",
    role: "",
    descId: "",
    descEn: "",
    startDate: "",
    endDate: "",
    imageUrl: "",
  });
  const [certForm, setCertForm] = useState({ title: "", issuer: "", credentialUrl: "", credentialId: "", featured: false, imageUrl: "", issuedAt: "", category: "certification" });
  const [profileForm, setProfileForm] = useState(() => getProfileFormState(profile));

  const [cmsSubmitting, setCmsSubmitting] = useState(false);
  const [cmsMessage, setCmsMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sync theme with DOM class list
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("amel_portfolio_theme", theme);
  }, [theme]);

  // Sync lang with localStorage
  useEffect(() => {
    localStorage.setItem("amel_portfolio_lang", lang);
  }, [lang]);

  // Compact rem scale for the public pages only (see .site-compact in index.css)
  useEffect(() => {
    const compact = view !== "admin" && view !== "login";
    document.documentElement.classList.toggle("site-compact", compact);
  }, [view]);

  // Load public data on mount
  useEffect(() => {
    fetchPublicData();
  }, []);

  // Sync view: only enter the admin panel once the server confirms the stored token
  const [routeReady, setRouteReady] = useState(false);
  useEffect(() => {
    const { wantsAdmin } = parseAdminPath();
    let cancelled = false;
    const done = () => setRouteReady(true);
    if (api.isAuthenticated()) {
      api.verifySession().then((ok) => {
        if (cancelled) return;
        if (ok && wantsAdmin) {
          setView("admin");
          fetchAdminData();
        } else {
          setView(wantsAdmin ? "login" : publicViewFromPath());
        }
        done();
      });
    } else {
      setView(wantsAdmin ? "login" : publicViewFromPath());
      done();
    }
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the address bar in step with the admin panel: /xadmin (login) and
  // /xadmin/panel/<tab>, so a refresh lands on the same tab.
  const firstRouteSyncRef = useRef(true);
  useEffect(() => {
    if (!routeReady) return;
    const detailPath =
      view === "project" && projectId ? `/projects/${encodeURIComponent(projectId)}` : DETAIL_PATHS[view as DetailView];
    const target =
      view === "admin" ? `/xadmin/panel/${adminTab}` : view === "login" ? "/xadmin" : detailPath || "/";
    const current = window.location.pathname.replace(/\/+$/, "") || "/";
    // The first sync only tidies the URL the page was opened with (no extra history entry).
    const method = firstRouteSyncRef.current ? "replaceState" : "pushState";
    firstRouteSyncRef.current = false;
    // Section anchors (#contact) only mean something on the landing page.
    if (current !== target) window.history[method](null, "", target + (detailPath ? "" : window.location.hash));
  }, [routeReady, view, adminTab, projectId]);

  // Back/forward buttons
  useEffect(() => {
    const onPop = () => {
      const { wantsAdmin, tab } = parseAdminPath();
      if (!wantsAdmin) {
        const next = publicViewFromPath();
        setProjectId(parseProjectId());
        setView(next);
        if (next !== "public") window.scrollTo({ top: 0 });
        return;
      }
      if (api.isAuthenticated()) {
        setView("admin");
        if (tab) setAdminTab(tab);
      } else {
        setView("login");
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Browser tab title follows the owner's name
  useEffect(() => {
    const name = profile.fullName?.trim() || "Amelia Waruwu";
    document.title =
      view === "admin" || view === "login"
        ? `Admin · ${name}`
        : view === "project"
          ? `${projects.find((p) => p.id === projectId)?.title?.trim() || (lang === "id" ? "Proyek" : "Project")} · ${name}`
        : view === "projects"
          ? `${lang === "id" ? "Proyek" : "Projects"} · ${name}`
          : view === "experiences"
            ? `${lang === "id" ? "Pengalaman" : "Experience"} · ${name}`
            : view === "skills"
              ? `${lang === "id" ? "Keahlian" : "Skills"} · ${name}`
              : view === "certifications"
                ? `${lang === "id" ? "Sertifikat & Prestasi" : "Certificates & Awards"} · ${name}`
                : view === "education"
                  ? `${lang === "id" ? "Pendidikan" : "Education"} · ${name}`
            : `${name} · Portfolio`;
  }, [profile.fullName, view, lang, projectId, projects]);

  // Intro splash: once per browser session, never on the admin routes
  const [showLoader, setShowLoader] = useState(() => {
    if (parseAdminPath().wantsAdmin) return false;
    try {
      return !sessionStorage.getItem("aw_intro_seen");
    } catch {
      return true;
    }
  });
  const finishLoader = () => {
    try {
      sessionStorage.setItem("aw_intro_seen", "1");
    } catch {}
    setShowLoader(false);
  };

  // Navbar slides away while scrolling down and returns on the way up
  const [navHidden, setNavHidden] = useState(false);
  useEffect(() => {
    if (view === "admin" || view === "login") {
      setNavHidden(false);
      return;
    }
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      if (y < 120) setNavHidden(false);
      else if (delta > 6) setNavHidden(true);
      else if (delta < -6) setNavHidden(false);
      if (Math.abs(delta) > 6) lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [view]);

  // Session expired while working in the admin panel -> back to the login form
  useEffect(() => {
    const onExpired = () => {
      setLoginError(lang === "id" ? "Sesi berakhir, silakan login lagi." : "Session expired, please sign in again.");
      setView("login");
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [lang]);

  const fetchPublicData = async () => {
    setLoadingProfile(true);
    setLoadingProjects(true);
    setLoadingSkills(true);
    setLoadingExperiences(true);
    setLoadingEducations(true);
    setLoadingCertifications(true);

    try {
      const p = await api.getProfile();
      setProfile(p);
      setProfileForm(getProfileFormState(p));
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProfile(false);
    }

    try {
      const proj = await api.getProjects();
      setProjects(proj);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProjects(false);
    }

    try {
      const sk = await api.getSkills();
      setSkills(sk);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSkills(false);
    }

    try {
      const exp = await api.getExperiences();
      setExperiences(exp);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingExperiences(false);
    }

    try {
      const edu = await api.getEducations();
      setEducations(edu);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingEducations(false);
    }

    try {
      const cert = await api.getCertifications();
      setCertifications(cert);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCertifications(false);
    }

    try {
      setCustomSections(await api.getCustomSections());
    } catch (e) {
      console.error(e);
    }
  };

  // Quiet reload of the CMS collections (no skeletons, profile form untouched).
  const refreshCollections = async () => {
    const [p, sk, ex, ed, ce, cs] = await Promise.allSettled([
      api.getProjects(),
      api.getSkills(),
      api.getExperiences(),
      api.getEducations(),
      api.getCertifications(),
      api.getCustomSections(),
    ]);
    if (p.status === "fulfilled") setProjects(p.value);
    if (sk.status === "fulfilled") setSkills(sk.value);
    if (ex.status === "fulfilled") setExperiences(ex.value);
    if (ed.status === "fulfilled") setEducations(ed.value);
    if (ce.status === "fulfilled") setCertifications(ce.value);
    if (cs.status === "fulfilled") setCustomSections(cs.value);
  };

  useEffect(() => {
    const onChange = () => refreshCollections();
    window.addEventListener(CMS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CMS_CHANGED_EVENT, onChange);
  }, []);

  const fetchAdminData = async () => {
    if (!api.isAuthenticated()) return;
    try {
      const list = await api.getContacts();
      setContacts(list);
    } catch (e) {
      console.error("Failed to load inbox", e);
    }
  };

  const t = translations[lang];

  // Helper to extract translation based on active language
  const textVal = (obj: any) => {
    if (!obj) return "";
    return obj[lang] || obj["id"] || obj["en"] || "";
  };

  // ---------------- HANDLERS ----------------

  const handleLanguageToggle = () => {
    setLang((l) => (l === "id" ? "en" : "id"));
  };

  const handleThemeToggle = () => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  };

  const handlePublicContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setContactSubmitting(true);
    setContactStatus(null);
    try {
      await api.submitContact(contactForm.name, contactForm.email, contactForm.message);
      setContactStatus("success");
      setContactForm({ name: "", email: "", message: "" });
    } catch {
      setContactStatus("error");
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      await api.login(loginEmail, loginPassword);
      setView("admin");
      setAdminTab("profile");
      await fetchAdminData();
      await fetchPublicData(); // Reload profile & details in admin
      // Setup profile fields
      setProfileForm(getProfileFormState(profile));
    } catch (err: any) {
      setLoginError(err.message || "Login failed");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = () => {
    api.logout();
    setView("public");
  };

  // Setup form fields on adding or editing
  const openCmsModal = (type: "add" | "edit", tab: typeof adminTab, entity: any = null) => {
    setCmsActionType(type);
    setCmsTargetId(entity ? entity.id : null);
    setCmsMessage(null);

    if (tab === "projects") {
      if (type === "edit" && entity) {
        setProjectForm({
          title: entity.title || "",
          descId: entity.description?.id || "",
          descEn: entity.description?.en || "",
          imageUrl: entity.imageUrl || "",
          demoUrl: entity.demoUrl || "",
          repoUrl: entity.repoUrl || "",
          skills: entity.skills || [],
          gallery: Array.isArray(entity.gallery) ? entity.gallery : [],
        });
      } else {
        setProjectForm({ title: "", descId: "", descEn: "", imageUrl: "", demoUrl: "", repoUrl: "", skills: [], gallery: [] });
      }
      setProjectFile(null);
      setSkillFile(null);
    } else if (tab === "skills") {
      if (type === "edit" && entity) {
        setSkillForm({ name: entity.name || "", category: entity.category || "Frontend", iconUrl: entity.iconUrl || "" });
      } else {
        setSkillForm({ name: "", category: "Frontend", iconUrl: "" });
      }
    } else if (tab === "experience" || tab === "education") {
      // Determine if target entity is education or experience
      if (entity) {
        if ("institution" in entity) {
          // Education
          setEduForm({
            institution: entity.institution || "",
            degree: entity.degree || "",
            startYear: String(entity.startYear || ""),
            endYear: String(entity.endYear || ""),
            gpa: entity.gpa || "",
          });
        } else {
          // Experience
          setExpForm({
            company: entity.company || "",
            role: entity.role || "",
            descId: entity.description?.id || "",
            descEn: entity.description?.en || "",
            startDate: entity.startDate || "",
            endDate: entity.endDate || "",
            imageUrl: entity.imageUrl || "",
          });
        }
      } else {
        // Defaults
        setEduForm({ institution: "", degree: "", startYear: "", endYear: "", gpa: "" });
        setExpForm({ company: "", role: "", descId: "", descEn: "", startDate: "", endDate: "", imageUrl: "" });
      }
    } else if (tab === "certs") {
      if (type === "edit" && entity) {
        setCertForm({
          title: entity.title || "",
          issuer: entity.issuer || "",
          credentialUrl: entity.credentialUrl || "",
          credentialId: entity.credentialId || "",
          featured: !!entity.featured,
          imageUrl: entity.imageUrl || "",
          issuedAt: entity.issuedAt || "",
          category: entity.category || "certification",
        });
      } else {
        setCertForm({ title: "", issuer: "", credentialUrl: "", credentialId: "", featured: false, imageUrl: "", issuedAt: "", category: "certification" });
      }
    }

    setIsCmsModalOpen(true);
  };

  // Submit Profile settings update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsSubmitting(true);
    setCmsMessage(null);
    try {
      const photosArray = profileForm.aboutPhotosText
        ? profileForm.aboutPhotosText
            .split("\n")
            .map((s) => s.trim())
            .filter((s) => s.length > 0)
        : profile.aboutPhotos;

      const payload: ProfileSettings = {
        fullName: profileForm.fullName,
        avatarUrl: profileForm.avatarUrl,
        heroBadge: { id: profileForm.heroBadgeId, en: profileForm.heroBadgeEn },
        heroTitle: { id: profileForm.heroTitleId, en: profileForm.heroTitleEn },
        heroSubtitle: { id: profileForm.heroSubtitleId, en: profileForm.heroSubtitleEn },
        aboutCardTitle: { id: profileForm.aboutCardTitleId, en: profileForm.aboutCardTitleEn },
        aboutCardSubtitle: { id: profileForm.aboutCardSubtitleId, en: profileForm.aboutCardSubtitleEn },
        aboutMe: { id: profileForm.aboutMeId, en: profileForm.aboutMeEn },
        cvUrl: profileForm.cvUrl || null,
        aboutPhotos: photosArray,
        contactEmail: profileForm.contactEmail,
        contactLinkedin: profileForm.contactLinkedin,
        contactWhatsapp: profileForm.contactWhatsapp,
        contactGithub: profileForm.contactGithub,
        contactInstagram: profileForm.contactInstagram,
        footerQuote: { id: profileForm.footerQuoteId, en: profileForm.footerQuoteEn },
        languages: { id: profileForm.languagesId, en: profileForm.languagesEn },
      };
      await api.updateProfile(payload);
      setProfile(payload);
      setCmsMessage({ type: "success", text: "Profile updated successfully!" });
      successAlert("Profil berhasil disimpan", "Perubahan profil sudah tampil di Beranda.");
    } catch (err: any) {
      setCmsMessage({ type: "error", text: err.message || "Failed to update profile" });
    } finally {
      setCmsSubmitting(false);
    }
  };

  // Submit Entity CRUD creation/updating
  const handleCmsSubmit = async (e: React.FormEvent, entityType: "project" | "skill" | "education" | "experience" | "cert") => {
    e.preventDefault();
    setCmsSubmitting(true);
    setCmsMessage(null);

    try {
      if (entityType === "project") {
        const payload = {
          title: projectForm.title,
          description: { id: projectForm.descId, en: projectForm.descEn },
          imageUrl: projectForm.imageUrl,
          demoUrl: projectForm.demoUrl || null,
          repoUrl: projectForm.repoUrl || null,
          skills: projectForm.skills,
          gallery: projectForm.gallery,
        };

        if (cmsActionType === "add") {
          const added = await api.createProject(payload, projectFile);
          setProjects((prev) => [...prev, added]);
        } else if (cmsTargetId) {
          const updated = await api.updateProject(cmsTargetId, payload, projectFile);
          setProjects((prev) => prev.map((p) => (p.id === cmsTargetId ? updated : p)));
        }
      } else if (entityType === "skill") {
        const payload = { name: skillForm.name, category: skillForm.category, iconUrl: skillForm.iconUrl || null };
        if (cmsActionType === "add") {
          const added = await api.createSkill(payload, skillFile);
          setSkills((prev) => [...prev, added]);
        } else if (cmsTargetId) {
          const updated = await api.updateSkill(cmsTargetId, payload, skillFile);
          setSkills((prev) => prev.map((s) => (s.id === cmsTargetId ? updated : s)));
        }
      } else if (entityType === "education") {
        const payload = {
          institution: eduForm.institution,
          degree: eduForm.degree,
          startYear: Number(eduForm.startYear),
          endYear: eduForm.endYear ? Number(eduForm.endYear) : null,
          gpa: eduForm.gpa.trim(),
        };
        if (cmsActionType === "add") {
          const added = await api.createEducation(payload);
          setEducations((prev) => [...prev, added]);
        } else if (cmsTargetId) {
          const updated = await api.updateEducation(cmsTargetId, payload);
          setEducations((prev) => prev.map((ed) => (ed.id === cmsTargetId ? updated : ed)));
        }
      } else if (entityType === "experience") {
        const payload = {
          company: expForm.company,
          role: expForm.role,
          description: { id: expForm.descId, en: expForm.descEn },
          startDate: expForm.startDate,
          endDate: expForm.endDate || null,
          imageUrl: expForm.imageUrl || "",
        };
        if (cmsActionType === "add") {
          const added = await api.createExperience(payload);
          setExperiences((prev) => [...prev, added]);
        } else if (cmsTargetId) {
          const updated = await api.updateExperience(cmsTargetId, payload);
          setExperiences((prev) => prev.map((ex) => (ex.id === cmsTargetId ? updated : ex)));
        }
      } else if (entityType === "cert") {
        const payload = {
          title: certForm.title,
          issuer: certForm.issuer,
          credentialUrl: certForm.credentialUrl || null,
          credentialId: certForm.credentialId.trim(),
          featured: certForm.featured,
          imageUrl: certForm.imageUrl || "",
          issuedAt: certForm.issuedAt || "",
          category: certForm.category as CertCategory,
        };
        if (cmsActionType === "add") {
          const added = await api.createCertification(payload);
          setCertifications((prev) => [...prev, added]);
        } else if (cmsTargetId) {
          const updated = await api.updateCertification(cmsTargetId, payload);
          setCertifications((prev) => prev.map((c) => (c.id === cmsTargetId ? updated : c)));
        }
      }

      setIsCmsModalOpen(false);
      const entityLabel = { project: "Proyek", skill: "Skill", education: "Data pendidikan", experience: "Pengalaman", cert: "Sertifikat" }[entityType];
      successAlert(
        cmsActionType === "add" ? `${entityLabel} berhasil ditambahkan` : `${entityLabel} berhasil diperbarui`,
        "Perubahan sudah tersimpan dan tampil di Beranda."
      );
      await fetchPublicData(); // Refresh list cleanly
    } catch (err: any) {
      setCmsMessage({ type: "error", text: err.message || "An error occurred" });
    } finally {
      setCmsSubmitting(false);
    }
  };

  // Delete handlers
  const handleDelete = async (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => {
    const label = { project: "proyek", skill: "skill", education: "data pendidikan", experience: "pengalaman", cert: "sertifikat", contact: "pesan" }[type];
    const name =
      type === "project" ? projects.find((x) => x.id === id)?.title
      : type === "skill" ? skills.find((x) => x.id === id)?.name
      : type === "cert" ? certifications.find((x) => x.id === id)?.title
      : undefined;
    const ok = await confirmDelete(
      label,
      name ? <>Data <b>{name.trim()}</b> akan dihapus permanen dan tidak bisa dikembalikan.</> : undefined
    );
    if (!ok) return;
    try {
      if (type === "project") {
        await api.deleteProject(id);
        setProjects((prev) => prev.filter((item) => item.id !== id));
      } else if (type === "skill") {
        await api.deleteSkill(id);
        setSkills((prev) => prev.filter((item) => item.id !== id));
      } else if (type === "education") {
        await api.deleteEducation(id);
        setEducations((prev) => prev.filter((item) => item.id !== id));
      } else if (type === "experience") {
        await api.deleteExperience(id);
        setExperiences((prev) => prev.filter((item) => item.id !== id));
      } else if (type === "cert") {
        await api.deleteCertification(id);
        setCertifications((prev) => prev.filter((item) => item.id !== id));
      } else if (type === "contact") {
        await api.deleteContact(id);
        setContacts((prev) => prev.filter((item) => item.id !== id));
      }
      successAlert(`${label.charAt(0).toUpperCase() + label.slice(1)} berhasil dihapus`, name ? <><b>{name.trim()}</b> sudah dihapus.</> : undefined);
    } catch (err: any) {
      noticeDialog("Gagal menghapus", err.message || "Terjadi kesalahan.");
    }
  };

  /** Leaves a detail page and lands back on the Home collage. */
  const openProject = (id: string) => {
    setProjectId(id);
    setView("project");
    window.scrollTo({ top: 0 });
  };

  const backToHome = () => {
    setView("public");
    setTimeout(() => scrollToSection("home"), 100);
  };

  // Categorize skills helper
  const groupedSkills = skills.reduce((acc: Record<string, Skill[]>, skill) => {
    const cat = skill.category || "Others";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  // Distinct Project tech filter list
  const uniqueFilterTags = ["All", ...Array.from(new Set(projects.flatMap((p) => p.skills || [])))];

  const filteredProjects = projects.filter((p) => {
    const matchesTag = projectFilter === "All" || p.skills?.includes(projectFilter);
    const matchesSearch =
      !projectSearchQuery ||
      p.title.toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
      textVal(p.description).toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
      (p.skills && p.skills.some((s) => s.toLowerCase().includes(projectSearchQuery.toLowerCase())));
    return matchesTag && matchesSearch;
  });

  return (
    <div className={`min-h-screen font-sans transition-all duration-300 ${view === "public" ? "pb-24 lg:pb-0" : ""} bg-pastel-wash text-slate-900 dark:bg-[#1e1424] dark:text-slate-100`}>
      {/* ---------------- NAVIGATION NAVBAR ---------------- */}
      {showLoader && <LoadingScreen name={profile.fullName?.trim() || "Amelia Waruwu"} onDone={finishLoader} />}
      {view !== "admin" && view !== "login" && <CustomCursor />}
      <ConfirmDialogHost />

      <motion.nav
        className="sticky top-3 z-50 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8"
        initial={false}
        animate={{ y: navHidden ? "-140%" : "0%", opacity: navHidden ? 0 : 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onFocusCapture={() => setNavHidden(false)}
      >
        <div className="rounded-full bg-white/90 dark:bg-[#1e1424]/90 border border-slate-200/60 dark:border-blue-500/20 backdrop-blur-2xl shadow-xl shadow-blue-500/5 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5 select-none cursor-pointer group"
            onDoubleClick={() => {
              if (api.isAuthenticated()) {
                setView("admin");
                setAdminTab("profile");
                fetchAdminData();
              } else {
                setView("login");
              }
            }}
            title="Double click for admin entry"
          >
            {/* Custom AW Continuous Wave Stroke Logo */}
            <div className="relative flex items-center justify-center p-1.5 rounded-2xl bg-slate-100 dark:bg-[#2a1d33] border border-slate-200 dark:border-blue-500/30 shadow-inner group-hover:scale-105 group-hover:border-blue-500/50 transition-all">
              <AWLogo className="w-8 h-6 sm:w-9 sm:h-7 text-slate-900 dark:text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-extrabold text-base sm:text-lg tracking-wider text-slate-900 dark:text-zinc-100 flex items-center leading-none">
                AW<span className="text-blue-600 dark:text-sky-400">.</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-medium tracking-widest text-slate-500 dark:text-zinc-400 uppercase hidden xs:inline sm:inline">
                Amelia Waruwu
              </span>
            </div>
          </motion.div>

          {/* Segmented Rebound Navigation Pill (Desktop) - border-0 to prevent stacking border */}
          {view === "public" && (
            <div className="hidden lg:flex items-center gap-1 bg-white/70 dark:bg-[#2f2139]/80 p-1.5 rounded-full transition-all duration-300 border border-blue-100 dark:border-blue-500/20 shadow-sm shadow-blue-200/40 backdrop-blur">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      scrollToSection(item.id);
                    }}
                    className={`px-5 py-2.5 rounded-full text-[13px] font-bold leading-normal transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/30 scale-105"
                        : "text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-blue-500/10 border-0 shadow-none"
                    }`}
                  >
                    <span>{lang === "id" ? item.labelId : item.labelEn}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Nav Controls & CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Lang Switch */}
            <button
              onClick={handleLanguageToggle}
              className="p-2 rounded-full border border-slate-200 dark:border-blue-500/20 bg-slate-100 dark:bg-[#2a1d33] hover:bg-slate-200 dark:hover:bg-[#33233f] text-slate-700 dark:text-zinc-200 transition-colors flex items-center gap-1.5 text-xs font-bold shadow-xs"
              title="Toggle Language"
              id="langToggleBtn"
            >
              <Languages size={14} className="text-blue-600 dark:text-sky-400" />
              <span className="hidden sm:inline">{lang === "id" ? "ID" : "EN"}</span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={handleThemeToggle}
              className="p-2 rounded-full border border-slate-200 dark:border-blue-500/20 bg-slate-100 dark:bg-[#2a1d33] hover:bg-slate-200 dark:hover:bg-[#33233f] text-slate-700 dark:text-zinc-200 transition-colors flex items-center justify-center shadow-xs"
              title="Toggle Theme"
              id="themeToggleBtn"
            >
              {theme === "dark" ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} className="text-blue-600" />}
            </button>

            {/* Admin/Login/Logout Switch */}
            {view === "projects" || view === "project" || view === "experiences" || view === "skills" || view === "certifications" || view === "education" ? (
              <button
                onClick={() => {
                  setView("public");
                  setTimeout(() => scrollToSection(view === "projects" || view === "project" ? "projects" : "home"), 100);
                }}
                className="px-4 py-2 rounded-full text-xs font-bold border border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-sky-300 hover:bg-blue-100 dark:hover:bg-blue-950/70 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>{lang === "id" ? "Kembali ke Beranda" : "Back to Home"}</span>
              </button>
            ) : view === "login" ? (
              <button
                onClick={() => setView("public")}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-slate-300 text-slate-700 dark:border-zinc-800 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                {t.adminBackToHome}
              </button>
            ) : view === "admin" ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setView("public")}
                  className="px-3 py-1.5 rounded-full text-xs font-bold border border-slate-300 text-slate-700 dark:border-zinc-800 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  {t.adminBackToHome}
                </button>
                <button
                  onClick={handleAdminLogout}
                  className="p-2 rounded-full bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                  title={t.navLogout}
                  id="logoutBtn"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : null}
          </div>
        </div>

      </motion.nav>

      {/* Mobile bottom navigation: always within thumb reach */}
      {view === "public" && (
        <nav
          aria-label={lang === "id" ? "Navigasi utama" : "Main navigation"}
          className="lg:hidden fixed bottom-3 inset-x-3 z-50 mx-auto max-w-md"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="grid grid-cols-3 gap-1 p-1.5 rounded-full bg-white/90 dark:bg-[#1e1424]/90 border border-blue-100 dark:border-blue-500/20 shadow-xl shadow-blue-500/10 dark:shadow-black/30 backdrop-blur-2xl">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              const Icon = item.id === "home" ? House : item.id === "projects" ? FolderKanban : Mail;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    scrollToSection(item.id);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[11px] font-bold transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/30"
                      : "text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  <span>{lang === "id" ? item.labelId : item.labelEn}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* ---------------- PUBLIC PORTFOLIO VIEW ---------------- */}
      {view === "public" && (
        <main className="overflow-x-hidden">
          <HomeSection
            onContact={() => scrollToSection("contact")}
            onOpenDetail={(page) => {
              setView(page);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            profile={profile}
            educations={educations}
            experiences={experiences}
            certifications={certifications}
            skills={skills}
            lang={lang}
          />
          <Suspense fallback={<SectionFallback />}>
          <ProjectsSection
            projects={projects}
            lang={lang}
            loading={loadingProjects}
            onSeeAll={() => {
              setView("projects");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />

          {/* CUSTOM CMS SECTIONS */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
            {customSections.map((section) => (
              <CustomSectionBlock key={section.id} section={section} lang={lang} />
            ))}
          </div>

          <ContactSection
            profile={profile}
            lang={lang}
            form={contactForm}
            setForm={setContactForm}
            onSubmit={handlePublicContactSubmit}
            submitting={contactSubmitting}
            status={contactStatus}
            labels={{
              name: t.contactName,
              email: t.contactEmail,
              message: t.contactMessage,
              submit: t.contactSubmit,
              submitting: t.contactSubmitting,
              success: t.contactSuccess,
              error: t.contactError,
            }}
          />
          <FooterSection
            profile={profile}
            quote={textVal(profile.footerQuote)}
            onAdmin={() => {
              if (api.isAuthenticated()) {
                setView("admin");
                setAdminTab("profile");
                fetchAdminData();
              } else {
                setView("login");
              }
            }}
          />
          </Suspense>
        </main>
      )}

      {/* ---------------- DEDICATED ALL PROJECTS VIEW ---------------- */}
      {view === "projects" && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 animate-fadeIn">
          {/* Top Back Navigation Bar & Header */}
          <div className="space-y-6 border-b border-slate-200 dark:border-blue-500/20 pb-8">
            <motion.button
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setView("public");
                setTimeout(() => scrollToSection("projects"), 100);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#2f2139] text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-blue-950/80 font-extrabold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
            >
              <ArrowLeft size={18} />
              <span>{lang === "id" ? "Kembali ke Beranda Utama" : "Back to Main Homepage"}</span>
            </motion.button>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>PROJECT REPOSITORY</span>
                </div>
                <h1 className="font-sans font-extrabold text-3xl sm:text-5xl tracking-tight bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
                  {lang === "id" ? "Galeri Proyek Lengkap" : "Full Projects Gallery"}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl">
                  {lang === "id"
                    ? "Eksplorasi seluruh karya portofolio, eksperimen teknis, dan aplikasi yang telah dibangun dengan berbagai teknologi modern."
                    : "Explore all portfolio projects, technical experiments, and applications built using modern web and software technologies."}
                </p>
              </div>

              <div className="text-right hidden md:block">
                <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                  {filteredProjects.length}
                </span>
                <p className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 tracking-wider">
                  {lang === "id" ? "Proyek Ditampilkan" : "Projects Shown"}
                </p>
              </div>
            </div>
          </div>

          {/* Search Bar & Category Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white/80 dark:bg-[#2a1d33]/80 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-blue-500/20 backdrop-blur-xl shadow-lg">
            {/* Search Input Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input
                type="text"
                value={projectSearchQuery}
                onChange={(e) => setProjectSearchQuery(e.target.value)}
                placeholder={lang === "id" ? "Cari nama proyek, teknologi, atau deskripsi..." : "Search project name, tech stack, or details..."}
                className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 dark:border-blue-500/30 bg-slate-50 dark:bg-[#24182c] text-sm font-medium placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors"
              />
              {projectSearchQuery && (
                <button
                  onClick={() => setProjectSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-400 cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              {uniqueFilterTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setProjectFilter(tag)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold leading-normal whitespace-nowrap transition-all duration-300 cursor-pointer ${
                    projectFilter === tag
                      ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/30 scale-105"
                      : "bg-slate-100 dark:bg-[#24182c] text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-sky-300 border border-slate-200/50 dark:border-blue-500/10"
                  }`}
                >
                  {tag === "All" ? t.projectsFilterAll : tag}
                </button>
              ))}
            </div>
          </div>

          {/* Project Grid */}
          {loadingProjects ? (
            <ProjectGridSkeleton />
          ) : filteredProjects.length === 0 ? (
            <div className="py-20 text-center space-y-4 bg-white/50 dark:bg-[#2a1d33]/50 rounded-3xl border border-dashed border-slate-300 dark:border-blue-500/20">
              <Briefcase size={48} className="mx-auto text-slate-300 dark:text-blue-500/40" />
              <p className="text-base font-bold text-slate-500 dark:text-zinc-400">
                {lang === "id" ? "Tidak ada proyek yang sesuai dengan pencarian Anda." : "No projects found matching your search criteria."}
              </p>
              <button
                onClick={() => {
                  setProjectFilter("All");
                  setProjectSearchQuery("");
                }}
                className="px-5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-bold hover:bg-blue-100 transition-colors cursor-pointer"
              >
                {lang === "id" ? "Reset Filter" : "Reset Filters"}
              </button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence>
                {filteredProjects.map((proj, idx) => (
                  <motion.div
                    key={proj.id}
                    layout
                    initial={{ opacity: 0, y: 25, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    whileHover={{ y: -8 }}
                    className="group flex flex-col justify-between rounded-[28px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33]/90 p-7 sm:p-8 shadow-md hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/50 dark:hover:border-blue-400/40 transition-all duration-300 overflow-hidden"
                  >
                    <div className="space-y-6 flex-grow flex flex-col">
                      {/* Top Header: Logo + Project Title + Pill Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          {/* Thumbnail / Image Logo Box */}
                          <div className="w-16 h-16 rounded-2xl border border-slate-200/80 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 p-2 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 overflow-hidden">
                            <img
                              src={proj.imageUrl}
                              alt={proj.title}
                              referrerPolicy="no-referrer"
                              className="object-contain w-full h-full rounded-xl"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            {/* Kategori Proyek / Brand */}
                            <p className="font-bold text-xs sm:text-sm tracking-wider uppercase text-slate-500 dark:text-zinc-400">
                              {proj.skills && proj.skills[0] ? proj.skills[0] : "Featured Project"}
                            </p>
                            {/* Nama Proyek */}
                            <h4 className="font-sans font-extrabold text-xl sm:text-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 dark:from-blue-400 dark:via-sky-300 dark:to-cyan-400 bg-clip-text text-transparent leading-snug">
                              {proj.title}
                            </h4>
                          </div>
                        </div>

                        {/* Pill Badge */}
                        <div className="flex items-center gap-2 self-start">
                          <span className="rounded-full px-4 py-1 text-xs font-extrabold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40 whitespace-nowrap shadow-2xs">
                            Portofolio
                          </span>
                        </div>
                      </div>

                      {/* Deskripsi dengan Bullet poin */}
                      <div className="border-t border-slate-100 dark:border-blue-500/10 pt-4 flex-grow">
                        <ul className="space-y-2.5">
                          {parseBulletPoints(textVal(proj.description)).map((point, pIdx) => (
                            <li
                              key={pIdx}
                              className="flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed font-sans"
                            >
                              <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 mt-1.5 shrink-0 shadow-sm shadow-blue-500/50" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Tech Stack Badges */}
                      {proj.skills && proj.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-blue-500/10">
                          {proj.skills.map((s, index) => (
                            <motion.span
                              key={index}
                              whileHover={{ scale: 1.05 }}
                              className="px-3 py-1 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/40 transition-colors"
                            >
                              {s}
                            </motion.span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Open the project's own page */}
                    <button
                      onClick={() => openProject(proj.id)}
                      className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl border-2 border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-sky-300 text-xs sm:text-sm font-extrabold hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
                    >
                      {lang === "id" ? "Lihat Detail" : "See Details"}
                      <ArrowRight size={16} />
                    </button>

                    {/* Bottom Action Buttons */}
                    <div className="border-t border-slate-100 dark:border-blue-500/10 pt-4 mt-5 flex items-center justify-between gap-6">
                      {proj.repoUrl ? (
                        <motion.a
                          whileHover={{ x: 3 }}
                          href={proj.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group/link"
                        >
                          <Github size={18} className="group-hover/link:scale-110 transition-transform text-blue-600 dark:text-blue-400" />
                          <span>Lihat Kode</span>
                        </motion.a>
                      ) : (
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-400 dark:text-zinc-600 cursor-not-allowed">
                          <Github size={18} />
                          <span>Lihat Kode</span>
                        </span>
                      )}

                      {proj.demoUrl ? (
                        <motion.a
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          href={proj.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-blue-500/30 transition-all"
                        >
                          <span>Aplikasi Langsung</span>
                          <ExternalLink size={16} />
                        </motion.a>
                      ) : (
                        <span className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 text-xs sm:text-sm font-bold cursor-not-allowed">
                          <span>Aplikasi Langsung</span>
                          <ExternalLink size={16} />
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          <footer className="border-t border-slate-200 dark:border-blue-500/20 pt-8 text-center text-xs text-slate-500 dark:text-zinc-400">
            <p>© {new Date().getFullYear()} • Amel's Portfolio. Built with React & Tailwind CSS.</p>
          </footer>
        </main>
      )}

      {/* ---------------- DEDICATED ALL EXPERIENCES VIEW ---------------- */}
      {view === "experiences" && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8 animate-fadeIn">
          {/* Top Back Navigation Bar & Header */}
          <div className="space-y-6 border-b border-slate-200 dark:border-blue-500/20 pb-8">
            <motion.button
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setView("public");
                setTimeout(() => scrollToSection("home"), 100);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#2f2139] text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-blue-950/80 font-extrabold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
            >
              <ArrowLeft size={18} />
              <span>{lang === "id" ? "Kembali ke Beranda Utama" : "Back to Main Homepage"}</span>
            </motion.button>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>CAREER CHRONOLOGY</span>
                </div>
                <h1 className="font-sans font-extrabold text-3xl sm:text-5xl tracking-tight bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
                  {lang === "id" ? "Pengalaman Kerja Lengkap" : "Full Career Journey"}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl">
                  {lang === "id"
                    ? "Rincian kronologi riwayat profesional, peran, serta kontribusi nyata yang telah dicapai dalam setiap perjalanan karier."
                    : "Detailed chronological record of professional roles, responsibilities, and key achievements throughout career journey."}
                </p>
              </div>

              <div className="text-right hidden md:block">
                <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                  {experiences.length}
                </span>
                <p className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 tracking-wider">
                  {lang === "id" ? "Posisi / Peran" : "Roles Recorded"}
                </p>
              </div>
            </div>
          </div>

          {/* Search Bar Box */}
          <div className="bg-white/80 dark:bg-[#2a1d33]/80 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-blue-500/20 backdrop-blur-xl shadow-lg">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input
                type="text"
                value={experienceSearchQuery}
                onChange={(e) => setExperienceSearchQuery(e.target.value)}
                placeholder={lang === "id" ? "Cari posisi, nama perusahaan, atau keahlian..." : "Search role, company name, or achievements..."}
                className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 dark:border-blue-500/30 bg-slate-50 dark:bg-[#24182c] text-sm font-medium placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors"
              />
              {experienceSearchQuery && (
                <button
                  onClick={() => setExperienceSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-400 cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Full Experience Timeline */}
          {loadingExperiences ? (
            <TimelineSkeleton />
          ) : experiences.length === 0 ? (
            <div className="py-20 text-center space-y-4 bg-white/50 dark:bg-[#2a1d33]/50 rounded-3xl border border-dashed border-slate-300 dark:border-blue-500/20">
              <Briefcase size={48} className="mx-auto text-slate-300 dark:text-blue-500/40" />
              <p className="text-base font-bold text-slate-500 dark:text-zinc-400">{t.noData}</p>
            </div>
          ) : (
            <Suspense fallback={<TimelineSkeleton />}>
              <div className="grid md:grid-cols-2 gap-5">
                {experiences
                  .filter((exp) => {
                  if (!experienceSearchQuery) return true;
                  const q = experienceSearchQuery.toLowerCase();
                  return (
                    exp.company.toLowerCase().includes(q) ||
                    exp.role.toLowerCase().includes(q) ||
                    textVal(exp.description).toLowerCase().includes(q)
                  );
                })
                  .map((exp) => (
                    <ExperienceCard
                      key={exp.id}
                      company={exp.company}
                      role={exp.role}
                      imageUrl={exp.imageUrl}
                      startDate={exp.startDate}
                      endDate={exp.endDate}
                      current={!exp.endDate}
                      points={parseBulletPoints(textVal(exp.description))}
                      lang={lang}
                    />
                  ))}
              </div>
            </Suspense>
          )}

          <footer className="border-t border-slate-200 dark:border-blue-500/20 pt-8 text-center text-xs text-slate-500 dark:text-zinc-400">
            <p>© {new Date().getFullYear()} • Amel's Portfolio. Built with React & Tailwind CSS.</p>
          </footer>
        </main>
      )}

      {/* ---------------- SINGLE PROJECT PAGE (/projects/<id>) ---------------- */}
      {view === "project" &&
        (() => {
          const idx = projects.findIndex((p) => p.id === projectId);
          if (idx < 0) return loadingProjects ? <SectionFallback /> : <ProjectNotFound lang={lang} onAll={() => setView("projects")} />;
          return (
            <Suspense fallback={<SectionFallback />}>
              <ProjectDetailPage
                project={projects[idx]}
                index={idx}
                total={projects.length}
                lang={lang}
                onBack={() => {
                  setView("public");
                  setTimeout(() => scrollToSection("projects"), 100);
                }}
                onAll={() => {
                  setView("projects");
                  window.scrollTo({ top: 0 });
                }}
              />
            </Suspense>
          );
        })()}

      {/* ---------------- DETAIL PAGES OPENED FROM THE HOME CARDS ---------------- */}
      {(view === "skills" || view === "certifications" || view === "education") && (
        <Suspense fallback={<SectionFallback />}>
          {view === "skills" && <SkillsPage skills={skills} lang={lang} onBack={backToHome} />}
          {view === "certifications" && <CertificationsPage certifications={certifications} lang={lang} onBack={backToHome} />}
          {view === "education" && <EducationPage educations={educations} lang={lang} onBack={backToHome} />}
        </Suspense>
      )}

      {/* ---------------- ADMIN LOGIN PANEL VIEW ---------------- */}
      {view === "login" && (
        <div className="max-w-md mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 rounded-3xl border border-slate-200/60 dark:border-zinc-900/60 bg-white dark:bg-zinc-900/40 space-y-6"
          >
            <div className="space-y-2 text-center">
              <h2 className="font-sans font-extrabold text-2xl tracking-tight text-slate-900 dark:text-zinc-50">
                {t.adminLoginTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                {t.adminLoginSub}
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  {t.adminEmailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none"
                  placeholder="name@example.com"
                />
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  {t.adminPasswordLabel}
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 text-xs flex items-center gap-2 border border-red-200 dark:border-red-950">
                  <AlertCircle size={14} />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-500 text-white font-semibold transition-colors flex items-center justify-center gap-2"
                id="submitLoginBtn"
              >
                <span>{loginLoading ? t.adminLogining : t.adminLoginBtn}</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* ---------------- ADMIN CMS DASHBOARD VIEW ---------------- */}
      <Suspense fallback={null}>
      {view === "admin" && (
        <AdminDashboard
          adminTab={adminTab}
          setAdminTab={setAdminTab}
          profile={profile}
          profileForm={profileForm}
          setProfileForm={setProfileForm}
          handleProfileUpdate={handleProfileUpdate}
          getProfileFormState={getProfileFormState}
          cmsSubmitting={cmsSubmitting}
          cmsMessage={cmsMessage}
          projects={projects}
          skills={skills}
          educations={educations}
          experiences={experiences}
          certifications={certifications}
          contacts={contacts}
          customSections={customSections}
          lang={lang}
          openCmsModal={openCmsModal}
          handleDelete={handleDelete}
          t={t}
        />
      )}

      {/* ---------------- CMS CRUD DYNAMIC MODAL ---------------- */}
      {view === "admin" && (
      <CmsModal
        isOpen={isCmsModalOpen}
        onClose={() => setIsCmsModalOpen(false)}
        adminTab={adminTab}
        cmsActionType={cmsActionType}
        projectForm={projectForm}
        setProjectForm={setProjectForm}
        skillForm={skillForm}
        setSkillForm={setSkillForm}
        eduForm={eduForm}
        setEduForm={setEduForm}
        expForm={expForm}
        setExpForm={setExpForm}
        certForm={certForm}
        setCertForm={setCertForm}
        skills={skills}
        handleCmsSubmit={handleCmsSubmit}
        cmsSubmitting={cmsSubmitting}
        t={t}
      />
      )}
      </Suspense>
    </div>
  );
}
