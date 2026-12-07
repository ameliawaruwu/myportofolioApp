// Helpers shared by the landing sections (split so sections can load lazily).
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
import Stack from "./Stack";
import { convertDriveToDirectImage, getSkillIconUrl } from "../AboutPhotoCarousel";
import type { Certification, Education, Experience, ProfileSettings, Project, Skill } from "../../types";

export type Lang = "id" | "en";

export const tv = (obj: any, lang: Lang): string => (obj ? obj[lang] || obj.id || obj.en || "" : "");
export const L = (lang: Lang, id: string, en: string) => (lang === "id" ? id : en);

// Contact fields accept a full link or just a username ("@amel", "amel").
export type SocialKind = "instagram" | "github" | "linkedin" | "whatsapp";
export const SOCIAL_BASE: Record<SocialKind, string> = {
  instagram: "https://instagram.com/",
  github: "https://github.com/",
  linkedin: "https://linkedin.com/in/",
  whatsapp: "https://wa.me/",
};
export const socialUrl = (kind: SocialKind, raw?: string): string => {
  const v = (raw || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (kind === "whatsapp") return SOCIAL_BASE.whatsapp + v.replace(/\D/g, "");
  if (/^(www\.)?[a-z0-9-]+\.[a-z]{2,}\//i.test(v)) return `https://${v}`;
  return SOCIAL_BASE[kind] + v.replace(/^@/, "");
};
export const socialLinks = (profile: ProfileSettings) =>
  [
    { key: "instagram", label: "Instagram", icon: Instagram, url: socialUrl("instagram", profile.contactInstagram) },
    { key: "linkedin", label: "LinkedIn", icon: Linkedin, url: socialUrl("linkedin", profile.contactLinkedin) },
    { key: "github", label: "GitHub", icon: Github, url: socialUrl("github", profile.contactGithub) },
    { key: "whatsapp", label: "WhatsApp", icon: MessageSquare, url: socialUrl("whatsapp", profile.contactWhatsapp) },
  ].filter((l) => l.url);

export const SECTION = "relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20";
export const CARD =
  "rounded-[1.25rem] border border-blue-100 dark:border-blue-500/20 bg-white/80 dark:bg-[#2a1d33]/70 backdrop-blur shadow-sm shadow-blue-200/40 dark:shadow-none";
export const GRADIENT_TEXT =
  "bg-gradient-to-r from-blue-600 via-blue-500 to-sky-600 dark:from-blue-300 dark:to-sky-300 bg-clip-text text-transparent";
export const OUTLINE: React.CSSProperties = { WebkitTextStroke: "2px #e070a2", color: "transparent" };

/** Soft pastel tones cycled across cards, matching the Home collage (blue = pink, sky = lavender). */
export const TONES = [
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
export const GLASS =
  "rounded-[1.25rem] border border-white/80 dark:border-white/10 shadow-lg shadow-blue-200/50 dark:shadow-none backdrop-blur";

/** Soft blob + dot grid decoration (parent must be relative + overflow-hidden). */
export const SoftDecor = () => (
  <div aria-hidden className="absolute inset-0 pointer-events-none">
    <div className="absolute -top-10 -left-10 w-36 h-36 rounded-full bg-gradient-to-br from-sky-300/40 to-blue-300/30 blur-2xl" />
    <div className="absolute top-4 right-4 w-20 h-14 opacity-40 dark:opacity-20 bg-[radial-gradient(circle,#c084fc_1.2px,transparent_1.6px)] [background-size:10px_10px]" />
  </div>
);

/** Big faint watermark word behind a section heading. */
export function SectionTitle({ watermark, title }: { watermark: string; title: string }) {
  return (
    <div className="relative mb-10 md:mb-14 text-center md:text-left">
      <span
        aria-hidden
        className="absolute -top-7 md:-top-12 left-1/2 md:left-0 -translate-x-1/2 md:translate-x-0 text-[13vw] md:text-[7vw] xl:text-[6.5rem] leading-none font-black text-blue-500/10 dark:text-blue-300/10 select-none pointer-events-none whitespace-nowrap"
      >
        {watermark}
      </span>
      <h2 className={`relative z-10 text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight pb-1 ${GRADIENT_TEXT}`}>{title}</h2>
    </div>
  );
}

export const fmtMonth = (date: string | null | undefined, lang: Lang) => {
  if (!date) return L(lang, "Sekarang", "Present");
  const d = new Date(date.length === 7 ? date + "-01" : date);
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", { month: "short", year: "numeric" });
};


export const CardHeading = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <h4 className={`text-base md:text-lg font-black tracking-tight mb-2.5 ${className}`}>{children}</h4>
);

/** A slightly tilted, softly draggable card on the collage board. */
export function CollageCard({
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
