import React, { useState } from "react";
import { noticeDialog } from "../ConfirmDialog";
import { ArrowDown, ArrowUp, Eye, EyeOff } from "lucide-react";
import { api, MetaCollection } from "../../lib/api";
import { CmsMeta } from "../../types";

/** Event App.tsx listens to so it can reload public data after a CMS change. */
export const CMS_CHANGED_EVENT = "cms-data-changed";
export const notifyCmsChanged = () => window.dispatchEvent(new Event(CMS_CHANGED_EVENT));

/** Items in display order: by `order`, then original position. */
export function sortByOrder<T extends CmsMeta>(items: T[]): T[] {
  return items
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => (a.item.order ?? a.idx) - (b.item.order ?? b.idx) || a.idx - b.idx)
    .map((x) => x.item);
}

export const isShown = (item: CmsMeta) => item.isVisible !== false;

interface MetaControlsProps<T extends CmsMeta & { id: string }> {
  collection: MetaCollection;
  /** The full list, already in display order. */
  items: T[];
  item: T;
}

/** Show/hide toggle plus move up/down buttons for one CMS row. */
export function MetaControls<T extends CmsMeta & { id: string }>({ collection, items, item }: MetaControlsProps<T>) {
  const [busy, setBusy] = useState(false);
  const idx = items.findIndex((x) => x.id === item.id);
  const visible = isShown(item);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      notifyCmsChanged();
    } catch (err: any) {
      noticeDialog("Gagal menyimpan perubahan", err.message);
    } finally {
      setBusy(false);
    }
  };

  const move = (dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const ids = items.map((x) => x.id);
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    run(() => api.setOrder(collection, ids));
  };

  const btn =
    "p-1.5 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-blue-50 dark:hover:bg-blue-500/10";

  return (
    <>
      <button
        type="button"
        title={visible ? "Sembunyikan dari halaman publik" : "Tampilkan di halaman publik"}
        disabled={busy}
        onClick={() => run(() => api.setVisibility(collection, item.id, !visible))}
        className={`${btn} ${visible ? "text-sky-600 dark:text-sky-400" : "text-slate-400"}`}
      >
        {visible ? <Eye size={14} /> : <EyeOff size={14} />}
      </button>
      <button type="button" title="Naikkan" disabled={busy || idx <= 0} onClick={() => move(-1)} className={`${btn} text-slate-500`}>
        <ArrowUp size={14} />
      </button>
      <button
        type="button"
        title="Turunkan"
        disabled={busy || idx === -1 || idx >= items.length - 1}
        onClick={() => move(1)}
        className={`${btn} text-slate-500`}
      >
        <ArrowDown size={14} />
      </button>
    </>
  );
}
