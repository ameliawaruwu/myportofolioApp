import React from "react";
import { Plus, Edit3, Trash2 } from "lucide-react";
import { MetaControls, isShown } from "./AdminMetaControls";
import { Experience, Education } from "../../types";

interface AdminTimelineTabProps {
  experiences: Experience[];
  educations: Education[];
  openCmsModal: (type: "add" | "edit", tab: "projects" | "skills" | "timeline" | "certs", entity?: any) => void;
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  t: any;
}

export const AdminTimelineTab: React.FC<AdminTimelineTabProps> = ({
  experiences,
  educations,
  openCmsModal,
  handleDelete,
  t,
}) => {
  return (
    <div className="grid grid-cols-1 gap-8">
      {/* WORK EXPERIENCE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-sans font-bold text-lg">{t.adminExpTitle}</h2>
          <button
            onClick={() => openCmsModal("add", "timeline")}
            className="px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
            id="addExpBtn"
          >
            <Plus size={14} />
            <span>{t.addBtn}</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-zinc-800 rounded-3xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-zinc-900 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-zinc-800">
                <th className="px-6 py-3.5">Company</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Period</th>
                <th className="px-6 py-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
              {experiences.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">{t.noData}</td>
                </tr>
              ) : (
                experiences.map((exp) => (
                  <tr key={exp.id} className={`hover:bg-slate-50/50 dark:hover:bg-zinc-900/20 ${isShown(exp) ? "" : "opacity-50"}`}>
                    <td className="px-6 py-3 font-semibold">{exp.company}</td>
                    <td className="px-6 py-3">{exp.role}</td>
                    <td className="px-6 py-3">{exp.startDate} - {exp.endDate || "Present"}</td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <MetaControls collection="experiences" items={experiences} item={exp} />
                        <button
                          onClick={() => openCmsModal("edit", "timeline", exp)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-blue-600 dark:text-blue-400"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id, "experience")}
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

      {/* EDUCATION HISTORY */}
      <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-zinc-800">
        <div className="flex items-center justify-between">
          <h2 className="font-sans font-bold text-lg">{t.adminEduTitle}</h2>
          <button
            onClick={() => openCmsModal("add", "timeline")}
            className="px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
            id="addEduBtn"
          >
            <Plus size={14} />
            <span>{t.addBtn}</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-zinc-800 rounded-3xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-zinc-900 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-zinc-800">
                <th className="px-6 py-3.5">Institution</th>
                <th className="px-6 py-3.5">Degree</th>
                <th className="px-6 py-3.5">Years</th>
                <th className="px-6 py-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
              {educations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">{t.noData}</td>
                </tr>
              ) : (
                educations.map((edu) => (
                  <tr key={edu.id} className={`hover:bg-slate-50/50 dark:hover:bg-zinc-900/20 ${isShown(edu) ? "" : "opacity-50"}`}>
                    <td className="px-6 py-3 font-semibold">{edu.institution}</td>
                    <td className="px-6 py-3">{edu.degree}</td>
                    <td className="px-6 py-3">{edu.startYear} - {edu.endYear}</td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <MetaControls collection="educations" items={educations} item={edu} />
                        <button
                          onClick={() => openCmsModal("edit", "timeline", edu)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-blue-600 dark:text-blue-400"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(edu.id, "education")}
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
    </div>
  );
};
