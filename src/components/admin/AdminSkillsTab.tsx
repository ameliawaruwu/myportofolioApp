import React from "react";
import { Plus, Edit3, Trash2 } from "lucide-react";
import { MetaControls, isShown } from "./AdminMetaControls";
import { Skill } from "../../types";
import { getSkillIconUrl } from "../AboutPhotoCarousel";

interface AdminSkillsTabProps {
  skills: Skill[];
  openCmsModal: (type: "add" | "edit", tab: "projects" | "skills" | "timeline" | "certs", entity?: any) => void;
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  t: any;
}

export const AdminSkillsTab: React.FC<AdminSkillsTabProps> = ({
  skills,
  openCmsModal,
  handleDelete,
  t,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-sans font-bold text-lg">{t.adminSkillsTitle}</h2>
        <button
          onClick={() => openCmsModal("add", "skills")}
          className="px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
          id="addSkillBtn"
        >
          <Plus size={14} />
          <span>{t.addBtn}</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-200 dark:border-zinc-800 rounded-3xl">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 dark:bg-zinc-900 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-zinc-800">
              <th className="px-6 py-3.5">Name</th>
              <th className="px-6 py-3.5">Category</th>
              <th className="px-6 py-3.5 text-center">{t.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
            {skills.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-10 text-center text-slate-500">{t.noData}</td>
              </tr>
            ) : (
              skills.map((sk) => {
                const icon = getSkillIconUrl(sk);
                return (
                  <tr key={sk.id} className={`hover:bg-slate-50/50 dark:hover:bg-zinc-900/20 ${isShown(sk) ? "" : "opacity-50"}`}>
                    <td className="px-6 py-3 font-semibold flex items-center gap-2.5">
                      {icon && (
                        <img
                          src={icon}
                          alt={sk.name}
                          className="w-5 h-5 object-contain shrink-0"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      )}
                      <span>{sk.name}</span>
                    </td>
                    <td className="px-6 py-3">
                      <span className="bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-950 px-2 py-0.5 rounded-lg font-mono text-[10px]">
                        {sk.category}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <MetaControls collection="skills" items={skills} item={sk} />
                        <button
                          onClick={() => openCmsModal("edit", "skills", sk)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-blue-600 dark:text-blue-400"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(sk.id, "skill")}
                          className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
