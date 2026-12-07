import React from "react";
import { AlertCircle } from "lucide-react";
import { ImageField, MultiImageField } from "./ImageField";

interface AdminProfileTabProps {
  profileForm: any;
  setProfileForm: React.Dispatch<React.SetStateAction<any>>;
  handleProfileUpdate: (e: React.FormEvent) => void;
  cmsSubmitting: boolean;
  cmsMessage: { type: "success" | "error"; text: string } | null;
  t: any;
}

export const AdminProfileTab: React.FC<AdminProfileTabProps> = ({
  profileForm,
  setProfileForm,
  handleProfileUpdate,
  cmsSubmitting,
  cmsMessage,
  t,
}) => {
  return (
    <div className="p-6 sm:p-8 rounded-3xl border border-blue-100 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33]/70 space-y-8">
      <div className="border-b border-blue-100 dark:border-blue-500/20 pb-4">
        <h2 className="font-sans font-bold text-xl">{t.adminProfileTitle}</h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
          Kelola seluruh konten, identitas, foto, kontak, dan teks website Anda secara dinamis.
        </p>
      </div>

      <form onSubmit={handleProfileUpdate} className="space-y-8">
        {/* SECTION 1: Identitas & Avatar */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 border-b border-blue-500/20 pb-2">
            1. Identitas Pribadi & Avatar Hero
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Nama Lengkap (*Full Name*)</label>
              <input
                type="text"
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="Amelia Waruwu"
              />
            </div>
            <ImageField
              label="Foto Profil Hero"
              value={profileForm.avatarUrl}
              onChange={(url) => setProfileForm((f: any) => ({ ...f, avatarUrl: url }))}
            />
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Status Badge Hero</label>
              <input
                type="text"
                value={profileForm.heroBadgeId}
                onChange={(e) => setProfileForm({ ...profileForm, heroBadgeId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="Tersedia untuk Kolaborasi"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: Hero Title & Subtitle */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 border-b border-blue-500/20 pb-2">
            2. Pengaturan Teks Hero Banner Utama
          </h3>
          <p className="text-[11px] text-slate-400">Sapaan "Hi! Saya …" di Beranda diambil otomatis dari Nama Lengkap.</p>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">{t.placeholderSubId} (*Pisahkan dengan &*)</label>
              <input
                type="text"
                required
                value={profileForm.heroSubtitleId}
                onChange={(e) => setProfileForm({ ...profileForm, heroSubtitleId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Tentang Saya Card & Carousel */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 border-b border-blue-500/20 pb-2">
            3. Ringkasan & Bio (About Me Section)
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Subjudul Kartu</label>
              <input
                type="text"
                value={profileForm.aboutCardSubtitleId}
                onChange={(e) => setProfileForm({ ...profileForm, aboutCardSubtitleId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="Full-Stack Engineer & Frontend Specialist"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">{t.placeholderDescId}</label>
              <textarea
                rows={4}
                required
                value={profileForm.aboutMeId}
                onChange={(e) => setProfileForm({ ...profileForm, aboutMeId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20 resize-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500">URL CV (Link Google Drive / PDF)</label>
            <input
              type="url"
              value={profileForm.cvUrl}
              onChange={(e) => setProfileForm({ ...profileForm, cvUrl: e.target.value })}
              className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
              placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
            />
          </div>
          <div className="pt-1">
            <MultiImageField
              label="Foto Carousel Tentang Saya"
              value={String(profileForm.aboutPhotosText || "").split("\n").map((u) => u.trim()).filter(Boolean)}
              onChange={(urls) => setProfileForm((f: any) => ({ ...f, aboutPhotosText: urls.join("\n") }))}
            />
          </div>
        </div>

        {/* SECTION 4: Kontak & Sosial Media */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 border-b border-blue-500/20 pb-2">
            4. Kontak &amp; Sosial Media
          </h3>
          <p className="text-[11px] text-slate-400">Kosongkan kolom yang tidak ingin ditampilkan di halaman publik.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Email</label>
              <input
                type="email"
                value={profileForm.contactEmail}
                onChange={(e) => setProfileForm({ ...profileForm, contactEmail: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="nama@email.com"
              />
              <p className="text-[11px] text-slate-400">Ditampilkan sebagai tombol "Kirim Email".</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Instagram</label>
              <input
                type="text"
                value={profileForm.contactInstagram}
                onChange={(e) => setProfileForm({ ...profileForm, contactInstagram: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="@username atau https://instagram.com/username"
              />
              <p className="text-[11px] text-slate-400">Boleh isi username saja.</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">LinkedIn</label>
              <input
                type="text"
                value={profileForm.contactLinkedin}
                onChange={(e) => setProfileForm({ ...profileForm, contactLinkedin: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="https://linkedin.com/in/username"
              />
              <p className="text-[11px] text-slate-400">Boleh isi username / link profil.</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">GitHub</label>
              <input
                type="text"
                value={profileForm.contactGithub}
                onChange={(e) => setProfileForm({ ...profileForm, contactGithub: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="@username atau https://github.com/username"
              />
              <p className="text-[11px] text-slate-400">Boleh isi username saja.</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">WhatsApp</label>
              <input
                type="text"
                value={profileForm.contactWhatsapp}
                onChange={(e) => setProfileForm({ ...profileForm, contactWhatsapp: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="6281234567890"
              />
              <p className="text-[11px] text-slate-400">Nomor dengan kode negara, atau link wa.me.</p>
            </div>
          </div>
        </div>

        {/* Languages spoken (shown as a bubble on Home) */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 border-b border-blue-500/20 pb-2">
            Bahasa yang Dikuasai
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Bahasa</label>
              <input
                type="text"
                value={profileForm.languagesId}
                onChange={(e) => setProfileForm({ ...profileForm, languagesId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="Indonesia, Inggris"
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-400">Pisahkan dengan koma. Kosongkan untuk menyembunyikan gelembung bahasa di Beranda.</p>
        </div>

        {/* SECTION 5: Motto & Footer */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 border-b border-blue-500/20 pb-2">
            5. Motto & Pengaturan Footer
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Motto Footer</label>
              <input
                type="text"
                value={profileForm.footerQuoteId}
                onChange={(e) => setProfileForm({ ...profileForm, footerQuoteId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                placeholder="Berkomitmen pada arsitektur bersih berkinerja tinggi"
              />
            </div>
          </div>
        </div>

        {cmsMessage && (
          <div className={`p-4 rounded-xl flex items-center gap-2 text-xs font-medium ${
            cmsMessage.type === "success" ? "bg-green-50 text-green-700 dark:bg-green-950/30" : "bg-red-50 text-red-700 dark:bg-red-950/30"
          }`}>
            <AlertCircle size={16} />
            <span>{cmsMessage.text}</span>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={cmsSubmitting}
            className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all cursor-pointer flex items-center gap-2"
          >
            {cmsSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>Simpan Perubahan Profile</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
