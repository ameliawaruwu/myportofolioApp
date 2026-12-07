import React from "react";
import { Plus, Edit3, Trash2, Star, BadgeCheck } from "lucide-react";
import { MetaControls, isShown } from "./AdminMetaControls";
import { Certification, CERT_CATEGORIES, certCategoryOf } from "../../types";

interface AdminCertificationsTabProps {
  certifications: Certification[];
  openCmsModal: (type: "add" | "edit", tab: "projects" | "skills" | "timeline" | "certs", entity?: any) => void;
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  t: any;
}

export const AdminCertificationsTab: React.FC<AdminCertificationsTabProps> = ({
  certifications,
  openCmsModal,
  handleDelete,
  t,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-sans font-bold text-lg">{t.adminCertTitle}</h2>
        <button
          onClick={() => openCmsModal("add", "certs")}
          className="px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
          id="addCertBtn"
        >
          <Plus size={14} />
          <span>{t.addBtn}</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-200 dark:border-zinc-800 rounded-3xl">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 dark:bg-zinc-900 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-zinc-800">
              <th className="px-6 py-3.5">Title</th>
              <th className="px-6 py-3.5">Issuer</th>
              <th className="px-6 py-3.5 text-center">{t.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
            {certifications.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-10 text-center text-slate-500">{t.noData}</td>
              </tr>
            ) : (
              certifications.map((c) => (
                <tr key={c.id} className={`hover:bg-slate-50/50 dark:hover:bg-zinc-900/20 ${isShown(c) ? "" : "opacity-50"}`}>
                  <td className="px-6 py-3 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {c.featured && <Star size={12} className="text-amber-500 fill-amber-400" aria-label="Unggulan" />}
                      {c.title}
                      {c.credentialUrl && <BadgeCheck size={13} className="text-emerald-500" aria-label="Ada link verifikasi" />}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    {c.issuer}
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-[10px] font-bold text-slate-500">
                      {CERT_CATEGORIES.find((k) => k.id === certCategoryOf(c))!.label[0]}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <MetaControls collection="certifications" items={certifications} item={c} />
                      <button
                        onClick={() => openCmsModal("edit", "certs", c)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-blue-600 dark:text-blue-400"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, "cert")}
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
