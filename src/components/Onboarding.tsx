// Opening cover shown once per browser session: a script "Portofolio" title over
// a glassy folder, swaying flowers, drifting clouds, and butterflies and a bee
// that fly in and settle on the flowers. "Lihat Portofolio" plays the opening:
// the butterflies lift the folder's lid, light glows from inside, and a circle
// of light grows from the folder until it reveals the site underneath.
import React, { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

/** How long the butterflies take to reach the folder's top corners after "Lihat Portofolio" is pressed. */
const CATCH_MS = 750;
/** How long the lid lifts before the light portal opens. */
const LIFT_MS = 950;

type Phase = "idle" | "catch" | "lift" | "portal";

interface OnboardingProps {
  name: string;
  lang: "id" | "en";
  onDone: () => void;
}

export function Onboarding({ name, lang, onDone }: OnboardingProps) {
  const reduce = !!useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<Phase>("idle");
  const opening = phase !== "idle";
  const lifted = phase === "lift" || phase === "portal";
  const year = new Date().getFullYear();
  const id = lang === "id";

  // Radius (in % of the screen's farthest corner) of the see-through hole the portal cuts in the cover.
  const hole = useMotionValue(0);
  const mask = useTransform(hole, (r) => {
    const edge = Math.min(r, 8);
    return `radial-gradient(circle at 50% 55%, transparent ${r}%, black ${r + edge}%)`;
  });

  // Keep the page underneath from scrolling while the cover is up.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const enter = () => {
    if (opening) return;
    if (reduce) {
      setPhase("portal");
      window.setTimeout(() => setVisible(false), 50);
      return;
    }
    setPhase("catch");
    window.setTimeout(() => setPhase("lift"), CATCH_MS);
    window.setTimeout(() => {
      setPhase("portal");
      animate(hole, 115, { duration: 1.05, ease: [0.55, 0, 0.35, 1], onComplete: () => setVisible(false) });
    }, CATCH_MS + LIFT_MS);
  };

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="onboarding"
          role="dialog"
          aria-modal="true"
          aria-label={id ? "Selamat datang" : "Welcome"}
          className="fixed inset-0 z-[200] overflow-hidden flex items-center justify-center bg-[linear-gradient(165deg,#fde4ee_0%,#f7ecfb_45%,#fff4f8_100%)] dark:bg-[linear-gradient(165deg,#2b1a2c_0%,#241a33_50%,#1e1424_100%)]"
          style={reduce ? undefined : { maskImage: mask, WebkitMaskImage: mask }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.4 : 0.2, ease: "easeOut" }}
        >
          {/* Soft colour glows */}
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-24 -left-24 w-[45vw] h-[45vw] rounded-full bg-pink-300/40 dark:bg-pink-500/15 blur-3xl" />
            <div className="absolute top-1/3 -right-24 w-[40vw] h-[40vw] rounded-full bg-violet-300/35 dark:bg-violet-500/15 blur-3xl" />
            <div className="absolute -bottom-32 left-1/3 w-[40vw] h-[30vw] rounded-full bg-amber-200/40 dark:bg-amber-500/10 blur-3xl" />
          </div>

          <TileCluster className="top-0 left-0" />
          <TileCluster className="bottom-0 right-0 rotate-180" />

          {/* Clouds */}
          <Cloud className="-left-[8vw] -bottom-[6vh] w-[42vw] max-w-[520px] min-w-[220px]" drift={14} reduce={reduce} />
          <Cloud className="-right-[10vw] -bottom-[8vh] w-[46vw] max-w-[560px] min-w-[240px] -scale-x-100" drift={-12} reduce={reduce} />

          {/* Scene: everything inside is placed in % of this box */}
          <div className="relative w-[min(94vw,860px)] aspect-[5/4] max-h-[92vh]">
            {/* Folder back */}
            <motion.div
              className="absolute left-[20%] top-[20%] w-[62%] h-[58%]"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: reduce ? 0 : 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <FolderBack />
            </motion.div>

            {/* Script title */}
            <motion.h1
              className="absolute inset-x-0 top-[3%] text-center font-script leading-[1.15] text-[min(13vw,120px)] text-[#8e3f66] dark:text-pink-100 [text-shadow:0_2px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(162,85,122,0.3)] select-none z-10"
              // Negative insets so the script's tall swashes are never cut off.
              initial={reduce ? { opacity: 0 } : { clipPath: "inset(-40% 110% -40% -10%)", opacity: 1 }}
              animate={reduce ? { opacity: 1 } : { clipPath: "inset(-40% -10% -40% -10%)", opacity: 1 }}
              transition={{ duration: 1.6, delay: 0.35, ease: "easeInOut" }}
            >
              {id ? "Portofolio" : "Portfolio"}
            </motion.h1>

            {/* Light glowing from inside the folder once the lid is up */}
            <motion.div
              aria-hidden
              className="absolute left-[22%] top-[34%] w-[56%] h-[44%] z-[15] rounded-full bg-white dark:bg-pink-100/40 blur-3xl pointer-events-none"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={lifted ? { opacity: phase === "portal" ? 1 : 0.85, scale: phase === "portal" ? 1.4 : 1 } : { opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />

            {/* Folder front (the lid the butterflies lift) */}
            <motion.div
              className={`absolute left-[16%] top-[36%] w-[62%] h-[48%] [perspective:1200px] ${lifted ? "z-[45]" : "z-20"}`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="relative w-full h-full"
                style={{ transformOrigin: "50% 0%" }}
                animate={
                  lifted
                    ? { y: "-96%", rotateX: 48, scale: 0.86, opacity: phase === "portal" ? 0 : 1 }
                    : phase === "catch"
                      ? { y: -4, rotateX: 4, scale: 1, opacity: 1 }
                      : { y: 0, rotateX: 0, scale: 1, opacity: 1 }
                }
                transition={
                  lifted
                    ? { duration: LIFT_MS / 1000, ease: [0.5, 0, 0.2, 1], opacity: { duration: 0.6 } }
                    : { duration: 0.5, ease: "easeInOut" }
                }
              >
                {/* The two butterflies holding the lid's top corners */}
                {lifted && (
                  <>
                    <Carrier color="lilac" className="left-[3%] top-0" />
                    <Carrier color="pink" className="left-[96%] top-[2%]" />
                  </>
                )}
                <FolderFront />
                <motion.div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center"
                  animate={{ opacity: opening ? 0 : 1 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase text-white/90 drop-shadow">
                    {id ? "Selamat datang" : "Welcome"}
                  </p>
                  <motion.button
                    type="button"
                    onClick={enter}
                    autoFocus
                    className="px-6 sm:px-8 py-2.5 sm:py-3 rounded-full bg-white/85 hover:bg-white text-[#a2557a] text-sm sm:text-base font-bold shadow-lg shadow-pink-500/20 backdrop-blur focus:outline-none focus-visible:ring-4 focus-visible:ring-white/70"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduce ? 0 : 1.2 }}
                  >
                    {id ? "Lihat Portofolio" : "View Portfolio"}
                  </motion.button>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Chips */}
            <Chip className="left-[76%] top-[33%] z-[35]" delay={1.4} reduce={reduce} hide={opening}>
              {year}
            </Chip>
            <Chip className="left-[30%] top-[86%] z-[35]" delay={1.55} reduce={reduce} hide={opening}>
              {name}
            </Chip>

            {/* Flowers */}
            <Flower className="left-[-2%] top-[50%] w-[32%] z-30" tilt={-8} delay={0.5} reduce={reduce} hue="pink" />
            <Flower className="left-[66%] top-[44%] w-[34%] z-30" tilt={10} delay={0.65} reduce={reduce} hue="rose" />

            {/* Visitors */}
            {!reduce && (
              <>
                <Butterfly
                  color="pink"
                  leaving={opening}
                  hidden={lifted}
                  catchAt={{ left: "75.5%", top: "37%" }}
                  path={{ left: ["112%", "92%", "70%", "86%", "80%"], top: ["-12%", "6%", "24%", "40%", "53%"] }}
                  delay={1.1}
                  duration={5.5}
                />
                <Butterfly
                  color="lilac"
                  leaving={opening}
                  hidden={lifted}
                  catchAt={{ left: "17.9%", top: "36%" }}
                  path={{ left: ["-14%", "8%", "30%", "6%", "14%"], top: ["10%", "-2%", "22%", "44%", "58%"] }}
                  delay={2.2}
                  duration={6}
                />
                <Bee leaving={opening} />
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Pieces ---------------- */

function TileCluster({ className }: { className: string }) {
  // A faint grid of glass tiles that fades out towards the middle of the screen.
  const cells = Array.from({ length: 6 * 5 }, (_, i) => i);
  return (
    <div
      aria-hidden
      className={`absolute pointer-events-none grid grid-cols-6 gap-1.5 p-2 w-[min(40vw,380px)] ${className}`}
      style={{ maskImage: "radial-gradient(circle at 0% 0%, black 25%, transparent 75%)", WebkitMaskImage: "radial-gradient(circle at 0% 0%, black 25%, transparent 75%)" }}
    >
      {cells.map((i) => (
        <div
          key={i}
          className="aspect-square rounded-xl border border-white/60 dark:border-white/10 bg-white/25 dark:bg-white/5 backdrop-blur-[2px]"
          style={{ opacity: 0.35 + ((i * 37) % 10) / 16 }}
        />
      ))}
    </div>
  );
}

function Cloud({ className, drift, reduce }: { className: string; drift: number; reduce: boolean }) {
  return (
    <motion.div
      aria-hidden
      className={`absolute pointer-events-none z-[25] ${className}`}
      animate={reduce ? undefined : { x: [0, drift, 0] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg viewBox="0 0 400 220" className="w-full h-auto">
        <defs>
          <radialGradient id="cloudShade" cx="40%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#f4f1f6" />
            <stop offset="100%" stopColor="#e6e0ea" />
          </radialGradient>
        </defs>
        <g fill="url(#cloudShade)" opacity="0.97">
          <circle cx="90" cy="150" r="90" />
          <circle cx="200" cy="120" r="100" />
          <circle cx="310" cy="160" r="80" />
          <circle cx="150" cy="190" r="70" />
          <circle cx="260" cy="200" r="70" />
          <rect x="0" y="170" width="400" height="60" />
        </g>
      </svg>
    </motion.div>
  );
}

function FolderBack() {
  return (
    <svg viewBox="0 0 400 280" preserveAspectRatio="none" className="w-full h-full drop-shadow-[0_20px_40px_rgba(140,90,160,0.25)]">
      <defs>
        <linearGradient id="folderBack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6a9c4" />
          <stop offset="60%" stopColor="#cdaed8" />
          <stop offset="100%" stopColor="#9fb3e0" />
        </linearGradient>
      </defs>
      <path
        d="M18 0 H170 C186 0 192 8 200 18 C208 28 214 34 230 34 H382 C392 34 400 42 400 52 V262 C400 272 392 280 382 280 H18 C8 280 0 272 0 262 V18 C0 8 8 0 18 0 Z"
        fill="url(#folderBack)"
        opacity="0.92"
      />
      <path
        d="M18 0 H170 C186 0 192 8 200 18 C208 28 214 34 230 34 H382 C392 34 400 42 400 52 V262 C400 272 392 280 382 280 H18 C8 280 0 272 0 262 V18 C0 8 8 0 18 0 Z"
        fill="none"
        stroke="white"
        strokeOpacity="0.7"
        strokeWidth="3"
      />
    </svg>
  );
}

function FolderFront() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="none" className="absolute inset-0 w-full h-full drop-shadow-[0_18px_30px_rgba(140,90,160,0.28)]">
      <defs>
        <linearGradient id="folderFront" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffc4d8" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#e6b2d2" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#b3bde6" stopOpacity="0.9" />
        </linearGradient>
        <pattern id="folderTiles" width="34" height="34" patternUnits="userSpaceOnUse">
          <rect x="3" y="3" width="28" height="28" rx="7" fill="white" fillOpacity="0.12" />
        </pattern>
      </defs>
      <path d="M22 0 H360 C374 0 382 8 384 20 L400 220 C401 232 392 240 380 240 H20 C8 240 0 232 0 220 V22 C0 10 10 0 22 0 Z" fill="url(#folderFront)" />
      <path d="M22 0 H360 C374 0 382 8 384 20 L400 220 C401 232 392 240 380 240 H20 C8 240 0 232 0 220 V22 C0 10 10 0 22 0 Z" fill="url(#folderTiles)" />
      <path
        d="M22 0 H360 C374 0 382 8 384 20 L400 220 C401 232 392 240 380 240 H20 C8 240 0 232 0 220 V22 C0 10 10 0 22 0 Z"
        fill="none"
        stroke="white"
        strokeOpacity="0.85"
        strokeWidth="3"
      />
    </svg>
  );
}

function Chip({ className, children, delay, reduce, hide }: { className: string; children: React.ReactNode; delay: number; reduce: boolean; hide: boolean }) {
  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={hide ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: 1 }}
      transition={hide ? { duration: 0.4, ease: "easeOut" } : { delay: reduce ? 0 : delay, type: "spring", stiffness: 260, damping: 18 }}
    >
      <motion.span
        className="block whitespace-nowrap px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/85 dark:bg-white/90 border border-white shadow-[0_6px_20px_rgba(160,120,200,0.35)] text-[10px] sm:text-sm font-semibold italic text-[#c25a86]"
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay }}
      >
        {children}
      </motion.span>
    </motion.div>
  );
}

const FLOWER_HUES = {
  pink: { tip: "#ffd6e6", mid: "#f58fb5", base: "#d9578a" },
  rose: { tip: "#ffe0ec", mid: "#f49ab9", base: "#cf4f83" },
};

function Flower({
  className,
  tilt,
  delay,
  reduce,
  hue,
}: {
  className: string;
  tilt: number;
  delay: number;
  reduce: boolean;
  hue: keyof typeof FLOWER_HUES;
}) {
  const c = FLOWER_HUES[hue];
  const gid = `petal-${hue}`;
  const petals = [-70, -35, 0, 35, 70, 180 - 35, 180 + 35];
  return (
    <motion.div
      aria-hidden
      className={`absolute pointer-events-none ${className}`}
      initial={{ opacity: 0, scale: 0.6, rotate: tilt }}
      animate={{ opacity: 1, scale: 1, rotate: tilt }}
      transition={{ duration: 0.8, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: "50% 100%" }}
    >
      <motion.svg
        viewBox="0 0 200 260"
        className="w-full h-auto overflow-visible"
        style={{ transformOrigin: "50% 100%" }}
        animate={reduce ? undefined : { rotate: [-3, 3, -3] }}
        transition={{ duration: 5 + delay, repeat: Infinity, ease: "easeInOut" }}
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c.tip} />
            <stop offset="55%" stopColor={c.mid} />
            <stop offset="100%" stopColor={c.base} />
          </linearGradient>
        </defs>
        {/* Stem & leaf */}
        <path d="M100 100 C 104 150, 92 200, 98 262" stroke="#8fbf8f" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M99 190 C 70 170, 52 178, 40 196 C 62 204, 84 202, 99 190 Z" fill="#a9d3a2" />
        {/* Petals */}
        {/* Each petal is rotated by a static SVG transform around the flower centre
            (100,92) so every petal stays joined at its base; only the gentle
            "breathing" scale is animated, anchored at the petal's base. */}
        {petals.map((a, i) => (
          <g key={a} transform={`rotate(${a} 100 92)`}>
            <motion.path
              d="M100 96 C 70 66, 74 24, 100 4 C 126 24, 130 66, 100 96 Z"
              fill={`url(#${gid})`}
              stroke="white"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              style={{ originX: 0.5, originY: 1 }}
              initial={{ scale: reduce ? 1 : 0.2 }}
              animate={reduce ? { scale: 1 } : { scale: [1, 1.05, 1] }}
              transition={reduce ? { duration: 0 } : { duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: delay + i * 0.18 }}
            />
          </g>
        ))}
        {/* Petal dots */}
        {[
          [74, 58],
          [126, 60],
          [88, 40],
          [116, 34],
          [70, 104],
          [132, 108],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.6" fill="white" opacity="0.85" />
        ))}
        {/* Centre & stamens */}
        <circle cx="100" cy="92" r="13" fill="#f7e3a3" />
        {[-50, -25, 0, 25, 50].map((a) => (
          <g key={a} transform={`rotate(${a} 100 92)`}>
            <line x1="100" y1="90" x2="100" y2="62" stroke="#9a5a6f" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="100" cy="60" rx="3.5" ry="5" fill="#8a4660" />
          </g>
        ))}
      </motion.svg>
    </motion.div>
  );
}

const WING_COLORS = {
  pink: { a: "#ffb3cf", b: "#f06a9e", edge: "#b8466f" },
  lilac: { a: "#dcc8ff", b: "#9d7fe0", edge: "#6a4fb0" },
};

function ButterflySvg({ color, flap }: { color: keyof typeof WING_COLORS; flap: "fast" | "rest" }) {
  const c = WING_COLORS[color];
  const wing = (
    <>
      <path d="M48 36 C 32 4, 4 6, 8 30 C 11 44, 32 44, 48 40 Z" fill={`url(#wing-${color})`} stroke={c.edge} strokeWidth="1.4" />
      <path d="M48 43 C 32 48, 14 64, 24 74 C 34 82, 46 62, 48 47 Z" fill={`url(#wing-${color})`} stroke={c.edge} strokeWidth="1.4" />
      <circle cx="22" cy="24" r="3" fill="white" opacity="0.85" />
      <circle cx="30" cy="62" r="2.2" fill="white" opacity="0.8" />
    </>
  );
  const anim = flap === "fast" ? { scaleX: [1, 0.2, 1] } : { scaleX: [1, 0.55, 1] };
  const tr = flap === "fast" ? { duration: 0.22, repeat: Infinity } : { duration: 1.8, repeat: Infinity, ease: "easeInOut" as const };
  return (
    <svg viewBox="0 0 100 84" className="w-full h-auto overflow-visible drop-shadow-[0_4px_6px_rgba(120,60,100,0.25)]">
      <defs>
        <linearGradient id={`wing-${color}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c.a} />
          <stop offset="100%" stopColor={c.b} />
        </linearGradient>
      </defs>
      <motion.g style={{ transformOrigin: "50px 42px", transformBox: "view-box" }} animate={anim} transition={tr}>
        {wing}
      </motion.g>
      <motion.g style={{ transformOrigin: "50px 42px", transformBox: "view-box" }} animate={anim} transition={tr}>
        <g transform="translate(100 0) scale(-1 1)">{wing}</g>
      </motion.g>
      <ellipse cx="50" cy="44" rx="3.2" ry="17" fill="#5b3446" />
      <path d="M49 28 C 46 18, 42 14, 38 12 M51 28 C 54 18, 58 14, 62 12" stroke="#5b3446" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Butterfly({
  color,
  path,
  delay,
  duration,
  leaving,
  hidden,
  catchAt,
}: {
  color: keyof typeof WING_COLORS;
  path: { left: string[]; top: string[] };
  delay: number;
  duration: number;
  /** Visitor pressed enter: glide to `catchAt` (a top corner of the folder's lid). */
  leaving: boolean;
  /** A Carrier inside the folder front takes over from here. */
  hidden: boolean;
  catchAt: { left: string; top: string };
}) {
  const [landed, setLanded] = useState(false);
  return (
    <motion.div
      aria-hidden
      className="absolute z-40 w-[9%] pointer-events-none"
      initial={{ left: path.left[0], top: path.top[0] }}
      animate={
        leaving
          ? { left: catchAt.left, top: catchAt.top, opacity: hidden ? 0 : 1 }
          : { left: path.left, top: path.top }
      }
      transition={
        leaving
          ? { duration: CATCH_MS / 1000, ease: [0.4, 0, 0.2, 1], opacity: { duration: 0 } }
          : { duration, delay, ease: "easeInOut" }
      }
      onAnimationComplete={() => !leaving && setLanded(true)}
    >
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2"
        animate={landed && !leaving ? { rotate: [-6, -2, -6] } : { rotate: [8, -8, 8] }}
        transition={{ duration: landed ? 4 : 1.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <ButterflySvg color={color} flap={landed && !leaving ? "rest" : "fast"} />
      </motion.div>
    </motion.div>
  );
}

/** A butterfly holding a top corner of the lid while it is lifted (sized for the front's box). */
function Carrier({ color, className }: { color: keyof typeof WING_COLORS; className: string }) {
  return (
    <div aria-hidden className={`absolute z-10 w-[14.5%] pointer-events-none ${className}`}>
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2"
        animate={{ rotate: [6, -6, 6], y: [0, -4, 0] }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
      >
        <ButterflySvg color={color} flap="fast" />
      </motion.div>
    </div>
  );
}

function Bee({ leaving }: { leaving: boolean }) {
  // Visits the right flower, then the left one, resting on each for a moment.
  const left = ["42%", "62%", "82%", "82%", "60%", "36%", "17%", "17%", "30%", "42%"];
  const top = ["86%", "60%", "60%", "60%", "40%", "46%", "64%", "64%", "80%", "86%"];
  const times = [0, 0.12, 0.22, 0.38, 0.5, 0.6, 0.7, 0.86, 0.94, 1];
  return (
    <motion.div
      aria-hidden
      className="absolute z-40 w-[6%] pointer-events-none"
      initial={{ left: left[0], top: top[0], opacity: 0 }}
      animate={leaving ? { top: "-20%", opacity: 1 } : { left, top, opacity: 1 }}
      transition={
        leaving
          ? { duration: 0.7, ease: "easeIn" }
          : {
              left: { duration: 12, times, repeat: Infinity, ease: "easeInOut", delay: 2.8 },
              top: { duration: 12, times, repeat: Infinity, ease: "easeInOut", delay: 2.8 },
              opacity: { duration: 0.4, delay: 2.8 },
            }
      }
    >
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        <svg viewBox="0 0 60 50" className="w-full h-auto overflow-visible drop-shadow-[0_3px_4px_rgba(90,60,40,0.3)]">
          <motion.ellipse
            cx="26"
            cy="16"
            rx="9"
            ry="12"
            fill="white"
            fillOpacity="0.75"
            stroke="#c9b8d8"
            style={{ transformOrigin: "30px 26px", transformBox: "view-box" }}
            animate={{ scaleY: [1, 0.3, 1] }}
            transition={{ duration: 0.12, repeat: Infinity }}
          />
          <motion.ellipse
            cx="36"
            cy="16"
            rx="8"
            ry="11"
            fill="white"
            fillOpacity="0.75"
            stroke="#c9b8d8"
            style={{ transformOrigin: "30px 26px", transformBox: "view-box" }}
            animate={{ scaleY: [0.3, 1, 0.3] }}
            transition={{ duration: 0.12, repeat: Infinity }}
          />
          <clipPath id="beeBody">
            <ellipse cx="30" cy="31" rx="15" ry="10" />
          </clipPath>
          <ellipse cx="30" cy="31" rx="15" ry="10" fill="#f9d66b" />
          <g clipPath="url(#beeBody)" fill="#5b3a4a">
            <rect x="24" y="18" width="4.5" height="26" />
            <rect x="33" y="18" width="4.5" height="26" />
            <rect x="42" y="18" width="5" height="26" />
          </g>
          <circle cx="15" cy="30" r="6" fill="#5b3a4a" />
          <circle cx="13.5" cy="28.5" r="1.4" fill="white" />
          <path d="M13 25 C 10 18, 7 16, 5 16 M16 24 C 15 18, 14 15, 12 13" stroke="#5b3a4a" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </svg>
      </motion.div>
    </motion.div>
  );
}
