import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, Sparkles } from "lucide-react";
import { Skill } from "../types";

interface AboutPhotoCarouselProps {
  photos?: string[];
  lang?: "id" | "en";
}

/**
 * Converts Google Drive shareable URLs into direct viewable image URLs.
 */
export const convertDriveToDirectImage = (url: string | undefined): string => {
  if (!url) return "";
  const trimmed = url.trim();
  if (trimmed.includes("lh3.googleusercontent.com") || trimmed.includes("drive.google.com/thumbnail")) {
    return trimmed;
  }
  // Extract file ID from drive.google.com/file/d/FILE_ID/view or id=FILE_ID
  const match = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}=s1200?authuser=0`;
  }
  return trimmed;
};

/**
 * Returns skill logo: uses custom Google Drive/image URL if provided, or auto-detects from Devicons vector CDN based on skill name.
 */
export const getSkillIconUrl = (sk: { name: string; iconUrl?: string | null }): string | null => {
  if (sk.iconUrl && sk.iconUrl.trim() !== "") {
    return convertDriveToDirectImage(sk.iconUrl);
  }
  const name = sk.name.toLowerCase().trim();
  if (name.includes("react")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg";
  if (name.includes("tailwind")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg";
  if (name.includes("typescript") || name === "ts") return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg";
  if (name.includes("javascript") || name === "js") return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg";
  if (name.includes("node")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg";
  if (name.includes("express")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg";
  if (name.includes("next")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg";
  if (name.includes("vue")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg";
  if (name.includes("html")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg";
  if (name.includes("css")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg";
  if (name.includes("git") && !name.includes("hub")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg";
  if (name.includes("github")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg";
  if (name.includes("python")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg";
  if (name.includes("figma")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg";
  if (name.includes("vscode") || name.includes("vs code")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg";
  if (name.includes("firebase")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg";
  if (name.includes("mongo")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg";
  if (name.includes("postgres")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg";
  if (name.includes("mysql")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg";
  if (name.includes("docker")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg";
  if (name.includes("php")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg";
  if (name.includes("laravel")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/laravel/laravel-original.svg";
  if (name.includes("bootstrap")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bootstrap/bootstrap-original.svg";
  if (name.includes("redux")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redux/redux-original.svg";
  if (name.includes("postman")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postman/postman-original.svg";
  if (name.includes("java") && !name.includes("script")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg";
  if (name.includes("c++") || name.includes("cpp")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg";
  if (name.includes("json")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/json/json-original.svg";
  return null;
};

const DEFAULT_PHOTOS = [
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80"
];

export const AboutPhotoCarousel: React.FC<AboutPhotoCarouselProps> = ({
  photos = DEFAULT_PHOTOS,
  lang = "id"
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [direction, setDirection] = useState(1);

  const displayPhotos = photos && photos.length > 0 ? photos : DEFAULT_PHOTOS;

  // Auto-play interval (slides every 4.5 seconds unless hovered)
  useEffect(() => {
    if (isHovered || displayPhotos.length <= 1) return;
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % displayPhotos.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isHovered, displayPhotos.length]);

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % displayPhotos.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + displayPhotos.length) % displayPhotos.length);
  };

  const currentImgUrl = convertDriveToDirectImage(displayPhotos[currentIndex]);

  return (
    <div
      className="relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-blue-500/30 group bg-slate-900/10 dark:bg-slate-950/40"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div
          key={currentIndex}
          custom={direction}
          initial={{ opacity: 0, scale: 1.06, x: direction * 40 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.96, x: direction * -40 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={currentImgUrl}
            alt={`Amel Gallery Slide ${currentIndex + 1}`}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
            onError={(e) => {
              // Fallback if URL is invalid or inaccessible
              (e.target as HTMLImageElement).src = DEFAULT_PHOTOS[0];
            }}
          />
          {/* Subtle gradient overlay at bottom for controls visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
        </motion.div>
      </AnimatePresence>

      {/* Top Left Badge */}
      <div className="absolute top-4 left-4 z-10">
        <div className="px-3.5 py-1.5 rounded-full bg-slate-900/70 dark:bg-blue-950/80 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold flex items-center gap-2 shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
          <span>{lang === "id" ? "Galeri Foto" : "Photo Gallery"}</span>
        </div>
      </div>

      {/* Top Right Counter Badge */}
      {displayPhotos.length > 1 && (
        <div className="absolute top-4 right-4 z-10">
          <div className="px-3 py-1 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 text-white/90 text-xs font-mono font-semibold">
            {currentIndex + 1} / {displayPhotos.length}
          </div>
        </div>
      )}

      {/* Navigation Arrows (Visible on hover or mobile) */}
      {displayPhotos.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md text-slate-800 dark:text-white flex items-center justify-center shadow-lg opacity-80 sm:opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 transition-all duration-300 border border-slate-200/50 dark:border-white/15"
            aria-label="Previous photo"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md text-slate-800 dark:text-white flex items-center justify-center shadow-lg opacity-80 sm:opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 transition-all duration-300 border border-slate-200/50 dark:border-white/15"
            aria-label="Next photo"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Bottom Controls Indicator Dots */}
      {displayPhotos.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-2 px-4 pointer-events-auto">
          <div className="p-1.5 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/15 flex items-center gap-1.5 shadow-lg">
            {displayPhotos.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setDirection(idx > currentIndex ? 1 : -1);
                  setCurrentIndex(idx);
                }}
                className={`transition-all duration-300 rounded-full ${
                  idx === currentIndex
                    ? "w-6 h-2 bg-blue-500 shadow-sm shadow-blue-500/50"
                    : "w-2 h-2 bg-white/50 hover:bg-white/80"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
