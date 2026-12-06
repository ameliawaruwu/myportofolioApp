import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ImageField } from "./ImageField";
import { Project, Skill, Education } from "../../types";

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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
            <h3 className="font-sans font-bold text-lg">
              {cmsActionType === "add" ? "Tambah Baru / Add New" : "Edit Item"} – {adminTab.toUpperCase()}
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400"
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
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                  placeholder="My Enterprise App"
                />
              </div>

              {/* Multi-language inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t.placeholderDescId}</label>
                  <textarea
                    rows={3}
                    required
                    value={projectForm.descId}
                    onChange={(e) => setProjectForm({ ...projectForm, descId: e.target.value })}
                    className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t.placeholderDescEn}</label>
                  <textarea
                    rows={3}
                    required
                    value={projectForm.descEn}
                    onChange={(e) => setProjectForm({ ...projectForm, descEn: e.target.value })}
                    className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm resize-none"
                  />
                </div>
              </div>

              {/* Image Options: Upload vs direct url */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 space-y-3">
                <span className="text-xs font-bold text-slate-500 block">{t.imageFileLabel}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setProjectFile(e.target.files[0]);
                    }
                  }}
                  className="text-xs cursor-pointer block"
                />
                <div className="relative flex items-center justify-center my-2 text-xs text-slate-400">
                  <span className="border-t border-slate-200 dark:border-zinc-800 w-full" />
                  <span className="px-2 shrink-0">OR</span>
                  <span className="border-t border-slate-200 dark:border-zinc-800 w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t.imageUrlLabel}</label>
                  <input
                    type="text"
                    value={projectForm.imageUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, imageUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Live Demo URL</label>
                  <input
                    type="url"
                    value={projectForm.demoUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                    placeholder="https://example.com"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">GitHub Repository URL</label>
                  <input
                    type="url"
                    value={projectForm.repoUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                    placeholder="https://github.com/user/repo"
                  />
                </div>
              </div>

              {/* Skills/Technologies tags selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">Tech Skills Integration</label>
                <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto p-2 border border-slate-200 dark:border-zinc-800 rounded-2xl">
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
                            : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-700"
                        }`}
                      >
                        {sk.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl border border-slate-300 text-slate-700 text-xs font-bold"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={cmsSubmitting}
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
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
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                  placeholder="React.js"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Category</label>
                <select
                  value={skillForm.category}
                  onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm dark:bg-zinc-900"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Tools">Tools</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {/* Icon Options: Upload vs direct url */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 space-y-3">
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
                  <span className="border-t border-slate-200 dark:border-zinc-800 w-full" />
                  <span className="px-2 shrink-0">ATAU</span>
                  <span className="border-t border-slate-200 dark:border-zinc-800 w-full" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">URL Logo / Icon (Google Drive / Link Gambar / SVG)</label>
                  <input
                    type="text"
                    value={skillForm.iconUrl}
                    onChange={(e) => setSkillForm({ ...skillForm, iconUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                    placeholder="https://drive.google.com/... atau link PNG/SVG"
                  />
                  <p className="text-[11px] text-slate-400">
                    Tips: Biarkan kosong untuk deteksi otomatis ikon (React, Tailwind, Node, Git, dll.), atau upload file di atas / masukkan link.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl border border-slate-300 text-slate-700 text-xs font-bold"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={cmsSubmitting}
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  {cmsSubmitting ? t.savingBtn : t.saveBtn}
                </button>
              </div>
            </form>
          )}

          {/* 3. Timeline Form (Checks entity fields dynamically) */}
          {adminTab === "timeline" && (
            <div className="space-y-6">
              {/* Tabs to decide Education vs Experience inside modal */}
              {cmsActionType === "add" && (
                <div className="flex items-center gap-4 bg-slate-100 dark:bg-zinc-800 p-1.5 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setCmsTargetId(null)}
                    className={`w-1/2 py-2 text-xs font-semibold rounded-xl ${
                      !cmsTargetId ? "bg-white dark:bg-zinc-900 shadow-sm" : ""
                    }`}
                  >
                    {t.experienceTitle}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsTargetId("is_edu_temp")}
                    className={`w-1/2 py-2 text-xs font-semibold rounded-xl ${
                      cmsTargetId === "is_edu_temp" ? "bg-white dark:bg-zinc-900 shadow-sm" : ""
                    }`}
                  >
                    {t.educationTitle}
                  </button>
                </div>
              )}

              {/* Render Education Form */}
              {(cmsTargetId === "is_edu_temp" || (cmsTargetId && educations.some((ed) => ed.id === cmsTargetId))) ? (
                <form onSubmit={(e) => handleCmsSubmit(e, "education")} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">{t.placeholderInstitution}</label>
                    <input
                      type="text"
                      required
                      value={eduForm.institution}
                      onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                      placeholder="Universitas Indonesia"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">{t.placeholderDegree}</label>
                    <input
                      type="text"
                      required
                      value={eduForm.degree}
                      onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                      placeholder="Bachelor of Computer Science"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderStartYear}</label>
                      <input
                        type="number"
                        required
                        value={eduForm.startYear}
                        onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderEndYear}</label>
                      <input
                        type="number"
                        value={eduForm.endYear}
                        onChange={(e) => setEduForm({ ...eduForm, endYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-2xl border border-slate-300 text-slate-700 text-xs font-bold"
                    >
                      {t.cancelBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={cmsSubmitting}
                      className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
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
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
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
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                      placeholder="Senior Frontend Developer"
                    />
                  </div>

                  <ImageField
                    label="Logo perusahaan (opsional)"
                    value={expForm.imageUrl || ""}
                    onChange={(url) => setExpForm({ ...expForm, imageUrl: url })}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderDescId}</label>
                      <textarea
                        rows={3}
                        required
                        value={expForm.descId}
                        onChange={(e) => setExpForm({ ...expForm, descId: e.target.value })}
                        className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm resize-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderDescEn}</label>
                      <textarea
                        rows={3}
                        required
                        value={expForm.descEn}
                        onChange={(e) => setExpForm({ ...expForm, descEn: e.target.value })}
                        className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm resize-none"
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
                        className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">{t.placeholderEndDate}</label>
                      <input
                        type="date"
                        value={expForm.endDate}
                        onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-2xl border border-slate-300 text-slate-700 text-xs font-bold"
                    >
                      {t.cancelBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={cmsSubmitting}
                      className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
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
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                  placeholder="Google Project Manager"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t.placeholderIssuer}</label>
                <input
                  type="text"
                  required
                  value={certForm.issuer}
                  onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                  placeholder="Coursera"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t.placeholderCertUrl}</label>
                <input
                  type="url"
                  value={certForm.credentialUrl}
                  onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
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
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
                  placeholder="mis. 0LZ0R1N3KP65"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Tanggal terbit (opsional)</label>
                <input
                  type="month"
                  value={certForm.issuedAt || ""}
                  onChange={(e) => setCertForm({ ...certForm, issuedAt: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-transparent text-sm"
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
                value={certForm.imageUrl || ""}
                onChange={(url) => setCertForm({ ...certForm, imageUrl: url })}
              />

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl border border-slate-300 text-slate-700 text-xs font-bold"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={cmsSubmitting}
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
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
