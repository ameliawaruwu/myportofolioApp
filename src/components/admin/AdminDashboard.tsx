import React from "react";
import { Sliders, FolderGit2, Cpu, Briefcase, GraduationCap, Award, Inbox, LayoutGrid } from "lucide-react";
import { Profile, Project, Skill, Education, Experience, Certification, ContactMessage, CustomSection } from "../../types";
import { AdminCustomSectionsTab } from "./AdminCustomSectionsTab";
import { AdminProfileTab } from "./AdminProfileTab";
import { AdminProjectsTab } from "./AdminProjectsTab";
import { AdminSkillsTab } from "./AdminSkillsTab";
import { AdminTimelineTab } from "./AdminTimelineTab";
import { AdminCertificationsTab } from "./AdminCertificationsTab";
import { AdminInboxTab } from "./AdminInboxTab";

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
  customSections: CustomSection[];
  lang: "id" | "en";
  openCmsModal: (type: "add" | "edit", tab: "projects" | "skills" | "experience" | "education" | "certs", entity?: any) => void;
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  t: any;
}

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
  customSections,
  lang,
  openCmsModal,
  handleDelete,
  t,
}) => {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-blue-100 dark:border-blue-500/20 pb-6">
        <div className="space-y-1">
          <h1 className="font-sans font-extrabold text-3xl tracking-tight">
            {t.adminTitle}
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {t.adminSub}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-950">
            Logged in as Amel
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar CMS tab navigation */}
        <div className="flex flex-col gap-1.5 lg:border-r border-blue-100 dark:border-blue-500/20 lg:pr-6 h-fit lg:sticky lg:top-28 lg:self-start lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
          {/* Profile Settings */}
          <button
            onClick={() => {
              setAdminTab("profile");
              setProfileForm(getProfileFormState(profile));
            }}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
              adminTab === "profile"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabProfileBtn"
          >
            <Sliders size={16} />
            <span>{t.adminProfileTitle}</span>
          </button>

          {/* Projects */}
          <button
            onClick={() => setAdminTab("projects")}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
              adminTab === "projects"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabProjectsBtn"
          >
            <FolderGit2 size={16} />
            <span>{t.adminProjTitle}</span>
          </button>

          {/* Skills */}
          <button
            onClick={() => setAdminTab("skills")}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
              adminTab === "skills"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabSkillsBtn"
          >
            <Cpu size={16} />
            <span>{t.adminSkillsTitle}</span>
          </button>

          {/* Work experience */}
          <button
            onClick={() => setAdminTab("experience")}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
              adminTab === "experience"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabExperienceBtn"
          >
            <Briefcase size={16} />
            <span>{t.adminExpTitle}</span>
          </button>

          {/* Education */}
          <button
            onClick={() => setAdminTab("education")}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
              adminTab === "education"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabEducationBtn"
          >
            <GraduationCap size={16} />
            <span>{t.adminEduTitle}</span>
          </button>

          {/* Certifications */}
          <button
            onClick={() => setAdminTab("certs")}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
              adminTab === "certs"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabCertsBtn"
          >
            <Award size={16} />
            <span>{t.adminCertTitle}</span>
          </button>

          {/* Custom sections */}
          <button
            onClick={() => setAdminTab("sections")}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors ${
              adminTab === "sections"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabSectionsBtn"
          >
            <LayoutGrid size={16} />
            <span>Custom Sections</span>
          </button>

          {/* Messages / Inbox */}
          <button
            onClick={() => setAdminTab("inbox")}
            className={`w-full px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center gap-3 transition-colors relative ${
              adminTab === "inbox"
                ? "bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/25"
                : "hover:bg-blue-50 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400"
            }`}
            id="tabInboxBtn"
          >
            <Inbox size={16} />
            <span>{t.adminInboxTitle}</span>
            {contacts.length > 0 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                {contacts.length}
              </span>
            )}
          </button>
        </div>

        {/* CMS Panel Content Box */}
        <div className="lg:col-span-3 space-y-6">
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
            <AdminProjectsTab
              projects={projects}
              openCmsModal={openCmsModal}
              handleDelete={handleDelete}
              t={t}
            />
          )}

          {adminTab === "skills" && (
            <AdminSkillsTab
              skills={skills}
              openCmsModal={openCmsModal}
              handleDelete={handleDelete}
              t={t}
            />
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

          {adminTab === "sections" && <AdminCustomSectionsTab sections={customSections} lang={lang} />}

          {adminTab === "inbox" && (
            <AdminInboxTab
              contacts={contacts}
              handleDelete={handleDelete}
              t={t}
            />
          )}
        </div>
      </div>
    </main>
  );
};
