import React from "react";
import { Trash2 } from "lucide-react";
import { ContactMessage } from "../../types";

interface AdminInboxTabProps {
  contacts: ContactMessage[];
  handleDelete: (id: string, type: "project" | "skill" | "education" | "experience" | "cert" | "contact") => void;
  t: any;
}

export const AdminInboxTab: React.FC<AdminInboxTabProps> = ({
  contacts,
  handleDelete,
  t,
}) => {
  return (
    <div className="space-y-4">
      <div className="border-b border-blue-100 dark:border-blue-500/20 pb-3">
        <h2 className="font-sans font-bold text-lg">{t.adminInboxTitle} ({contacts.length})</h2>
      </div>

      <div className="space-y-4">
        {contacts.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-10">{t.noData}</p>
        ) : (
          contacts
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            )
            .map((msg) => (
              <div
                key={msg.id}
                className="p-5 rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-white dark:bg-[#2a1d33]/70 space-y-3 relative group"
              >
                <button
                  onClick={() => handleDelete(msg.id, "contact")}
                  className="absolute right-4 top-4 p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  title={t.inboxActionDelete}
                >
                  <Trash2 size={14} />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs border-b border-blue-100/70 dark:border-blue-500/20 pb-2">
                  <div>
                    <span className="text-slate-400">{t.inboxFromName}: </span>
                    <span className="font-semibold">{msg.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">{t.inboxFromEmail}: </span>
                    <a href={`mailto:${msg.email}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                      {msg.email}
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-400">{t.inboxOnDate}: </span>
                    <span className="font-mono">{new Date(msg.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>
            ))
        )}
      </div>
    </div>
  );
};
