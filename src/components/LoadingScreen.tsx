// Short intro splash: the AW mark draws itself while a progress bar fills,
// then the whole screen fades away. Shown once per browser session.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const DURATION = 900; // ms until the bar is full

export function LoadingScreen({ name, onDone }: { name: string; onDone: () => void }) {
  const reduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const total = reduceMotion ? 250 : DURATION;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / total);
      setProgress(Math.round(p * 100));
      if (p < 1) frame = requestAnimationFrame(tick);
      else setTimeout(() => setVisible(false), 150);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduceMotion]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="loader"
          role="status"
          aria-label="Loading"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-pastel-wash dark:bg-[#1e1424]"
        >
          <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-sky-300/30 blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-blue-300/25 blur-3xl" />
          </div>

          <motion.svg
            viewBox="0 0 64 48"
            fill="none"
            className="relative w-20 h-16 text-slate-900 dark:text-white"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <motion.path
              d="M 6 42 L 18 10 L 28 36 L 38 18 L 48 36 L 56 24"
              stroke="currentColor"
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reduceMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: "easeInOut" }}
            />
            <motion.path
              d="M 11 26 L 25 26"
              stroke="#EF86B2"
              strokeWidth="4.8"
              strokeLinecap="round"
              initial={{ pathLength: reduceMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3, delay: 0.45 }}
            />
            <motion.circle
              cx="33.5"
              cy="27"
              r="3.8"
              fill="#EF86B2"
              initial={{ scale: reduceMotion ? 1 : 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 14, delay: 0.55 }}
            />
          </motion.svg>

          <div className="relative flex flex-col items-center gap-3">
            <span className="text-[11px] font-bold tracking-[0.3em] uppercase text-slate-500 dark:text-zinc-400">{name}</span>
            <div className="w-48 h-1.5 rounded-full bg-white/70 dark:bg-white/10 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-bold tabular-nums text-blue-600 dark:text-sky-300">{progress}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
