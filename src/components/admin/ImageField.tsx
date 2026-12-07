import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, X } from "lucide-react";
import { api } from "../../lib/api";

const MAX_MB = 5;

/** Uploads one file from the device to the CDN (or /uploads without a CDN) and returns its URL. */
async function uploadFromDevice(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("File harus berupa gambar (JPG, PNG, WEBP, GIF, AVIF, SVG).");
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Ukuran gambar maksimal ${MAX_MB} MB.`);
  const res = await api.uploadImage(file);
  return res.imageUrl;
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** Shape of the preview: "square" for logos/avatars, "wide" for banners and screenshots. */
  shape?: "square" | "wide";
}

/** Single image picked from the device and uploaded to the CDN; no link input. */
export const ImageField: React.FC<ImageFieldProps> = ({ label, value, onChange, shape = "square" }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      onChange(await uploadFromDevice(file));
    } catch (err: any) {
      setError(err.message || "Gagal mengunggah gambar");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const box = shape === "wide" ? "w-full aspect-[16/9]" : "w-24 h-24";

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-500 block">{label}</label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          title={value ? "Ganti gambar" : "Pilih gambar dari perangkat"}
          className={`${box} ${shape === "wide" ? "max-w-sm" : ""} relative shrink-0 rounded-2xl overflow-hidden border-2 border-dashed border-blue-200 dark:border-blue-500/30 bg-blue-50/50 dark:bg-blue-500/5 hover:border-blue-400 flex items-center justify-center text-blue-600 dark:text-blue-300 disabled:opacity-60`}
        >
          {value ? (
            <img src={value} alt="" className="absolute inset-0 w-full h-full object-cover bg-white" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-[11px] font-bold">
              <ImagePlus size={20} />
              Pilih foto
            </span>
          )}
          {uploading && (
            <span className="absolute inset-0 bg-white/70 dark:bg-black/50 flex items-center justify-center">
              <Loader2 size={20} className="animate-spin" />
            </span>
          )}
        </button>
        <div className="flex flex-col gap-1.5 text-xs">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold flex items-center gap-1.5 disabled:opacity-50"
          >
            {value ? <RefreshCw size={13} /> : <ImagePlus size={13} />}
            {uploading ? "Mengunggah..." : value ? "Ganti" : "Unggah dari perangkat"}
          </button>
          {value && !uploading && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-3 py-2 rounded-xl text-slate-500 hover:text-red-600 font-bold flex items-center gap-1.5"
            >
              <X size={13} /> Hapus
            </button>
          )}
          <span className="text-[11px] text-slate-400">Maks. {MAX_MB} MB · disimpan di CDN</span>
        </div>
      </div>
      {error && <p className="text-[11px] text-red-500">{error}</p>}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
    </div>
  );
};

interface MultiImageFieldProps {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
}

/** Several images (e.g. a carousel) picked from the device and uploaded to the CDN in order. */
export const MultiImageField: React.FC<MultiImageFieldProps> = ({ label, value, onChange }) => {
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const latest = useRef(value);
  latest.current = value;

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    const list = Array.from(files);
    setUploading(list.length);
    const added: string[] = [];
    for (const file of list) {
      try {
        added.push(await uploadFromDevice(file));
      } catch (err: any) {
        setError(`${file.name}: ${err.message || "gagal diunggah"}`);
      }
      setUploading((n) => n - 1);
    }
    if (added.length) onChange([...latest.current, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-500 block">{label}</label>
      <div
        className="flex flex-wrap gap-2"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        {value.map((url, i) => (
          <div key={url + i} className="group relative w-24 h-24 rounded-2xl overflow-hidden border border-blue-100 dark:border-blue-500/20 bg-white">
            <img src={url} alt="" className="w-full h-full object-cover" />
            <span className="absolute top-1 left-1 px-1.5 rounded-md bg-black/60 text-white text-[10px] font-bold">{i + 1}</span>
            <button
              type="button"
              onClick={() => onChange(value.filter((_, k) => k !== i))}
              title="Hapus foto"
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/90 text-red-600 flex items-center justify-center"
            >
              <X size={11} />
            </button>
            <div className="absolute bottom-1 inset-x-1 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="px-1.5 rounded-md bg-white/90 text-[11px] font-bold disabled:opacity-30" title="Geser ke kiri">
                ‹
              </button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="px-1.5 rounded-md bg-white/90 text-[11px] font-bold disabled:opacity-30" title="Geser ke kanan">
                ›
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          disabled={uploading > 0}
          onClick={() => inputRef.current?.click()}
          className="w-24 h-24 rounded-2xl border-2 border-dashed border-blue-200 dark:border-blue-500/30 bg-blue-50/50 dark:bg-blue-500/5 hover:border-blue-400 text-blue-600 dark:text-blue-300 flex flex-col items-center justify-center gap-1 text-[11px] font-bold disabled:opacity-60"
        >
          {uploading > 0 ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
          {uploading > 0 ? `${uploading} lagi...` : "Tambah foto"}
        </button>
      </div>
      <p className="text-[11px] text-slate-400">Bisa pilih beberapa foto sekaligus · maks. {MAX_MB} MB per foto · disimpan di CDN</p>
      {error && <p className="text-[11px] text-red-500">{error}</p>}
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
    </div>
  );
};
