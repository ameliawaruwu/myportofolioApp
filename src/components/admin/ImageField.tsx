import React, { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { api } from "../../lib/api";

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

/** Image input: paste a URL or upload a file (stored on the CDN, or /uploads without one). */
export const ImageField: React.FC<ImageFieldProps> = ({ label, value, onChange, placeholder }) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      onChange(res.imageUrl);
    } catch (err: any) {
      alert(err.message || "Gagal mengunggah gambar");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-1">
      <label className="text-xs font-bold text-slate-500">{label}</label>
      <div className="flex items-center gap-2">
        {value && (
          <div className="relative shrink-0">
            <img src={value} alt="" className="w-11 h-11 rounded-xl object-cover border border-blue-100 dark:border-blue-500/20 bg-white" />
            <button
              type="button"
              onClick={() => onChange("")}
              title="Hapus gambar"
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white dark:bg-[#2a1d33] border border-blue-200 dark:border-blue-500/30 text-blue-600 flex items-center justify-center"
            >
              <X size={11} />
            </button>
          </div>
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "https://... atau unggah"}
          className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="shrink-0 px-3 py-2.5 rounded-2xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
        >
          <Upload size={13} />
          {uploading ? "..." : "Unggah"}
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
    </div>
  );
};
