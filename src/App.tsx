/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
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
  ArrowLeft
} from "lucide-react";
import { api } from "./lib/api";
import { translations, Language, Theme } from "./lib/translations";
import {
  Project,
  Skill,
  Education,
  Experience,
  Certification,
  Contact,
  ProfileSettings
} from "./types";
import {
  BentoSkeleton,
  TimelineSkeleton,
  ProjectGridSkeleton,
  ProfileSkeleton,
  SkeletonBlock
} from "./components/SkeletonLoader";
import { AboutPhotoCarousel, convertDriveToDirectImage, getSkillIconUrl } from "./components/AboutPhotoCarousel";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { CmsModal } from "./components/admin/CmsModal";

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
    {/* A Crossbar Pill in Blue (#3B82F6) */}
    <path
      d="M 11 26 L 25 26"
      stroke="#3B82F6"
      strokeWidth="4.8"
      strokeLinecap="round"
    />
    {/* W Valley Circle Accent Dot in Blue (#3B82F6) */}
    <circle cx="33.5" cy="27" r="3.8" fill="#3B82F6" />
  </svg>
);

const reboundNavItems = [
  { id: "home", labelId: "Beranda", labelEn: "Home" },
  { id: "about", labelId: "Tentang", labelEn: "About" },
  { id: "education", labelId: "Pendidikan", labelEn: "Education" },
  { id: "resume", labelId: "Pengalaman", labelEn: "Experience" },
  { id: "projects", labelId: "Proyek", labelEn: "Projects" },
  { id: "skills", labelId: "Keahlian", labelEn: "Skills" },
  { id: "certifications", labelId: "Sertifikat", labelEn: "Certifications" },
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
                  ? "w-6 h-3.5 rounded-full bg-slate-900 dark:bg-blue-400 shadow-md scale-105"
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
              className="p-3 rounded-2xl border border-[#E5E7EB] dark:border-blue-500/20 bg-white dark:bg-[#131d38] hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-sm hover:shadow-md cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => paginate(1)}
              className="p-3 rounded-2xl border border-[#E5E7EB] dark:border-blue-500/20 bg-white dark:bg-[#131d38] hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-sm hover:shadow-md cursor-pointer"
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
  contactEmail: p.contactEmail || "ameliawaruwu50@gmail.com",
  contactLinkedin: p.contactLinkedin || "https://linkedin.com",
  contactWhatsapp: p.contactWhatsapp || "https://wa.me/6281234567890",
  contactGithub: p.contactGithub || "https://github.com",
  contactInstagram: p.contactInstagram || "https://instagram.com",
  footerQuoteId: p.footerQuote?.id || "Berkomitmen pada arsitektur bersih berkinerja tinggi",
  footerQuoteEn: p.footerQuote?.en || "Dedicated to high-performance clean architecture",
});

export default function App() {
  // Lang & Theme states
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem("amel_portfolio_lang");
    return (saved as Language) || "id";
  });
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("amel_portfolio_theme");
    return (saved as Theme) || "dark";
  });

  // Active view: 'public' | 'projects' | 'experiences' | 'login' | 'admin'
  const [view, setView] = useState<"public" | "projects" | "experiences" | "login" | "admin">("public");
  const [activeSection, setActiveSection] = useState("home");

  // Automatically sync Rebound pill highlight on scroll
  useEffect(() => {
    if (view !== "public") return;
    const handleScroll = () => {
      const scrollPos = window.scrollY + 250;
      for (const item of reboundNavItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [view]);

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
    contactEmail: "ameliawaruwu50@gmail.com",
    contactLinkedin: "https://linkedin.com",
    contactWhatsapp: "https://wa.me/6281234567890",
    contactGithub: "https://github.com",
    contactInstagram: "https://instagram.com",
    footerQuote: {
      id: "Berkomitmen pada arsitektur bersih berkinerja tinggi",
      en: "Dedicated to high-performance clean architecture",
    },
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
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

  // Admin CMS panel active tab: 'profile' | 'projects' | 'skills' | 'timeline' | 'certs' | 'inbox'
  const [adminTab, setAdminTab] = useState<"profile" | "projects" | "skills" | "timeline" | "certs" | "inbox">("profile");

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
  }>({ title: "", descId: "", descEn: "", imageUrl: "", demoUrl: "", repoUrl: "", skills: [] });

  const [projectFile, setProjectFile] = useState<File | null>(null);
  const [skillFile, setSkillFile] = useState<File | null>(null);

  const [skillForm, setSkillForm] = useState({ name: "", category: "Frontend", iconUrl: "" });
  const [eduForm, setEduForm] = useState({ institution: "", degree: "", startYear: "", endYear: "" });
  const [expForm, setExpForm] = useState({
    company: "",
    role: "",
    descId: "",
    descEn: "",
    startDate: "",
    endDate: "",
  });
  const [certForm, setCertForm] = useState({ title: "", issuer: "", credentialUrl: "" });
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

  // Load public data on mount
  useEffect(() => {
    fetchPublicData();
  }, []);

  // Sync view if logged in
  useEffect(() => {
    if (api.isAuthenticated()) {
      setView("admin");
      fetchAdminData();
    } else {
      setView("public");
    }
  }, []);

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
  };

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
        });
      } else {
        setProjectForm({ title: "", descId: "", descEn: "", imageUrl: "", demoUrl: "", repoUrl: "", skills: [] });
      }
      setProjectFile(null);
      setSkillFile(null);
    } else if (tab === "skills") {
      if (type === "edit" && entity) {
        setSkillForm({ name: entity.name || "", category: entity.category || "Frontend", iconUrl: entity.iconUrl || "" });
      } else {
        setSkillForm({ name: "", category: "Frontend", iconUrl: "" });
      }
    } else if (tab === "timeline") {
      // Determine if target entity is education or experience
      if (entity) {
        if ("institution" in entity) {
          // Education
          setEduForm({
            institution: entity.institution || "",
            degree: entity.degree || "",
            startYear: String(entity.startYear || ""),
            endYear: String(entity.endYear || ""),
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
          });
        }
      } else {
        // Defaults
        setEduForm({ institution: "", degree: "", startYear: "", endYear: "" });
        setExpForm({ company: "", role: "", descId: "", descEn: "", startDate: "", endDate: "" });
      }
    } else if (tab === "certs") {
      if (type === "edit" && entity) {
        setCertForm({
          title: entity.title || "",
          issuer: entity.issuer || "",
          credentialUrl: entity.credentialUrl || "",
        });
      } else {
        setCertForm({ title: "", issuer: "", credentialUrl: "" });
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
      };
      await api.updateProfile(payload);
      setProfile(payload);
      setCmsMessage({ type: "success", text: "Profile updated successfully!" });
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
      await fetchPublicData(); // Refresh list cleanly
    } catch (err: any) {
      setCmsMessage({ type: "error", text: err.message || "An error occurred" });
    } finally {
      setCmsSubmitting(false);
    }
  };

  // Delete handlers
  const handleDelete = async (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus data ini? / Are you sure you want to delete this?")) return;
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
    } catch (err: any) {
      alert("Failed to delete item: " + err.message);
    }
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
      p.description.toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
      (p.skills && p.skills.some((s) => s.toLowerCase().includes(projectSearchQuery.toLowerCase())));
    return matchesTag && matchesSearch;
  });

  return (
    <div className="min-h-screen font-sans transition-all duration-300 bg-slate-50 text-slate-900 dark:bg-[#0c1222] dark:text-slate-100">
      {/* ---------------- NAVIGATION NAVBAR ---------------- */}
      <nav className="sticky top-3 z-50 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 transition-all duration-300">
        <div className="rounded-full bg-white/90 dark:bg-[#0c1222]/90 border border-slate-200/60 dark:border-blue-500/20 backdrop-blur-2xl shadow-xl shadow-blue-500/5 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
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
            <div className="relative flex items-center justify-center p-1.5 rounded-2xl bg-slate-100 dark:bg-[#131d38] border border-slate-200 dark:border-blue-500/30 shadow-inner group-hover:scale-105 group-hover:border-blue-500/50 transition-all">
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
            <div className="hidden lg:flex items-center gap-1 bg-slate-100/80 dark:bg-[#162244]/80 p-1.5 rounded-full transition-all duration-300 border-0 shadow-none">
              {reboundNavItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs font-bold leading-normal transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 via-blue-500 to-sky-600 text-white shadow-md shadow-blue-500/30 scale-105"
                        : "text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white hover:bg-white/90 dark:hover:bg-blue-950/60 border-0 shadow-none"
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
              className="p-2 rounded-full border border-slate-200 dark:border-blue-500/20 bg-slate-100 dark:bg-[#131d38] hover:bg-slate-200 dark:hover:bg-[#18264a] text-slate-700 dark:text-zinc-200 transition-colors flex items-center gap-1.5 text-xs font-bold shadow-xs"
              title="Toggle Language"
              id="langToggleBtn"
            >
              <Languages size={14} className="text-blue-600 dark:text-sky-400" />
              <span className="hidden sm:inline">{lang === "id" ? "ID" : "EN"}</span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={handleThemeToggle}
              className="p-2 rounded-full border border-slate-200 dark:border-blue-500/20 bg-slate-100 dark:bg-[#131d38] hover:bg-slate-200 dark:hover:bg-[#18264a] text-slate-700 dark:text-zinc-200 transition-colors flex items-center justify-center shadow-xs"
              title="Toggle Theme"
              id="themeToggleBtn"
            >
              {theme === "dark" ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} className="text-blue-600" />}
            </button>

            {/* Admin/Login/Logout Switch */}
            {view === "projects" || view === "experiences" ? (
              <button
                onClick={() => {
                  setView("public");
                  setTimeout(() => document.getElementById(view === "projects" ? "projects" : "resume")?.scrollIntoView({ behavior: "smooth" }), 100);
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

        {/* Mobile Segmented Scrolling Pill - border-0 & shadow-none to prevent double border */}
        {view === "public" && (
          <div className="flex lg:hidden items-center gap-1 overflow-x-auto scrollbar-none py-1.5 px-2 mt-2 bg-slate-100/85 dark:bg-[#162244]/80 rounded-full border-0 shadow-none max-w-full justify-start sm:justify-center transition-all duration-300">
            {reboundNavItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`px-3.5 py-2 sm:py-2.5 rounded-full text-[11px] font-bold leading-normal whitespace-nowrap transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 via-blue-500 to-sky-600 text-white shadow-md shadow-blue-500/30 scale-105"
                      : "text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white hover:bg-white/90 dark:hover:bg-blue-950/60 border-0 shadow-none"
                  }`}
                >
                  {lang === "id" ? item.labelId : item.labelEn}
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* ---------------- PUBLIC PORTFOLIO VIEW ---------------- */}
      {view === "public" && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-24">
          {/* HERO SECTION (Reference Poppins Split-Grid Layout) */}
          <section id="home" className="min-h-[75vh] flex items-center py-12 lg:py-20 relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-blue-500/20 bg-gradient-to-b from-white via-slate-50 to-white dark:from-[#111936] dark:via-[#162143] dark:to-[#0f1730] shadow-2xl p-6 sm:p-12 lg:p-16 bg-grid-pattern">
            {/* Glow Orbs */}
            <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/15 dark:bg-blue-500/15 rounded-full blur-3xl pointer-events-none animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 translate-x-1/3 translate-y-1/3 w-80 h-80 bg-sky-600/15 dark:bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

            {loadingProfile ? (
              <div className="w-full">
                <ProfileSkeleton />
              </div>
            ) : (
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
                {/* Left Column: Typography & Badges */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7 }}
                  className="lg:col-span-7 space-y-6 text-left"
                >
                  {/* Status Pill Badge */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-500/30 text-xs sm:text-sm text-blue-700 dark:text-blue-300 font-medium shadow-sm">
                    <Sparkles size={14} className="text-blue-500 dark:text-blue-400 animate-pulse" />
                    <span>{textVal(profile.heroBadge) || "Available for Opportunities"}</span>
                  </div>

                  {/* Main Title (High Contrast Poppins with Gradient) */}
                  <h1 className="font-sans font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.1] bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent drop-shadow-sm">
                    {textVal(profile.heroTitle).replace("Hello, I am ", "").replace("Halo, Saya ", "").replace(" 🚀", "") || profile.fullName || "Amelia Waruwu"}
                  </h1>

                  {/* Role / Tech Tags Pill Row (Split with dots) */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                    {textVal(profile.heroSubtitle).split("&").map((tag, idx, arr) => (
                      <React.Fragment key={idx}>
                        <span>{tag.trim()}</span>
                        {idx < arr.length - 1 && <span className="w-1.5 h-1.5 rounded-full bg-blue-500/60" />}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Description Paragraph */}
                  <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed max-w-xl font-normal">
                    {textVal(profile.aboutMe)}
                  </p>

                  {/* CTA Buttons Row */}
                  {profile.cvUrl && (
                    <div className="flex flex-wrap items-center gap-4 pt-4">
                      <a
                        href={profile.cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-7 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm sm:text-base transition-all shadow-lg shadow-blue-600/25 flex items-center gap-2.5 group hover:shadow-blue-600/40 hover:-translate-y-0.5"
                        id="viewCvBtn"
                      >
                        <Eye size={18} className="group-hover:scale-110 transition-transform" />
                        <span>{t.heroCtaCv}</span>
                      </a>
                    </div>
                  )}
                </motion.div>

                {/* Right Column: Interactive Orbit Portrait with Floating Glassmorphic Badges */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="lg:col-span-5 flex items-center justify-center relative py-10"
                >
                  {/* Orbit Ring 1 */}
                  <div className="absolute w-72 sm:w-88 h-72 sm:h-88 rounded-full border border-blue-500/20 dark:border-blue-400/20 animate-[spin_30s_linear_infinite] pointer-events-none">
                    <div className="w-3 h-3 rounded-full bg-blue-500 absolute -top-1.5 left-1/2 -translate-x-1/2 shadow-lg shadow-blue-500" />
                  </div>

                  {/* Orbit Ring 2 */}
                  <div className="absolute w-96 sm:w-112 h-96 sm:h-112 rounded-full border border-sky-500/15 dark:border-sky-400/15 animate-[spin_45s_linear_infinite_reverse] pointer-events-none hidden sm:block">
                    <div className="w-2.5 h-2.5 rounded-full bg-sky-400 absolute top-1/2 -right-1 -translate-y-1/2 shadow-lg shadow-sky-500" />
                  </div>

                  {/* Central Avatar / Portrait Box */}
                  <div className="relative w-56 sm:w-68 h-56 sm:h-68 rounded-full bg-gradient-to-tr from-blue-600 via-blue-500 to-sky-600 p-1.5 shadow-2xl shadow-blue-500/30">
                    <div className="w-full h-full rounded-full bg-slate-950 overflow-hidden flex items-center justify-center relative">
                      {profile.avatarUrl ? (
                        <img
                          src={convertDriveToDirectImage(profile.avatarUrl)}
                          alt={profile.fullName || "Avatar"}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <>
                          {/* Portrait / Illustration */}
                          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/40 to-slate-950 z-10 opacity-30" />
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#0d152f] text-white text-center p-6 select-none relative">
                            {/* Interactive Monogram Portrait */}
                            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-blue-500 to-sky-600 flex items-center justify-center shadow-xl mb-3 border border-blue-300/30">
                              <span className="font-sans font-extrabold text-4xl sm:text-5xl tracking-tighter text-white">
                                {(profile.fullName || "Amelia Waruwu").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                            <span className="font-bold text-sm sm:text-base text-zinc-100">{profile.fullName || "Amelia Waruwu"}</span>
                            <span className="text-[11px] text-sky-300 font-mono mt-0.5">&lt;Code & Design /&gt;</span>
                          </div>
                        </>
                      )}
                    </div>

                  {/* Floating Badge Top Left */}
                  <motion.div
                    animate={{ y: [-6, 6, -6] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="absolute top-4 left-0 sm:-left-6 px-4 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-blue-500/30 backdrop-blur-xl shadow-xl flex items-center gap-3 z-20"
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center font-mono font-bold text-sm">
                      &#123;&#125;
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Backend Arch</div>
                      <div className="text-[10px] sm:text-xs text-slate-500 dark:text-zinc-400">Node.js & Firebase</div>
                    </div>
                  </motion.div>

                  {/* Floating Badge Bottom Right */}
                  <motion.div
                    animate={{ y: [6, -6, 6] }}
                    transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                    className="absolute bottom-4 right-0 sm:-right-6 px-4 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-blue-500/30 backdrop-blur-xl shadow-xl flex items-center gap-3 z-20"
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center font-mono font-bold text-sm">
                      &lt;/&gt;
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Frontend Dev</div>
                      <div className="text-[10px] sm:text-xs text-slate-500 dark:text-zinc-400">React & Tailwind</div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          )}
        </section>

          {/* ABOUT ME SECTION */}
          <section id="about" className="space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-4 gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>BIOGRAPHY & OVERVIEW</span>
                </div>
                <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight leading-normal pb-2 sm:pb-3 bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent overflow-visible">
                  {t.sectionAbout}
                </h2>
              </div>
            </div>

            {loadingProfile ? (
              <BentoSkeleton />
            ) : (
              <div className="p-6 sm:p-8 lg:p-9 rounded-[32px] border border-slate-200/80 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/80 backdrop-blur-xl relative shadow-xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                  {/* Left Column: Biography & Intro (7 cols on desktop) */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-3.5 sm:gap-4">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner shrink-0">
                        <User className="w-6 h-6 sm:w-7 sm:h-7" />
                      </div>
                      <div>
                        <h3 className="font-sans font-bold text-xl sm:text-2xl tracking-tight leading-normal pb-1 bg-gradient-to-r from-blue-600 to-sky-600 dark:from-blue-400 dark:to-sky-300 bg-clip-text text-transparent overflow-visible">
                          {textVal(profile.aboutCardTitle) || "Amel’s Narrative"}
                        </h3>
                        <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-zinc-400 block mt-0.5">
                          {textVal(profile.aboutCardSubtitle) || "Full-Stack Engineer & Frontend Specialist"}
                        </span>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-zinc-300 text-sm sm:text-base leading-relaxed font-sans pt-1">
                      {textVal(profile.aboutMe)}
                    </p>
                  </div>

                  {/* Right Column: Google Drive Photo Carousel (5 cols on desktop) - Fills the right side cleanly with animated photos! */}
                  <div className="lg:col-span-5 pt-2 lg:pt-0">
                    <AboutPhotoCarousel photos={profile.aboutPhotos} lang={lang} />
                  </div>
                </div>

                {/* Footer divider */}
                <div className="pt-4 mt-6 border-t border-slate-100 dark:border-blue-500/15 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 dark:text-zinc-400 font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>{lang === "id" ? "Berkomitmen pada arsitektur bersih berkinerja tinggi" : "Dedicated to high-performance clean architecture"}</span>
                  </div>
                  <span>&lt;Passionate about Modern Web & UI/UX /&gt;</span>
                </div>
              </div>
            )}
          </section>

          {/* EDUCATION SECTION (Placed directly after About, in Roadmap/Timeline style) */}
          <section id="education" className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-5 gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>ACADEMIC BACKGROUND</span>
                </div>
                <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
                  {t.educationTitle}
                </h2>
              </div>
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 self-start sm:self-center shadow-inner">
                <GraduationCap size={26} />
              </div>
            </div>

            {loadingEducations ? (
              <TimelineSkeleton />
            ) : educations.length === 0 ? (
              <p className="text-slate-500">{t.noData}</p>
            ) : (
              <div className="relative pl-1 border-l-2 border-blue-600/20 dark:border-blue-400/10 ml-3 space-y-8">
                {educations
                  .sort((a, b) => b.startYear - a.startYear)
                  .map((edu) => (
                    <div key={edu.id} className="relative pl-6 group">
                      {/* Pulse timeline roadmap node */}
                      <div className="absolute left-[-11px] top-1.5 w-5 h-5 rounded-full border-4 border-slate-50 dark:border-zinc-950 bg-blue-600 dark:bg-blue-400 group-hover:scale-125 transition-transform shadow-sm" />
                      <div className="space-y-2">
                        <span className="text-xs font-mono font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-lg">
                          {edu.startYear} – {edu.endYear || "Present"}
                        </span>
                        <h4 className="font-bold text-base sm:text-lg text-slate-900 dark:text-zinc-100">
                          {edu.degree}
                        </h4>
                        <p className="text-sm font-semibold text-slate-500 dark:text-zinc-400">
                          {edu.institution}
                        </p>
                        <div className="pt-1">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 text-xs font-extrabold border border-emerald-200/60 dark:border-emerald-800/40 shadow-xs">
                            <Award size={14} className="text-emerald-500 animate-pulse" />
                            <span>IPK / GPA : {edu.gpa || "3.88 / 4.00 (Cum Laude)"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>

          {/* RESUME TIMELINE (Pengalaman Kerja) */}
          <section id="resume" className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-5 gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>CAREER JOURNEY</span>
                </div>
                <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
                  {t.experienceTitle}
                </h2>
              </div>
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 self-start sm:self-center shadow-inner">
                <Briefcase size={26} />
              </div>
            </div>

            {loadingExperiences ? (
              <TimelineSkeleton />
            ) : experiences.length === 0 ? (
              <p className="text-slate-500">{t.noData}</p>
            ) : (
              <div className="relative pl-6 sm:pl-8 border-l-2 border-blue-500/30 dark:border-blue-400/20 ml-2 sm:ml-4 space-y-10">
                {[...experiences]
                  .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
                  .slice(0, 3)
                  .map((exp, idx) => (
                    <motion.div
                      key={exp.id}
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-50px" }}
                      transition={{ duration: 0.5, delay: idx * 0.15 }}
                      whileHover={{ scale: 1.015, y: -4 }}
                      className="relative group rounded-[26px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/90 p-6 sm:p-8 shadow-md hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/60 dark:hover:border-blue-400/50 transition-all duration-300"
                    >
                      {/* Animated Glowing Timeline Node */}
                      <div className="absolute left-[-33px] sm:left-[-41px] top-7 sm:top-8 w-6 h-6 rounded-full border-4 border-slate-50 dark:border-[#0f1730] bg-gradient-to-tr from-blue-600 to-sky-400 group-hover:scale-125 transition-transform shadow-md shadow-blue-500/50 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      </div>

                      <div className="space-y-5">
                        {/* Top Header: Logo + Job Title + Company */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex items-start gap-4">
                            {/* Logo Box */}
                            <div className="w-14 h-14 rounded-2xl border border-slate-200/80 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 p-3 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 shadow-inner group-hover:rotate-6 transition-transform">
                              <Briefcase size={24} />
                            </div>
                            <div className="space-y-1">
                              {/* Nama Perusahaan (Font Bold) */}
                              <p className="font-bold text-sm sm:text-base text-slate-700 dark:text-zinc-300 flex items-center gap-2">
                                {exp.company}
                              </p>
                              {/* Posisi Pekerjaan (Gradasi Biru -> Cyan) */}
                              <h4 className="font-sans font-extrabold text-xl sm:text-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 dark:from-blue-400 dark:via-sky-300 dark:to-cyan-400 bg-clip-text text-transparent leading-snug">
                                {exp.role}
                              </h4>
                            </div>
                          </div>

                          {/* Badge Periode Kerja Berbentuk Pill */}
                          <div className="flex flex-wrap items-center gap-2 self-start">
                            <span className="rounded-full px-4 py-1.5 text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/40 shadow-xs">
                              {exp.startDate} – {exp.endDate || "Present"}
                            </span>
                          </div>
                        </div>

                        {/* Daftar Tanggung Jawab / Deskripsi */}
                        <div className="border-t border-slate-100 dark:border-blue-500/10 pt-4">
                          <ul className="space-y-2.5">
                            {parseBulletPoints(textVal(exp.description)).map((point, pIdx) => (
                              <motion.li
                                key={pIdx}
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: pIdx * 0.08 }}
                                className="flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed font-sans"
                              >
                                <span className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 mt-1.5 shrink-0 shadow-sm shadow-blue-500/50" />
                                <span>{point}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  ))}
              </div>
            )}

            {experiences.length > 0 && (
              <div className="flex justify-end pt-4">
                <motion.button
                  whileHover={{ scale: 1.04, x: 3 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setView("experiences");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-5 py-2.5 rounded-full bg-slate-100 dark:bg-blue-950/50 hover:bg-slate-200 dark:hover:bg-blue-900/60 border border-slate-200/80 dark:border-blue-500/30 text-blue-600 dark:text-sky-300 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-xs group"
                >
                  <span>{lang === "id" ? `Lihat Semua Pengalaman (${experiences.length})` : `Explore All Experiences (${experiences.length})`}</span>
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </div>
            )}
          </section>

          {/* PROJECT GALLERY */}
          <section id="projects" className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-5 gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>FEATURED WORKS</span>
                </div>
                <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
                  {t.projectsTitle}
                </h2>
              </div>

              {/* Dynamic Categories filter tags */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                {uniqueFilterTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setProjectFilter(tag)}
                    className={`px-4 py-2 sm:py-2.5 rounded-2xl text-xs font-semibold leading-normal whitespace-nowrap transition-colors cursor-pointer ${
                      projectFilter === tag
                        ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30"
                        : "bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {tag === "All" ? t.projectsFilterAll : tag}
                  </button>
                ))}
              </div>
            </div>

            {loadingProjects ? (
              <ProjectGridSkeleton />
            ) : filteredProjects.length === 0 ? (
              <p className="text-slate-500">{t.noData}</p>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                <AnimatePresence>
                  {filteredProjects.slice(0, 3).map((proj, idx) => (
                    <motion.div
                      key={proj.id}
                      layout
                      initial={{ opacity: 0, y: 25, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.4, delay: idx * 0.08 }}
                      whileHover={{ y: -8 }}
                      className="group flex flex-col justify-between rounded-[28px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/90 p-7 sm:p-8 shadow-md hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/50 dark:hover:border-blue-400/40 transition-all duration-300 overflow-hidden"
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

            {projects.length > 0 && (
              <div className="flex justify-end pt-4">
                <motion.button
                  whileHover={{ scale: 1.04, x: 3 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setView("projects");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-5 py-2.5 rounded-full bg-slate-100 dark:bg-blue-950/50 hover:bg-slate-200 dark:hover:bg-blue-900/60 border border-slate-200/80 dark:border-blue-500/30 text-blue-600 dark:text-sky-300 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-xs group"
                >
                  <span>{lang === "id" ? `Lihat Semua Proyek (${projects.length})` : `Explore All Projects (${projects.length})`}</span>
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </div>
            )}
          </section>

          {/* TECHNICAL SKILLS SECTION (Separate section ordered after Projects exactly matching navbar order) */}
          <section id="skills" className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-5 gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>TECHNICAL PROFICIENCY</span>
                </div>
                <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
                  {t.sectionSkills}
                </h2>
              </div>
            </div>

            {loadingSkills ? (
              <BentoSkeleton />
            ) : skills.length === 0 ? (
              <p className="text-sm text-slate-500">{t.noData}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {(Object.entries(groupedSkills) as [string, Skill[]][]).map(([category, items], catIdx) => (
                  <motion.div
                    key={category}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: catIdx * 0.15 }}
                    whileHover={{ y: -6 }}
                    className="p-7 sm:p-8 rounded-[28px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/85 backdrop-blur-xl shadow-lg hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/50 transition-all flex flex-col justify-between space-y-6 group"
                  >
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                          <Code2 size={24} />
                        </div>
                        <span className="text-xs font-mono font-extrabold px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 uppercase tracking-widest shadow-2xs">
                          {items.length} {items.length === 1 ? "Skill" : "Skills"}
                        </span>
                      </div>
                      <h3 className="font-sans font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {category}
                      </h3>
                      <div className="flex flex-wrap gap-2.5 pt-2">
                        {items.map((sk, skIdx) => {
                          const icon = getSkillIconUrl(sk);
                          return (
                            <motion.div
                              key={sk.id}
                              initial={{ opacity: 0, scale: 0.8 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.25, delay: skIdx * 0.04 }}
                              whileHover={{ scale: 1.08, y: -3 }}
                              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-zinc-800/90 text-slate-700 dark:text-zinc-300 border border-slate-200/70 dark:border-zinc-700/60 hover:bg-gradient-to-r hover:from-blue-50 hover:to-sky-50 dark:hover:from-blue-950/80 dark:hover:to-sky-950/80 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 hover:shadow-md transition-all cursor-default flex items-center gap-2"
                            >
                              {icon && (
                                <img
                                  src={icon}
                                  alt={sk.name}
                                  className="w-4 h-4 object-contain shrink-0"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = 'none';
                                  }}
                                />
                              )}
                              <span>{sk.name}</span>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* CERTIFICATIONS */}
          <section id="certifications" className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-5 gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                  <span>CREDENTIALS & ACHIEVEMENTS</span>
                </div>
                <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
                  {t.sectionCertifications}
                </h2>
              </div>
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 self-start sm:self-center shadow-inner">
                <Award size={26} />
              </div>
            </div>

            {loadingCertifications ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SkeletonBlock className="h-16 w-full" />
                <SkeletonBlock className="h-16 w-full" />
              </div>
            ) : certifications.length === 0 ? (
              <p className="text-slate-500">{t.noData}</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {certifications.map((c, idx) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 30, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.45, delay: idx * 0.12 }}
                    whileHover={{ y: -8, scale: 1.015 }}
                    className="group rounded-[26px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/90 p-6 sm:p-7 shadow-md hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/60 dark:hover:border-blue-400/50 transition-all duration-300 flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-4 flex-grow flex flex-col">
                      {/* Top Header: Trophy Icon Box + Title + Verified Pill Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                          {/* Award Trophy Box */}
                          <div className="w-13 h-13 rounded-2xl border border-slate-200/80 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 p-3 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-transform">
                            <Award size={24} />
                          </div>
                          <div className="space-y-1">
                            {/* Nama Penerbit */}
                            <p className="font-bold text-xs sm:text-sm tracking-wider uppercase text-slate-500 dark:text-zinc-400">
                              {c.issuer}
                            </p>
                            {/* Nama Sertifikasi */}
                            <h4 className="font-sans font-extrabold text-lg sm:text-xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 dark:from-blue-400 dark:via-sky-300 dark:to-cyan-400 bg-clip-text text-transparent leading-snug">
                              {c.title}
                            </h4>
                          </div>
                        </div>

                        {/* Verified Credential Pill Badge */}
                        <div className="flex items-center gap-1.5 self-start">
                          <span className="rounded-full px-3 py-1 text-[11px] font-extrabold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 whitespace-nowrap flex items-center gap-1 shadow-2xs">
                            <CheckCircle size={13} className="text-emerald-600 dark:text-emerald-400" />
                            <span>Verified</span>
                          </span>
                        </div>
                      </div>

                      {/* Deskripsi Singkat dengan Bullet Poin */}
                      <div className="border-t border-slate-100 dark:border-blue-500/10 pt-3.5 flex-grow">
                        <ul className="space-y-2">
                          <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed font-sans">
                            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 mt-1.5 shrink-0 shadow-sm shadow-blue-500/50" />
                            <span>
                              {lang === "id"
                                ? `Sertifikasi profesional resmi yang diterbitkan oleh ${c.issuer} sebagai bukti validasi keahlian dan standar kompetensi industri.`
                                : `Official professional certification issued by ${c.issuer} validating technical expertise and industry standards.`}
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Bottom Action Button */}
                    <div className="border-t border-slate-100 dark:border-blue-500/10 pt-4 mt-2 flex items-center justify-between gap-3 text-xs sm:text-sm font-extrabold">
                      {c.credentialUrl ? (
                        <motion.a
                          whileHover={{ x: 4 }}
                          href={c.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors group/link"
                        >
                          <span>{lang === "id" ? "Lihat Kredensial" : "Verify Credential"}</span>
                          <ExternalLink size={16} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                        </motion.a>
                      ) : (
                        <span className="flex items-center gap-1.5 text-slate-400 dark:text-zinc-500 cursor-not-allowed">
                          <CheckCircle size={16} />
                          <span>{lang === "id" ? "Terverifikasi" : "Verified"}</span>
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* CONTACT SECTION */}
          <section id="contact" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-4 gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>GET IN TOUCH</span>
                </div>
                <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight leading-normal pb-2 sm:pb-3 bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent overflow-visible">
                  {t.contactTitle}
                </h2>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl leading-relaxed pt-1">
              {lang === "id"
                ? "Tertarik berkolaborasi atau memiliki proyek baru? Jangan ragu untuk menghubungi saya melalui tautan di bawah ini:"
                : "Interested in collaborating or have a new project in mind? Feel free to reach out directly through the channels below:"}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-2">
              {/* Email Card */}
              <a
                href={`mailto:${profile.contactEmail || "ameliawaruwu50@gmail.com"}`}
                className="p-6 rounded-3xl border border-slate-200/80 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/60 backdrop-blur-xl hover:bg-blue-50/50 dark:hover:bg-[#18264a]/80 hover:border-blue-500/40 dark:hover:border-blue-400/40 hover:-translate-y-1.5 transition-all duration-300 group flex flex-col items-center text-center space-y-3 shadow-md hover:shadow-xl"
              >
                <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform shadow-inner">
                  <Mail size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100">Email</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 break-all">{profile.contactEmail || "ameliawaruwu50@gmail.com"}</p>
                </div>
              </a>

              {/* LinkedIn Card */}
              <a
                href={profile.contactLinkedin || "https://linkedin.com"}
                target="_blank"
                rel="noreferrer"
                className="p-6 rounded-3xl border border-slate-200/80 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/60 backdrop-blur-xl hover:bg-blue-50/50 dark:hover:bg-[#18264a]/80 hover:border-blue-500/40 dark:hover:border-blue-400/40 hover:-translate-y-1.5 transition-all duration-300 group flex flex-col items-center text-center space-y-3 shadow-md hover:shadow-xl"
              >
                <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform shadow-inner">
                  <ExternalLink size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100">LinkedIn</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">Connect Professional</p>
                </div>
              </a>

              {/* WhatsApp or GitHub Card */}
              <a
                href={profile.contactWhatsapp || profile.contactGithub || "https://github.com"}
                target="_blank"
                rel="noreferrer"
                className="p-6 rounded-3xl border border-slate-200/80 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/60 backdrop-blur-xl hover:bg-blue-50/50 dark:hover:bg-[#18264a]/80 hover:border-blue-500/40 dark:hover:border-blue-400/40 hover:-translate-y-1.5 transition-all duration-300 group flex flex-col items-center text-center space-y-3 shadow-md hover:shadow-xl"
              >
                <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform shadow-inner">
                  {profile.contactWhatsapp ? <MessageSquare size={24} /> : <Github size={24} />}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100">{profile.contactWhatsapp ? "WhatsApp" : "GitHub"}</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{profile.contactWhatsapp ? "Direct Chat" : "Explore Repositories"}</p>
                </div>
              </a>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="border-t border-slate-200 dark:border-blue-500/20 pt-8 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
              <span className="font-semibold text-slate-700 dark:text-zinc-300">© 2026 {profile.fullName || "Amelia Waruwu"}. All Rights Reserved.</span>
              {textVal(profile.footerQuote) && (
                <span className="italic text-slate-400 dark:text-zinc-500">• "{textVal(profile.footerQuote)}"</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {profile.contactGithub && (
                <a href={profile.contactGithub} target="_blank" rel="noreferrer" className="hover:text-blue-600 dark:hover:text-white transition-colors font-medium">GitHub</a>
              )}
              {profile.contactLinkedin && (
                <a href={profile.contactLinkedin} target="_blank" rel="noreferrer" className="hover:text-blue-600 dark:hover:text-white transition-colors font-medium">LinkedIn</a>
              )}
              {profile.contactInstagram && (
                <a href={profile.contactInstagram} target="_blank" rel="noreferrer" className="hover:text-blue-600 dark:hover:text-white transition-colors font-medium">Instagram</a>
              )}
              {/* Discreet admin access — icon only, blends with footer */}
              <button
                onClick={() => {
                  if (api.isAuthenticated()) {
                    setView("admin");
                    setAdminTab("profile");
                    fetchAdminData();
                  } else {
                    setView("login");
                  }
                }}
                className="p-1.5 rounded-lg text-slate-300 dark:text-slate-600 hover:text-blue-500 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-blue-950/30 transition-colors cursor-pointer"
                id="footerAdminBtn"
                title="Admin Panel"
              >
                <Lock size={12} />
              </button>
            </div>
          </footer>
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
                setTimeout(() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" }), 100);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#162244] text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-blue-950/80 font-extrabold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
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
                <h1 className="font-sans font-extrabold text-3xl sm:text-5xl tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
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
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white/80 dark:bg-[#131d38]/80 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-blue-500/20 backdrop-blur-xl shadow-lg">
            {/* Search Input Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input
                type="text"
                value={projectSearchQuery}
                onChange={(e) => setProjectSearchQuery(e.target.value)}
                placeholder={lang === "id" ? "Cari nama proyek, teknologi, atau deskripsi..." : "Search project name, tech stack, or details..."}
                className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 dark:border-blue-500/30 bg-slate-50 dark:bg-[#0f1730] text-sm font-medium placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors"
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
                      : "bg-slate-100 dark:bg-[#0f1730] text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-sky-300 border border-slate-200/50 dark:border-blue-500/10"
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
            <div className="py-20 text-center space-y-4 bg-white/50 dark:bg-[#131d38]/50 rounded-3xl border border-dashed border-slate-300 dark:border-blue-500/20">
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
                    className="group flex flex-col justify-between rounded-[28px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/90 p-7 sm:p-8 shadow-md hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/50 dark:hover:border-blue-400/40 transition-all duration-300 overflow-hidden"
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
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 animate-fadeIn">
          {/* Top Back Navigation Bar & Header */}
          <div className="space-y-6 border-b border-slate-200 dark:border-blue-500/20 pb-8">
            <motion.button
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setView("public");
                setTimeout(() => document.getElementById("resume")?.scrollIntoView({ behavior: "smooth" }), 100);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#162244] text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-blue-950/80 font-extrabold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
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
                <h1 className="font-sans font-extrabold text-3xl sm:text-5xl tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-sky-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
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
          <div className="bg-white/80 dark:bg-[#131d38]/80 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-blue-500/20 backdrop-blur-xl shadow-lg">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input
                type="text"
                value={experienceSearchQuery}
                onChange={(e) => setExperienceSearchQuery(e.target.value)}
                placeholder={lang === "id" ? "Cari posisi, nama perusahaan, atau keahlian..." : "Search role, company name, or achievements..."}
                className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 dark:border-blue-500/30 bg-slate-50 dark:bg-[#0f1730] text-sm font-medium placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors"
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
            <div className="py-20 text-center space-y-4 bg-white/50 dark:bg-[#131d38]/50 rounded-3xl border border-dashed border-slate-300 dark:border-blue-500/20">
              <Briefcase size={48} className="mx-auto text-slate-300 dark:text-blue-500/40" />
              <p className="text-base font-bold text-slate-500 dark:text-zinc-400">{t.noData}</p>
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-8 border-l-2 border-blue-500/30 dark:border-blue-400/20 ml-2 sm:ml-4 space-y-10">
              {[...experiences]
                .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
                .filter((exp) => {
                  if (!experienceSearchQuery) return true;
                  const q = experienceSearchQuery.toLowerCase();
                  return (
                    exp.company.toLowerCase().includes(q) ||
                    exp.role.toLowerCase().includes(q) ||
                    textVal(exp.description).toLowerCase().includes(q)
                  );
                })
                .map((exp, idx) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.45, delay: idx * 0.1 }}
                    whileHover={{ scale: 1.015, y: -4 }}
                    className="relative group rounded-[26px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#131d38]/90 p-6 sm:p-8 shadow-md hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/60 dark:hover:border-blue-400/50 transition-all duration-300"
                  >
                    {/* Animated Glowing Timeline Node */}
                    <div className="absolute left-[-33px] sm:left-[-41px] top-7 sm:top-8 w-6 h-6 rounded-full border-4 border-slate-50 dark:border-[#0f1730] bg-gradient-to-tr from-blue-600 to-sky-400 group-hover:scale-125 transition-transform shadow-md shadow-blue-500/50 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    </div>

                    <div className="space-y-5">
                      {/* Top Header: Logo + Job Title + Company */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          {/* Logo Box */}
                          <div className="w-14 h-14 rounded-2xl border border-slate-200/80 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 p-3 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 shadow-inner group-hover:rotate-6 transition-transform">
                            <Briefcase size={24} />
                          </div>
                          <div className="space-y-1">
                            {/* Nama Perusahaan (Font Bold) */}
                            <p className="font-bold text-sm sm:text-base text-slate-700 dark:text-zinc-300 flex items-center gap-2">
                              {exp.company}
                            </p>
                            {/* Posisi Pekerjaan */}
                            <h4 className="font-sans font-extrabold text-xl sm:text-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 dark:from-blue-400 dark:via-sky-300 dark:to-cyan-400 bg-clip-text text-transparent leading-snug">
                              {exp.role}
                            </h4>
                          </div>
                        </div>

                        {/* Badge Periode Kerja Berbentuk Pill */}
                        <div className="flex flex-wrap items-center gap-2 self-start">
                          <span className="rounded-full px-4 py-1.5 text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/40 shadow-xs">
                            {exp.startDate} – {exp.endDate || "Present"}
                          </span>
                        </div>
                      </div>

                      {/* Daftar Tanggung Jawab / Deskripsi */}
                      <div className="border-t border-slate-100 dark:border-blue-500/10 pt-4">
                        <ul className="space-y-2.5">
                          {parseBulletPoints(textVal(exp.description)).map((point, pIdx) => (
                            <motion.li
                              key={pIdx}
                              initial={{ opacity: 0, y: 10 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: pIdx * 0.08 }}
                              className="flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed font-sans"
                            >
                              <span className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 mt-1.5 shrink-0 shadow-sm shadow-blue-500/50" />
                              <span>{point}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </div>
          )}

          <footer className="border-t border-slate-200 dark:border-blue-500/20 pt-8 text-center text-xs text-slate-500 dark:text-zinc-400">
            <p>© {new Date().getFullYear()} • Amel's Portfolio. Built with React & Tailwind CSS.</p>
          </footer>
        </main>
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
          openCmsModal={openCmsModal}
          handleDelete={handleDelete}
          t={t}
        />
      )}

      {/* ---------------- CMS CRUD DYNAMIC MODAL ---------------- */}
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
    </div>
  );
}
