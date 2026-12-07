import React from "react";
import { Plus, Edit3, Trash2 } from "lucide-react";
import { MetaControls, isShown } from "./AdminMetaControls";
import { Project } from "../../types";

interface AdminProjectsTabProps {
  projects: Project[];
  openCmsModal: (type: "add" | "edit", tab: "projects" | "skills" | "experience" | "education" | "certs", entity?: any) => void;
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  t: any;
}

export const AdminProjectsTab: React.FC<AdminProjectsTabProps> = ({
  projects,
  openCmsModal,
  handleDelete,
  t,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-sans font-bold text-lg">{t.adminProjTitle}</h2>
        <button
          onClick={() => openCmsModal("add", "projects")}
          className="px-4 py-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-semibold flex items-center gap-1.5"
          id="addProjectBtn"
        >
          <Plus size={14} />
          <span>{t.addBtn}</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-blue-100 dark:border-blue-500/20 rounded-3xl">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-blue-50 dark:bg-[#2a1d33] text-slate-500 uppercase tracking-wider font-semibold border-b border-blue-100 dark:border-blue-500/20">
              <th className="px-6 py-3.5">Image</th>
              <th className="px-6 py-3.5">Title</th>
              <th className="px-6 py-3.5">Tech Tags</th>
              <th className="px-6 py-3.5 text-center">{t.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-100 dark:divide-blue-500/15">
            {projects.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-slate-500">{t.noData}</td>
              </tr>
            ) : (
              projects.map((proj) => (
                <tr key={proj.id} className={`hover:bg-blue-50/50 dark:hover:bg-blue-500/5 ${isShown(proj) ? "" : "opacity-50"}`}>
                  <td className="px-6 py-3">
                    <img
                      src={proj.imageUrl}
                      alt=""
                      className="w-14 h-9 object-cover rounded-lg bg-blue-50 dark:bg-blue-500/10"
                    />
                  </td>
                  <td className="px-6 py-3 font-semibold">{proj.title}</td>
                  <td className="px-6 py-3">
                    <div className="flex flex-wrap gap-1">
                      {proj.skills?.map((s, idx) => (
                        <span key={idx} className="bg-blue-50 dark:bg-blue-500/10 text-[10px] px-1.5 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <MetaControls collection="projects" items={projects} item={proj} />
                      <button
                        onClick={() => openCmsModal("edit", "projects", proj)}
                        className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(proj.id, "project")}
                        className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600"
                      >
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
    </div>
  );
};
