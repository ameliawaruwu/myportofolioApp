import React from "react";
import { motion } from "motion/react";
import { icons, ExternalLink, Sparkles, LucideIcon } from "lucide-react";
import { CustomSection, MultilingualText } from "../types";

/** A lucide icon by name (e.g. "Award" or "award-badge"), or an image when the value looks like a URL. */
const DynamicIcon: React.FC<{ name: string; size?: number; fallback?: LucideIcon }> = ({ name, size = 22, fallback = Sparkles }) => {
  if (name && /^(https?:\/\/|\/|data:)/.test(name)) {
    return <img src={name} alt="" className="w-full h-full object-contain" />;
  }
  const pascal = (name || "")
    .trim()
    .replace(/(^|[-_\s]+)([a-z0-9])/gi, (_, __, c: string) => c.toUpperCase());
  const Icon = (icons as Record<string, LucideIcon>)[pascal] || fallback;
  return <Icon size={size} />;
};

interface CustomSectionBlockProps {
  section: CustomSection;
  lang: "id" | "en";
}

export const CustomSectionBlock: React.FC<CustomSectionBlockProps> = ({ section, lang }) => {
  const tv = (v?: MultilingualText) => (v ? v[lang] || v.id || v.en || "" : "");
  const title = tv(section.title);
  const subtitle = tv(section.subtitle);
  const items = section.items || [];

  return (
    <section id={section.slug} className="space-y-8 scroll-mt-28">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-blue-500/20 pb-5 gap-3">
        <div className="space-y-1.5">
          {subtitle && (
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              <span>{subtitle}</span>
            </div>
          )}
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-tight bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 dark:from-white dark:via-blue-200 dark:to-sky-300 bg-clip-text text-transparent">
            {title}
          </h2>
        </div>
        <div className="w-[52px] h-[52px] p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 self-start sm:self-center shadow-inner flex items-center justify-center">
          <DynamicIcon name={section.icon} size={26} />
        </div>
      </div>

      {section.mode === "text" ? (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className={`rounded-[26px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33]/90 p-6 sm:p-8 shadow-md grid gap-8 items-center ${
            section.text?.imageUrl ? "md:grid-cols-[1.4fr_1fr]" : ""
          }`}
        >
          <div className="space-y-5">
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">{tv(section.text?.body)}</p>
            {section.text?.linkUrl && (
              <a
                href={section.text.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-500 via-sky-500 to-cyan-500 text-white text-sm font-bold shadow-md shadow-blue-500/20 hover:shadow-lg transition-shadow"
              >
                <span>{tv(section.text.linkLabel) || (lang === "id" ? "Selengkapnya" : "Learn more")}</span>
                <ExternalLink size={15} />
              </a>
            )}
          </div>
          {section.text?.imageUrl && (
            <img src={section.text.imageUrl} alt={title} className="w-full rounded-2xl object-cover border border-blue-100 dark:border-blue-500/20" />
          )}
        </motion.div>
      ) : items.length === 0 ? null : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {items.map((it, idx) => {
            const desc = tv(it.description);
            return (
              <motion.div
                key={it.id || idx}
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -8, scale: 1.015 }}
                className="group rounded-[26px] border border-slate-200/90 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33]/90 shadow-md hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-500/60 dark:hover:border-blue-400/50 transition-all duration-300 flex flex-col overflow-hidden"
              >
                {it.imageUrl && <img src={it.imageUrl} alt={tv(it.title)} className="w-full h-40 object-cover" />}
                <div className="p-6 sm:p-7 space-y-4 flex-grow flex flex-col">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl border border-slate-200/80 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 p-2.5 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-transform overflow-hidden">
                      <DynamicIcon name={it.icon || section.icon} />
                    </div>
                    <div className="space-y-1 min-w-0">
                      {tv(it.subtitle) && (
                        <p className="font-bold text-xs tracking-wider uppercase text-slate-500 dark:text-zinc-400">{tv(it.subtitle)}</p>
                      )}
                      <h4 className="font-sans font-extrabold text-lg sm:text-xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 dark:from-blue-400 dark:via-sky-300 dark:to-cyan-400 bg-clip-text text-transparent leading-snug">
                        {tv(it.title)}
                      </h4>
                    </div>
                  </div>
                  {desc && (
                    <p className="border-t border-slate-100 dark:border-blue-500/10 pt-3.5 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line flex-grow">
                      {desc}
                    </p>
                  )}
                  {it.linkUrl && (
                    <a
                      href={it.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-extrabold text-blue-600 dark:text-blue-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
                    >
                      <span>{lang === "id" ? "Lihat" : "View"}</span>
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
};
