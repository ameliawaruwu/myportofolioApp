import React from "react";
import { Plus, Edit3, Trash2 } from "lucide-react";
import { MetaControls, isShown } from "./AdminMetaControls";
import { Experience, Education } from "../../types";

interface AdminTimelineTabProps {
  /** Which list this tab manages: work experience or education history. */
  section: "experience" | "education";
  experiences: Experience[];
  educations: Education[];
  openCmsModal: (type: "add" | "edit", tab: "projects" | "skills" | "experience" | "education" | "certs", entity?: any) => void;
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  t: any;
}

export const AdminTimelineTab: React.FC<AdminTimelineTabProps> = ({
  section,
  experiences,
  educations,
  openCmsModal,
  handleDelete,
  t,
}) => {
  return (
    <div className="grid grid-cols-1 gap-8">
      {/* WORK EXPERIENCE */}
      {section === "experience" && (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-sans font-bold text-lg">{t.adminExpTitle}</h2>
          <button
            onClick={() => openCmsModal("add", "experience")}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-semibold flex items-center gap-1.5"
            id="addExpBtn"
          >
            <Plus size={14} />
            <span>{t.addBtn}</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-blue-100 dark:border-blue-500/20 rounded-3xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-blue-50 dark:bg-[#2a1d33] text-slate-500 uppercase tracking-wider font-semibold border-b border-blue-100 dark:border-blue-500/20">
                <th className="px-6 py-3.5">Company</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Period</th>
                <th className="px-6 py-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100 dark:divide-blue-500/15">
              {experiences.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">{t.noData}</td>
                </tr>
              ) : (
                experiences.map((exp) => (
                  <tr key={exp.id} className={`hover:bg-blue-50/50 dark:hover:bg-blue-500/5 ${isShown(exp) ? "" : "opacity-50"}`}>
                    <td className="px-6 py-3 font-semibold">{exp.company}</td>
                    <td className="px-6 py-3">{exp.role}</td>
                    <td className="px-6 py-3">{exp.startDate} - {exp.endDate || "Present"}</td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <MetaControls collection="experiences" items={experiences} item={exp} />
                        <button
                          onClick={() => openCmsModal("edit", "experience", exp)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-600 dark:text-blue-400"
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

      )}

      {/* EDUCATION HISTORY */}
      {section === "education" && (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-sans font-bold text-lg">{t.adminEduTitle}</h2>
          <button
            onClick={() => openCmsModal("add", "education")}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-600 hover:brightness-105 shadow-md shadow-blue-500/25 text-white text-xs font-semibold flex items-center gap-1.5"
            id="addEduBtn"
          >
            <Plus size={14} />
            <span>{t.addBtn}</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-blue-100 dark:border-blue-500/20 rounded-3xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-blue-50 dark:bg-[#2a1d33] text-slate-500 uppercase tracking-wider font-semibold border-b border-blue-100 dark:border-blue-500/20">
                <th className="px-6 py-3.5">Institution</th>
                <th className="px-6 py-3.5">Gelar &amp; IPK</th>
                <th className="px-6 py-3.5">Years</th>
                <th className="px-6 py-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100 dark:divide-blue-500/15">
              {educations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">{t.noData}</td>
                </tr>
              ) : (
                educations.map((edu) => (
                  <tr key={edu.id} className={`hover:bg-blue-50/50 dark:hover:bg-blue-500/5 ${isShown(edu) ? "" : "opacity-50"}`}>
                    <td className="px-6 py-3 font-semibold">{edu.institution}</td>
                    <td className="px-6 py-3">
                      {edu.degree}
                      {edu.gpa && <span className="ml-2 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/10 text-[10px] font-bold text-blue-700 dark:text-blue-200">IPK {edu.gpa}</span>}
                    </td>
                    <td className="px-6 py-3">{edu.startYear} - {edu.endYear}</td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <MetaControls collection="educations" items={educations} item={edu} />
                        <button
                          onClick={() => openCmsModal("edit", "education", edu)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-600 dark:text-blue-400"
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
      )}
    </div>
  );
};
