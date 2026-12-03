import React, { useState } from "react";
import { Plus, Edit3, Trash2, X, LayoutList, AlignLeft, ChevronUp, ChevronDown } from "lucide-react";
import { CustomSection, CustomSectionItem, MultilingualText } from "../../types";
import { api } from "../../lib/api";
import { MetaControls, isShown, notifyCmsChanged } from "./AdminMetaControls";
import { ImageField } from "./ImageField";

const emptyMl = (): MultilingualText => ({ id: "", en: "" });

const emptyItem = (): CustomSectionItem => ({
  id: `new-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
  title: emptyMl(),
  subtitle: emptyMl(),
  description: emptyMl(),
  icon: "",
  imageUrl: "",
  linkUrl: "",
});

const emptySection = (): Omit<CustomSection, "id"> & { id?: string } => ({
  slug: "",
  navLabel: emptyMl(),
  title: emptyMl(),
  subtitle: emptyMl(),
  icon: "",
  mode: "items",
  items: [],
  text: { body: emptyMl(), imageUrl: "", linkUrl: "", linkLabel: emptyMl() },
});

type Draft = ReturnType<typeof emptySection>;

const inputCls = "w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm";
const labelCls = "text-xs font-bold text-slate-500";

/** Two inputs (ID / EN) for a multilingual field. */
const MlInput: React.FC<{
  label: string;
  value: MultilingualText;
  onChange: (v: MultilingualText) => void;
  multiline?: boolean;
}> = ({ label, value, onChange, multiline }) => (
  <div className="space-y-1">
    <label className={labelCls}>{label}</label>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {(["id", "en"] as const).map((lang) =>
        multiline ? (
          <textarea
            key={lang}
            rows={3}
            value={value[lang]}
            placeholder={lang.toUpperCase()}
            onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
            className={inputCls}
          />
        ) : (
          <input
            key={lang}
            value={value[lang]}
            placeholder={lang.toUpperCase()}
            onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
            className={inputCls}
          />
        )
      )}
    </div>
  </div>
);

interface AdminCustomSectionsTabProps {
  /** All sections, sorted by order. */
  sections: CustomSection[];
  lang: "id" | "en";
}

export const AdminCustomSectionsTab: React.FC<AdminCustomSectionsTabProps> = ({ sections, lang }) => {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pick = (v: MultilingualText) => v?.[lang] || v?.id || v?.en || "";

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => (d ? { ...d, [key]: value } : d));
  const setText = (patch: Partial<Draft["text"]>) => setDraft((d) => (d ? { ...d, text: { ...d.text, ...patch } } : d));
  const setItem = (idx: number, patch: Partial<CustomSectionItem>) =>
    setDraft((d) => (d ? { ...d, items: d.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) } : d));
  const moveItem = (idx: number, dir: -1 | 1) =>
    setDraft((d) => {
      if (!d) return d;
      const target = idx + dir;
      if (target < 0 || target >= d.items.length) return d;
      const items = [...d.items];
      [items[idx], items[target]] = [items[target], items[idx]];
      return { ...d, items };
    });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.title.id.trim() && !draft.title.en.trim()) {
      setError("Judul section wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...draft,
        // ids starting with "new-" are client-only; let the server assign real ones
        items: draft.items.map((it) => (it.id.startsWith("new-") ? { ...it, id: "" } : it)),
      };
      if (draft.id) await api.updateCustomSection(draft.id, payload);
      else await api.createCustomSection(payload);
      notifyCmsChanged();
      setDraft(null);
    } catch (err: any) {
      setError(err.message || "Gagal menyimpan section");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (s: CustomSection) => {
    if (!confirm(`Hapus section "${pick(s.title)}" beserta semua isinya?`)) return;
    try {
      await api.deleteCustomSection(s.id);
      notifyCmsChanged();
    } catch (err: any) {
      alert(err.message || "Gagal menghapus section");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-bold text-lg">Custom Sections</h2>
          <p className="text-xs text-slate-500">
            Tambah section baru di halaman publik (mis. Organisasi, Penghargaan, Layanan). Muncul sebelum bagian Kontak.
          </p>
        </div>
        <button
          onClick={() => {
            setDraft(emptySection());
            setError("");
          }}
          className="shrink-0 px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
          id="addCustomSectionBtn"
        >
          <Plus size={14} />
          <span>Tambah</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-200 dark:border-zinc-800 rounded-3xl">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 dark:bg-zinc-900 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-zinc-800">
              <th className="px-6 py-3.5">Title</th>
              <th className="px-6 py-3.5">Slug</th>
              <th className="px-6 py-3.5">Mode</th>
              <th className="px-6 py-3.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
            {sections.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                  Belum ada custom section.
                </td>
              </tr>
            ) : (
              sections.map((s) => (
                <tr key={s.id} className={`hover:bg-slate-50/50 dark:hover:bg-zinc-900/20 ${isShown(s) ? "" : "opacity-50"}`}>
                  <td className="px-6 py-3 font-semibold">{pick(s.title)}</td>
                  <td className="px-6 py-3 font-mono text-[11px] text-slate-500">#{s.slug}</td>
                  <td className="px-6 py-3">
                    <span className="bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 px-2 py-0.5 rounded-lg text-[10px] font-semibold">
                      {s.mode === "text" ? "Teks" : `${s.items?.length || 0} item`}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <MetaControls collection="customSections" items={sections} item={s} />
                      <button
                        onClick={() => {
                          setDraft(JSON.parse(JSON.stringify(s)));
                          setError("");
                        }}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-blue-600 dark:text-blue-400"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button onClick={() => remove(s)} className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {draft && (
        <div className="fixed inset-0 z-[60] bg-[#3f2a3a]/30 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <form
            onSubmit={save}
            className="w-full max-w-3xl my-8 bg-white dark:bg-[#2a1d33] border border-blue-100 dark:border-blue-500/20 rounded-3xl p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg title-gradient-primary">{draft.id ? "Edit Section" : "Section Baru"}</h3>
              <button type="button" onClick={() => setDraft(null)} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10">
                <X size={18} />
              </button>
            </div>

            <MlInput label="Judul section" value={draft.title} onChange={(v) => set("title", v)} />
            <MlInput label="Subjudul (opsional)" value={draft.subtitle} onChange={(v) => set("subtitle", v)} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <MlInput label="Label menu navigasi (kosong = pakai judul)" value={draft.navLabel} onChange={(v) => set("navLabel", v)} />
              <div className="space-y-1">
                <label className={labelCls}>Slug / anchor (opsional)</label>
                <input value={draft.slug} onChange={(e) => set("slug", e.target.value)} placeholder="organisasi" className={inputCls} />
              </div>
            </div>

            <div className="space-y-1">
              <label className={labelCls}>Tipe konten</label>
              <div className="flex gap-2">
                {([
                  ["items", "Daftar kartu", LayoutList],
                  ["text", "Teks + gambar", AlignLeft],
                ] as const).map(([mode, label, Icon]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => set("mode", mode)}
                    className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                      draft.mode === mode
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-blue-50 dark:hover:bg-blue-500/10"
                    }`}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {draft.mode === "text" ? (
              <div className="space-y-3 rounded-2xl bg-blue-50/50 dark:bg-blue-500/5 p-4">
                <MlInput label="Isi teks" value={draft.text.body} onChange={(v) => setText({ body: v })} multiline />
                <ImageField label="Gambar (opsional)" value={draft.text.imageUrl} onChange={(v) => setText({ imageUrl: v })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className={labelCls}>Link tombol (opsional)</label>
                    <input value={draft.text.linkUrl} onChange={(e) => setText({ linkUrl: e.target.value })} placeholder="https://..." className={inputCls} />
                  </div>
                  <MlInput label="Teks tombol" value={draft.text.linkLabel} onChange={(v) => setText({ linkLabel: v })} />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {draft.items.map((it, idx) => (
                  <div key={it.id || idx} className="rounded-2xl bg-blue-50/50 dark:bg-blue-500/5 border border-blue-100 dark:border-blue-500/10 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-700 dark:text-blue-300">Item {idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" disabled={idx === 0} onClick={() => moveItem(idx, -1)} className="p-1 rounded-lg disabled:opacity-30 hover:bg-white dark:hover:bg-blue-500/10">
                          <ChevronUp size={14} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.items.length - 1}
                          onClick={() => moveItem(idx, 1)}
                          className="p-1 rounded-lg disabled:opacity-30 hover:bg-white dark:hover:bg-blue-500/10"
                        >
                          <ChevronDown size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => set("items", draft.items.filter((_, i) => i !== idx))}
                          className="p-1 rounded-lg text-red-600 hover:bg-red-100 dark:hover:bg-red-950/40"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <MlInput label="Judul" value={it.title} onChange={(v) => setItem(idx, { title: v })} />
                    <MlInput label="Subjudul (mis. peran / tahun)" value={it.subtitle} onChange={(v) => setItem(idx, { subtitle: v })} />
                    <MlInput label="Deskripsi" value={it.description} onChange={(v) => setItem(idx, { description: v })} multiline />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className={labelCls}>Ikon (nama lucide, mis. Award, atau URL gambar)</label>
                        <input value={it.icon} onChange={(e) => setItem(idx, { icon: e.target.value })} placeholder="Award" className={inputCls} />
                      </div>
                      <div className="space-y-1">
                        <label className={labelCls}>Link (opsional)</label>
                        <input value={it.linkUrl} onChange={(e) => setItem(idx, { linkUrl: e.target.value })} placeholder="https://..." className={inputCls} />
                      </div>
                    </div>
                    <ImageField label="Gambar (opsional)" value={it.imageUrl} onChange={(v) => setItem(idx, { imageUrl: v })} />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => set("items", [...draft.items, emptyItem()])}
                  className="w-full py-3 rounded-2xl border-2 border-dashed border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-blue-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-blue-50 dark:hover:bg-blue-500/5"
                >
                  <Plus size={14} /> Tambah item
                </button>
              </div>
            )}

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDraft(null)} className="px-5 py-2.5 rounded-2xl text-sm font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800">
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
