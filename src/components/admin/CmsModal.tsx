import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ImageField, MultiImageField } from "./ImageField";
import { Project, Skill, Education, CERT_CATEGORIES } from "../../types";

interface CmsModalProps {
  isOpen: boolean;
  onClose: () => void;
  cmsActionType: "add" | "edit";
  adminTab: string;
  cmsTargetId: string | null;
  setCmsTargetId: (id: string | null) => void;
  cmsSubmitting: boolean;
  handleCmsSubmit: (e: React.FormEvent, entityType: string) => void;
  projectForm: any;
  setProjectForm: React.Dispatch<React.SetStateAction<any>>;
  projectFile: File | null;
  setProjectFile: (file: File | null) => void;
  projects: Project[];
  skills: Skill[];
  skillForm: any;
  setSkillForm: React.Dispatch<React.SetStateAction<any>>;
  skillFile: File | null;
  setSkillFile: (file: File | null) => void;
  eduForm: any;
  setEduForm: React.Dispatch<React.SetStateAction<any>>;
  expForm: any;
  setExpForm: React.Dispatch<React.SetStateAction<any>>;
  certForm: any;
  setCertForm: React.Dispatch<React.SetStateAction<any>>;
  educations: Education[];
  t: any;
}

export const CmsModal: React.FC<CmsModalProps> = ({
  isOpen,
  onClose,
  cmsActionType,
  adminTab,
  cmsTargetId,
  setCmsTargetId,
  cmsSubmitting,
  handleCmsSubmit,
  projectForm,
  setProjectForm,
  projectFile,
  setProjectFile,
  projects,
  skills,
  skillForm,
  setSkillForm,
  skillFile,
  setSkillFile,
  eduForm,
  setEduForm,
  expForm,
  setExpForm,
  certForm,
  setCertForm,
  educations,
  t,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3f2a3a]/30 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl border border-blue-100 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33] shadow-2xl space-y-6"
        >
          <div className="flex items-center justify-between border-b border-blue-100/70 dark:border-blue-500/20 pb-3">
            <h3 className="font-sans font-bold text-lg">
              {cmsActionType === "add" ? "Tambah Baru / Add New" : "Edit Item"} – {adminTab.toUpperCase()}
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-400"
            >
              <X size={18} />
            </button>
          </div>

          {/* DYNAMIC FORMS BASED ON TAB */}

          {/* 1. Project Form */}
          {adminTab === "projects" && (
            <form onSubmit={(e) => handleCmsSubmit(e, "project")} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Project Title</label>
                <input
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                  placeholder="My Enterprise App"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Tagline / Subjudul (opsional)</label>
                <input
                  type="text"
                  maxLength={120}
                  value={projectForm.taglineId || ""}
                  onChange={(e) => setProjectForm({ ...projectForm, taglineId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                  placeholder="B2B Micro E-Commerce CMS untuk UMKM & Brand Lokal"
                />
                <p className="text-[11px] text-slate-400">Kalimat tebal di bawah judul pada slider Proyek di Beranda. Terjemahan Inggris dibuat otomatis.</p>
              </div>

              {/* Multi-language inputs */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t.placeholderDescId}</label>
                  <textarea
                    rows={3}
                    required
                    value={projectForm.descId}
                    onChange={(e) => setProjectForm({ ...projectForm, descId: e.target.value })}
                    className="w-full px-4 py-2 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20 resize-none"
                  />
                </div>
              </div>

              {/* Image Options: Upload vs direct url */}
              <ImageField
                label={t.imageFileLabel}
                shape="wide"
                value={projectForm.imageUrl}
                onChange={(url) => {
                  setProjectFile(null);
                  setProjectForm((f: any) => ({ ...f, imageUrl: url }));
                }}
              />

              <MultiImageField
                label="Screenshot Halaman (opsional, maks. 12)"
                value={projectForm.gallery || []}
                onChange={(urls) => setProjectForm((f: any) => ({ ...f, gallery: urls.slice(0, 12) }))}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Live Demo URL</label>
                  <input
                    type="url"
                    value={projectForm.demoUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                    placeholder="https://example.com"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">GitHub Repository URL</label>
                  <input
                    type="url"
                    value={projectForm.repoUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                    placeholder="https://github.com/user/repo"
                  />
                </div>
              </div>

              {/* Skills/Technologies tags selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">Tech Skills Integration</label>
                <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto p-2 border border-blue-100 dark:border-blue-500/20 rounded-2xl">
                  {skills.map((sk) => {
                    const isSelected = projectForm.skills.includes(sk.name);
                    return (
                      <button
                        type="button"
                        key={sk.id}
                        onClick={() => {
                          const list = isSelected
                            ? projectForm.skills.filter((x: string) => x !== sk.name)
                            : [...projectForm.skills, sk.name];
                          setProjectForm({ ...projectForm, skills: list });
                        }}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                            : "bg-blue-50 dark:bg-blue-500/10 text-slate-600 dark:text-zinc-400 hover:bg-blue-100 dark:hover:bg-blue-500/20"
                        }`}
                      >
                        {sk.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-blue-100/70 dark:border-blue-500/20">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl border border-blue-200 text-slate-700 text-xs font-bold"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={cmsSubmitting}
                  className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-bold"
                >
                  {cmsSubmitting ? t.savingBtn : t.saveBtn}
                </button>
              </div>
            </form>
          )}

          {/* 2. Skill Form */}
          {adminTab === "skills" && (
            <form onSubmit={(e) => handleCmsSubmit(e, "skill")} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Skill Name</label>
                <input
                  type="text"
                  required
                  value={skillForm.name}
                  onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                  placeholder="React.js"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Category</label>
                <select
                  value={skillForm.category}
                  onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20 dark:bg-[#2a1d33]"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Tools">Tools</option>
                  <option value="Soft Skills">Soft Skills</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {/* Icon Options: Upload vs direct url */}
              <div className="p-4 rounded-2xl border border-blue-100 dark:border-blue-500/20 space-y-3">
                <span className="text-xs font-bold text-slate-500 block">Upload File Logo / Icon (Opsional - dari Komputer)</span>
                <input
                  type="file"
                  accept="image/*, .svg, image/svg+xml"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSkillFile(e.target.files[0]);
                    }
                  }}
                  className="text-xs cursor-pointer block w-full text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-950/60 dark:file:text-blue-400"
                />
                {skillFile && (
                  <p className="text-xs text-blue-600 font-medium">File terpilih: {skillFile.name}</p>
                )}
                <div className="relative flex items-center justify-center my-2 text-xs text-slate-400">
                  <span className="border-t border-blue-100 dark:border-blue-500/20 w-full" />
                  <span className="px-2 shrink-0">ATAU</span>
                  <span className="border-t border-blue-100 dark:border-blue-500/20 w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">URL Logo / Icon (Google Drive / Link Gambar / SVG)</label>
                  <input
                    type="text"
                    value={skillForm.iconUrl}
                    onChange={(e) => setSkillForm({ ...skillForm, iconUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                    placeholder="https://drive.google.com/... atau link PNG/SVG"
                  />
                  <p className="text-[11px] text-slate-400">
                    Tips: Biarkan kosong untuk deteksi otomatis ikon (React, Tailwind, Node, Git, dll.), atau upload file di atas / masukkan link.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-blue-100/70 dark:border-blue-500/20">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl border border-blue-200 text-slate-700 text-xs font-bold"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={cmsSubmitting}
                  className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-bold"
                >
                  {cmsSubmitting ? t.savingBtn : t.saveBtn}
                </button>
              </div>
            </form>
          )}

          {/* 3. Work experience / education form: each has its own admin tab */}
          {(adminTab === "experience" || adminTab === "education") && (
            <div className="space-y-6">
              {adminTab === "education" ? (
                <form onSubmit={(e) => handleCmsSubmit(e, "education")} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">{t.placeholderInstitution}</label>
                    <input
                      type="text"
                      required
                      value={eduForm.institution}
                      onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      placeholder="Universitas Indonesia"
                    />
                  </div>

                  {/* Beranda shows "degree" split on " - " into title + major, so edit them separately. */}
                  {(() => {
                    const [title = "", ...rest] = String(eduForm.degree || "").split(/\s+-\s+/);
                    const major = rest.join(" - ");
                    const setDegree = (tTitle: string, tMajor: string) =>
                      setEduForm({ ...eduForm, degree: tMajor.trim() ? `${tTitle} - ${tMajor}` : tTitle });
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-500">Gelar / Jenjang</label>
                          <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setDegree(e.target.value, major)}
                            className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                            placeholder="Sarjana Komputer (S.Kom)"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-500">Jurusan / Program Studi</label>
                          <input
                            type="text"
                            value={major}
                            onChange={(e) => setDegree(title, e.target.value)}
                            className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                            placeholder="Teknik Informatika"
                          />
                        </div>
                      </div>
                    );
                  })()}

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">IPK / GPA (opsional)</label>
                    <input
                      type="text"
                      maxLength={20}
                      value={eduForm.gpa || ""}
                      onChange={(e) => setEduForm({ ...eduForm, gpa: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      placeholder="3.85 / 4.00"
                    />
                    <p className="text-[11px] text-slate-400">Tampil sebagai badge IPK di Beranda dan halaman Pendidikan. Kosongkan jika tidak ingin ditampilkan.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderStartYear}</label>
                      <input
                        type="number"
                        required
                        value={eduForm.startYear}
                        onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderEndYear}</label>
                      <input
                        type="number"
                        value={eduForm.endYear}
                        onChange={(e) => setEduForm({ ...eduForm, endYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-blue-100/70 dark:border-blue-500/20">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-2xl border border-blue-200 text-slate-700 text-xs font-bold"
                    >
                      {t.cancelBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={cmsSubmitting}
                      className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-bold"
                    >
                      {cmsSubmitting ? t.savingBtn : t.saveBtn}
                    </button>
                  </div>
                </form>
              ) : (
                /* Render Experience Form */
                <form onSubmit={(e) => handleCmsSubmit(e, "experience")} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">{t.placeholderCompany}</label>
                    <input
                      type="text"
                      required
                      value={expForm.company}
                      onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      placeholder="PT Solusi Digital"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">{t.placeholderRole}</label>
                    <input
                      type="text"
                      required
                      value={expForm.role}
                      onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      placeholder="Senior Frontend Developer"
                    />
                  </div>

                  <ImageField
                    label="Logo perusahaan (opsional)"
                    value={expForm.imageUrl || ""}
                    onChange={(url) => setExpForm({ ...expForm, imageUrl: url })}
                  />

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderDescId}</label>
                      <textarea
                        rows={3}
                        required
                        value={expForm.descId}
                        onChange={(e) => setExpForm({ ...expForm, descId: e.target.value })}
                        className="w-full px-4 py-2 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20 resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderStartDate}</label>
                      <input
                        type="date"
                        required
                        value={expForm.startDate}
                        onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderEndDate}</label>
                      <input
                        type="date"
                        value={expForm.endDate}
                        onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-blue-100/70 dark:border-blue-500/20">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-2xl border border-blue-200 text-slate-700 text-xs font-bold"
                    >
                      {t.cancelBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={cmsSubmitting}
                      className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-bold"
                    >
                      {cmsSubmitting ? t.savingBtn : t.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 4. Certification Form */}
          {adminTab === "certs" && (
            <form onSubmit={(e) => handleCmsSubmit(e, "cert")} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Certificate Title</label>
                <input
                  type="text"
                  required
                  value={certForm.title}
                  onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                  placeholder="Google Project Manager"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Jenis</label>
                <div className="grid grid-cols-3 gap-2">
                  {CERT_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCertForm({ ...certForm, category: c.id })}
                      className={`px-3 py-2 rounded-2xl border text-xs font-bold transition-colors cursor-pointer ${
                        (certForm.category || "certification") === c.id
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200"
                          : "border-blue-100 dark:border-blue-500/20 text-slate-500 hover:border-blue-300"
                      }`}
                    >
                      {c.label[0]}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400">Sertifikasi: Oracle, AWS, Dicoding. Bootcamp: program pelatihan. Lomba: juara, finalis, peserta kompetisi.</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t.placeholderIssuer}</label>
                <input
                  type="text"
                  required
                  value={certForm.issuer}
                  onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                  placeholder="Coursera"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t.placeholderCertUrl}</label>
                <input
                  type="url"
                  value={certForm.credentialUrl}
                  onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                  placeholder="https://coursera.org/verify/..."
                />
                <p className="text-[11px] text-slate-400">Link verifikasi resmi (Dicoding, Credly, Coursera, dll). Pengunjung bisa klik untuk mengecek keasliannya.</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">ID / Nomor Kredensial (opsional)</label>
                <input
                  type="text"
                  value={certForm.credentialId || ""}
                  onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                  placeholder="mis. 0LZ0R1N3KP65"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Tanggal terbit (opsional)</label>
                <input
                  type="month"
                  value={certForm.issuedAt || ""}
                  onChange={(e) => setCertForm({ ...certForm, issuedAt: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-transparent text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-200/60 dark:focus:border-blue-400/50 dark:focus:ring-blue-500/20"
                />
              </div>

              <label className="flex items-start gap-3 p-3 rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!certForm.featured}
                  onChange={(e) => setCertForm({ ...certForm, featured: e.target.checked })}
                  className="mt-0.5 accent-amber-500"
                />
                <span className="text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200">Jadikan unggulan</span>
                  <span className="block text-slate-500">Ditampilkan di kartu Sertifikasi pada Beranda (maks. 3, unggulan didahulukan).</span>
                </span>
              </label>

              <ImageField
                label="Gambar sertifikat (opsional)"
                shape="wide"
                value={certForm.imageUrl || ""}
                onChange={(url) => setCertForm({ ...certForm, imageUrl: url })}
              />

              <div className="flex justify-end gap-3 pt-4 border-t border-blue-100/70 dark:border-blue-500/20">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl border border-blue-200 text-slate-700 text-xs font-bold"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={cmsSubmitting}
                  className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-bold"
                >
                  {cmsSubmitting ? t.savingBtn : t.saveBtn}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
