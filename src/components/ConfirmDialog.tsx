// In-app replacement for window.confirm / window.alert.
// Mount <ConfirmDialogHost /> once, then `await confirmDialog({...})` anywhere.
import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, Trash2 } from "lucide-react";

export interface ConfirmOptions {
  title: string;
  message?: React.ReactNode;
  confirmLabel?: string;
  /** null = single-button notice (alert replacement). */
  cancelLabel?: string | null;
  tone?: "danger" | "info" | "success";
  /** Closes by itself (as confirm) after this many ms. */
  autoCloseMs?: number;
}

type Request = ConfirmOptions & { resolve: (ok: boolean) => void };

let push: ((req: Request) => void) | null = null;

/** Opens the dialog; resolves true on confirm, false on cancel/Escape/backdrop. */
export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!push) {
      // Host not mounted (should not happen) – fail safe: don't delete.
      resolve(false);
      return;
    }
    push({ ...opts, resolve });
  });
}

/** Delete confirmation with the standard wording. */
export const confirmDelete = (what?: string, detail?: React.ReactNode) =>
  confirmDialog({
    title: what ? `Hapus ${what}?` : "Hapus data ini?",
    message: detail ?? "Data yang dihapus tidak bisa dikembalikan.",
    confirmLabel: "Ya, hapus",
    cancelLabel: "Batal",
    tone: "danger",
  });

/** Success alert shown after create / edit / delete; closes itself after a moment. */
export const successAlert = (title: string, message?: React.ReactNode) =>
  confirmDialog({ title, message, confirmLabel: "OK", cancelLabel: null, tone: "success", autoCloseMs: 2200 }).then(() => undefined);

/** Error/info notice with a single OK button. */
export const noticeDialog = (title: string, message?: React.ReactNode) =>
  confirmDialog({ title, message, confirmLabel: "OK", cancelLabel: null, tone: "info" }).then(() => undefined);

export function ConfirmDialogHost() {
  const [queue, setQueue] = useState<Request[]>([]);
  const current = queue[0];
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    push = (req) => setQueue((q) => [...q, req]);
    return () => {
      push = null;
    };
  }, []);

  const close = (ok: boolean) => {
    if (!current) return;
    current.resolve(ok);
    setQueue((q) => q.slice(1));
  };

  useEffect(() => {
    if (!current) return;
    // Destructive dialogs focus "Batal" so Enter doesn't delete by accident.
    const focusTarget = current.tone === "danger" && current.cancelLabel !== null ? cancelRef : confirmRef;
    const t = setTimeout(() => focusTarget.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(current.cancelLabel === null);
      }
    };
    window.addEventListener("keydown", onKey);
    const auto = current.autoCloseMs ? setTimeout(() => close(true), current.autoCloseMs) : undefined;
    return () => {
      clearTimeout(t);
      if (auto) clearTimeout(auto);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const danger = current?.tone === "danger";
  const success = current?.tone === "success";
  const Icon = danger ? Trash2 : success ? CheckCircle2 : current?.cancelLabel === null ? Info : AlertTriangle;

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key="confirm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close(current.cancelLabel === null);
          }}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-sm rounded-3xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33] p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <span
                className={`shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center ${
                  danger
                    ? "bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400"
                    : success
                      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-sky-300"
                }`}
              >
                <Icon size={20} />
              </span>
              <div className="space-y-1.5 min-w-0">
                <h2 id="confirm-dialog-title" className="font-sans font-extrabold text-base text-slate-900 dark:text-white break-words">
                  {current.title}
                </h2>
                {current.message && <div className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed break-words">{current.message}</div>}
              </div>
            </div>
            {current.autoCloseMs && (
              <motion.div
                key={"bar-" + current.title}
                className="mt-5 h-1 rounded-full bg-emerald-400/70 origin-left"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: current.autoCloseMs / 1000, ease: "linear" }}
              />
            )}
            <div className={`${current.autoCloseMs ? "mt-4" : "mt-6"} flex justify-end gap-2.5`}>
              {current.cancelLabel !== null && (
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={() => close(false)}
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-200 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {current.cancelLabel ?? "Batal"}
                </button>
              )}
              <button
                ref={confirmRef}
                type="button"
                onClick={() => close(true)}
                className={`px-4 py-2 rounded-xl text-sm font-bold text-white transition-colors cursor-pointer ${
                  danger ? "bg-red-600 hover:bg-red-700" : success ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {current.confirmLabel ?? "OK"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
