import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Sliders,
  FolderGit2,
  Cpu,
  Briefcase,
  GraduationCap,
  Award,
  Inbox,
  LogOut,
  Home,
  Menu,
  X,
  Languages,
  Sun,
  Moon,
  Plus,
  ArrowRight,
  Mail,
} from "lucide-react";
import { Profile, Project, Skill, Education, Experience, Certification, ContactMessage } from "../../types";
import { AdminProfileTab } from "./AdminProfileTab";
import { AdminProjectsTab } from "./AdminProjectsTab";
import { AdminSkillsTab } from "./AdminSkillsTab";
import { AdminTimelineTab } from "./AdminTimelineTab";
import { AdminCertificationsTab } from "./AdminCertificationsTab";
import { AdminInboxTab } from "./AdminInboxTab";

type Tab = "dashboard" | "profile" | "projects" | "skills" | "experience" | "education" | "certs" | "inbox";

interface AdminDashboardProps {
  adminTab: string;
  setAdminTab: (tab: any) => void;
  profile: Profile | null;
  profileForm: any;
  setProfileForm: React.Dispatch<React.SetStateAction<any>>;
  handleProfileUpdate: (e: React.FormEvent) => void;
  getProfileFormState: (p: Profile | null) => any;
  cmsSubmitting: boolean;
  cmsMessage: { type: "success" | "error"; text: string } | null;
  projects: Project[];
  skills: Skill[];
  educations: Education[];
  experiences: Experience[];
  certifications: Certification[];
  contacts: ContactMessage[];
  lang: "id" | "en";
  openCmsModal: (type: "add" | "edit", tab: "projects" | "skills" | "experience" | "education" | "certs", entity?: any) => void;
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  onLogout: () => void;
  onBackHome: () => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  theme: "light" | "dark" | string;
  t: any;
}

const PANEL = "rounded-3xl border border-blue-100 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33]";

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminTab,
  setAdminTab,
  profile,
  profileForm,
  setProfileForm,
  handleProfileUpdate,
  getProfileFormState,
  cmsSubmitting,
  cmsMessage,
  projects,
  skills,
  educations,
  experiences,
  certifications,
  contacts,
  lang,
  openCmsModal,
  handleDelete,
  onLogout,
  onBackHome,
  onToggleLang,
  onToggleTheme,
  theme,
  t,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const id = lang === "id";

  // Close the mobile drawer with Escape and keep the page from scrolling behind it.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const go = (tab: Tab) => {
    if (tab === "profile") setProfileForm(getProfileFormState(profile));
    setAdminTab(tab);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const navItems: { tab: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { tab: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
    { tab: "profile", label: t.adminProfileTitle, icon: <Sliders size={16} /> },
    { tab: "projects", label: t.adminProjTitle, icon: <FolderGit2 size={16} /> },
    { tab: "skills", label: t.adminSkillsTitle, icon: <Cpu size={16} /> },
    { tab: "experience", label: t.adminExpTitle, icon: <Briefcase size={16} /> },
    { tab: "education", label: t.adminEduTitle, icon: <GraduationCap size={16} /> },
    { tab: "certs", label: t.adminCertTitle, icon: <Award size={16} /> },
    { tab: "inbox", label: t.adminInboxTitle, icon: <Inbox size={16} />, badge: contacts.length },
  ];
  const current = navItems.find((n) => n.tab === adminTab) || navItems[0];

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-6 pb-5 flex items-center gap-3 border-b border-blue-100 dark:border-blue-500/20">
        <div className="w-10 h-10 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500 to-sky-500 text-white flex items-center justify-center font-extrabold shrink-0">
          {profile?.avatarUrl ? (
            <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            (profile?.fullName || "A").charAt(0)
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-extrabold truncate">{profile?.fullName || "Amelia Waruwu"}</p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">Admin CMS</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin">
        {navItems.map((n) => {
          const active = adminTab === n.tab;
          return (
            <button
              key={n.tab}
              onClick={() => go(n.tab)}
              aria-current={active ? "page" : undefined}
              className={`w-full px-4 py-2.5 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
                active
                  ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                  : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
              }`}
              id={`tab${n.tab.charAt(0).toUpperCase()}${n.tab.slice(1)}Btn`}
            >
              {n.icon}
              <span className="flex-1 truncate">{n.label}</span>
              {!!n.badge && (
                <span className={`min-w-5 h-5 px-1.5 rounded-full text-[10px] flex items-center justify-center font-bold ${active ? "bg-white/25 text-white" : "bg-red-500 text-white"}`}>
                  {n.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-3 py-4 space-y-2 border-t border-blue-100 dark:border-blue-500/20">
        <div className="flex gap-2">
          <button
            onClick={onToggleLang}
            className="flex-1 py-2 rounded-2xl border border-blue-100 dark:border-blue-500/20 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-xs font-bold flex items-center justify-center gap-1.5"
            title="Toggle Language"
          >
            <Languages size={14} className="text-blue-600 dark:text-sky-400" />
            {id ? "ID" : "EN"}
          </button>
          <button
            onClick={onToggleTheme}
            className="flex-1 py-2 rounded-2xl border border-blue-100 dark:border-blue-500/20 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-xs font-bold flex items-center justify-center gap-1.5"
            title="Toggle Theme"
          >
            {theme === "dark" ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-blue-600" />}
            {theme === "dark" ? (id ? "Terang" : "Light") : id ? "Gelap" : "Dark"}
          </button>
        </div>
        <button
          onClick={onBackHome}
          className="w-full px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-3 text-slate-600 dark:text-zinc-300 hover:bg-blue-50 dark:hover:bg-blue-500/10"
        >
          <Home size={16} />
          {t.adminBackToHome}
        </button>
        <button
          onClick={onLogout}
          className="w-full px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-3 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50"
          id="logoutBtn"
        >
          <LogOut size={16} />
          {t.navLogout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-[#2a1d33] border-r border-blue-100 dark:border-blue-500/20">
        {sidebar}
      </aside>

      {/* Mobile top bar + drawer */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 dark:bg-[#2a1d33]/95 backdrop-blur border-b border-blue-100 dark:border-blue-500/20 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => setMenuOpen(true)}
          className="p-2 -ml-1 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10"
          aria-label={id ? "Buka menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <Menu size={20} />
        </button>
        <span className="text-blue-600 dark:text-sky-400">{current.icon}</span>
        <p className="font-extrabold text-sm truncate">{current.label}</p>
      </header>
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-[#3f2a3a]/40 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-[#2a1d33] shadow-2xl">
            <button
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-6 p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10"
              aria-label={id ? "Tutup menu" : "Close menu"}
            >
              <X size={18} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10 space-y-6">
          <div className="hidden lg:block space-y-1">
            <h1 className="font-sans font-extrabold text-2xl tracking-tight">{adminTab === "dashboard" ? t.adminTitle : current.label}</h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">{t.adminSub}</p>
          </div>

          {adminTab === "dashboard" && (
            <DashboardOverview
              profile={profile}
              projects={projects}
              skills={skills}
              educations={educations}
              experiences={experiences}
              certifications={certifications}
              contacts={contacts}
              lang={lang}
              t={t}
              go={go}
              openCmsModal={openCmsModal}
            />
          )}

          {adminTab === "profile" && (
            <AdminProfileTab
              profileForm={profileForm}
              setProfileForm={setProfileForm}
              handleProfileUpdate={handleProfileUpdate}
              cmsSubmitting={cmsSubmitting}
              cmsMessage={cmsMessage}
              t={t}
            />
          )}

          {adminTab === "projects" && (
            <AdminProjectsTab projects={projects} openCmsModal={openCmsModal} handleDelete={handleDelete} t={t} />
          )}

          {adminTab === "skills" && (
            <AdminSkillsTab skills={skills} openCmsModal={openCmsModal} handleDelete={handleDelete} t={t} />
          )}

          {(adminTab === "experience" || adminTab === "education") && (
            <AdminTimelineTab
              section={adminTab}
              experiences={experiences}
              educations={educations}
              openCmsModal={openCmsModal}
              handleDelete={handleDelete}
              t={t}
            />
          )}

          {adminTab === "certs" && (
            <AdminCertificationsTab
              certifications={certifications}
              openCmsModal={openCmsModal}
              handleDelete={handleDelete}
              t={t}
            />
          )}


          {adminTab === "inbox" && <AdminInboxTab contacts={contacts} handleDelete={handleDelete} t={t} />}
        </div>
      </main>
    </div>
  );
};

/* ---------------- Dashboard overview ---------------- */

interface OverviewProps {
  profile: Profile | null;
  projects: Project[];
  skills: Skill[];
  educations: Education[];
  experiences: Experience[];
  certifications: Certification[];
  contacts: ContactMessage[];
  lang: "id" | "en";
  t: any;
  go: (tab: Tab) => void;
  openCmsModal: AdminDashboardProps["openCmsModal"];
}

const DashboardOverview: React.FC<OverviewProps> = ({
  profile,
  projects,
  skills,
  educations,
  experiences,
  certifications,
  contacts,
  lang,
  t,
  go,
  openCmsModal,
}) => {
  const id = lang === "id";
  const firstName = (profile?.fullName || "Amelia").trim().split(/\s+/)[0];

  const stats: { tab: Tab; label: string; value: number; icon: React.ReactNode; tone: string }[] = [
    { tab: "projects", label: t.adminProjTitle, value: projects.length, icon: <FolderGit2 size={18} />, tone: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300" },
    { tab: "skills", label: t.adminSkillsTitle, value: skills.length, icon: <Cpu size={18} />, tone: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300" },
    { tab: "experience", label: t.adminExpTitle, value: experiences.length, icon: <Briefcase size={18} />, tone: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300" },
    { tab: "education", label: t.adminEduTitle, value: educations.length, icon: <GraduationCap size={18} />, tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300" },
    { tab: "certs", label: t.adminCertTitle, value: certifications.length, icon: <Award size={18} />, tone: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300" },
    { tab: "inbox", label: t.adminInboxTitle, value: contacts.length, icon: <Inbox size={18} />, tone: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300" },
  ];

  const recentMessages = [...contacts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);
  const recentProjects = projects.slice(0, 4);

  const quickAdd: { label: string; tab: "projects" | "skills" | "experience" | "education" | "certs" }[] = [
    { label: t.adminProjTitle, tab: "projects" },
    { label: t.adminSkillsTitle, tab: "skills" },
    { label: t.adminExpTitle, tab: "experience" },
    { label: t.adminEduTitle, tab: "education" },
    { label: t.adminCertTitle, tab: "certs" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="rounded-3xl p-6 sm:p-7 bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-lg shadow-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-white/75">Dashboard</p>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-1">{id ? `Halo, ${firstName}!` : `Hi, ${firstName}!`}</h2>
          <p className="text-sm text-white/85 mt-1">
            {id ? "Ringkasan isi portofolio dan pesan terbaru." : "A summary of your portfolio content and latest messages."}
          </p>
        </div>
        <button
          onClick={() => go("profile")}
          className="self-start sm:self-auto px-4 py-2 rounded-2xl bg-white/20 hover:bg-white/30 text-sm font-semibold flex items-center gap-2"
        >
          <Sliders size={15} /> {id ? "Ubah profil" : "Edit profile"}
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s) => (
          <button
            key={s.tab}
            onClick={() => go(s.tab)}
            className={`${PANEL} p-4 sm:p-5 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group`}
          >
            <div className="flex items-center justify-between">
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.tone}`}>{s.icon}</span>
              <ArrowRight size={14} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold">{s.value}</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold truncate">{s.label}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Latest messages */}
        <section className={`${PANEL} p-5 sm:p-6 xl:col-span-2`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-extrabold">{id ? "Pesan terbaru" : "Latest messages"}</h3>
            <button onClick={() => go("inbox")} className="text-xs font-semibold text-blue-600 dark:text-blue-300 hover:underline">
              {id ? "Lihat semua" : "View all"}
            </button>
          </div>
          {recentMessages.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-zinc-400 py-6 text-center">{id ? "Belum ada pesan." : "No messages yet."}</p>
          ) : (
            <ul className="divide-y divide-blue-100 dark:divide-blue-500/20">
              {recentMessages.map((m) => (
                <li key={m.id} className="py-3 flex items-start gap-3">
                  <span className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                    <Mail size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="text-sm font-bold truncate">{m.name}</p>
                      <span className="text-[11px] text-slate-400">{new Date(m.createdAt).toLocaleDateString(id ? "id-ID" : "en-US")}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2">{m.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Quick add */}
        <section className={`${PANEL} p-5 sm:p-6`}>
          <h3 className="font-extrabold mb-4">{id ? "Tambah cepat" : "Quick add"}</h3>
          <div className="grid grid-cols-2 xl:grid-cols-1 gap-2">
            {quickAdd.map((q) => (
              <button
                key={q.tab}
                onClick={() => {
                  go(q.tab);
                  openCmsModal("add", q.tab);
                }}
                className="px-3 py-2.5 rounded-2xl border border-blue-100 dark:border-blue-500/20 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-xs sm:text-sm font-semibold flex items-center gap-2 text-left"
              >
                <Plus size={14} className="text-blue-600 dark:text-sky-400 shrink-0" />
                <span className="truncate">{q.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Latest projects */}
      <section className={`${PANEL} p-5 sm:p-6`}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="font-extrabold">{id ? "Proyek terbaru" : "Latest projects"}</h3>
          <button onClick={() => go("projects")} className="text-xs font-semibold text-blue-600 dark:text-blue-300 hover:underline">
            {id ? "Kelola" : "Manage"}
          </button>
        </div>
        {recentProjects.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-zinc-400 py-6 text-center">{id ? "Belum ada proyek." : "No projects yet."}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {recentProjects.map((p) => (
              <button
                key={p.id}
                onClick={() => openCmsModal("edit", "projects", p)}
                className="text-left rounded-2xl border border-blue-100 dark:border-blue-500/20 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="aspect-video bg-blue-50 dark:bg-blue-500/10">
                  {p.imageUrl && <img src={p.imageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />}
                </div>
                <div className="p-3">
                  <p className="text-sm font-bold truncate">{p.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{(p.skills || []).slice(0, 3).join(" · ")}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
