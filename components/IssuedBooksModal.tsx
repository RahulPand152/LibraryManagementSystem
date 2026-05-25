/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, CirculationRecord } from "@/types";
import { X, BookOpen, Clock, RefreshCw } from "lucide-react";

interface IssuedBooksModalProps {
  student: Student;
  circulation: CirculationRecord[];
  onClose: () => void;
  onReturnBook: (recordId: string) => void;
}

export function IssuedBooksModal({
  student,
  circulation,
  onClose,
  onReturnBook
}: IssuedBooksModalProps) {
  const studentIssues = circulation.filter(c => c.studentId === student.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/40 backdrop-blur-[2px]">
      <div className="bg-surface-container-lowest w-full max-w-2xl rounded border border-outline-variant shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 font-sans">

        {/* Banner header visual style */}
        <div className="bg-primary px-6 py-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-secondary-container" />
            <h2 className="text-md font-bold text-white tracking-tight">
              Circulation History: {student.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Info panel */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-4 pb-4 border-b border-outline-variant">
            <div className="h-10 w-10 rounded-full bg-secondary-container text-on-secondary-container text-xs flex items-center justify-center font-bold">
              {student.initials}
            </div>
            <div>
              <p className="font-semibold text-primary text-sm leading-none">{student.name}</p>
              <p className="text-[11px] text-secondary mt-1.5 font-medium">
                ID: {student.id} | Email: {student.email} | Dept: {student.department}
              </p>
            </div>
          </div>

          <h3 className="font-label-caps tracking-wider text-secondary font-bold">
            Active Checked Out Titles ({studentIssues.length})
          </h3>

          {/* Table display */}
          <div className="border border-outline-variant rounded overflow-hidden bg-surface-variant/10 text-xs">
            {studentIssues.length === 0 ? (
              <div className="p-8 text-center text-secondary font-medium font-sans">
                No active circulation checkouts are assigned to this student profile at present.
              </div>
            ) : (
              <table className="w-full text-left border-collapse font-sans">
                <thead>
                  <tr className="bg-surface-variant/60 border-b border-outline-variant font-bold text-primary">
                    <th className="px-4 py-2.5">Issue ID</th>
                    <th className="px-4 py-2.5">Book Title</th>
                    <th className="px-4 py-2.5">Issue Date</th>
                    <th className="px-4 py-2.5">Due Date</th>
                    <th className="px-4 py-2.5">Remaining</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container bg-surface-container-lowest font-medium text-xs">
                  {studentIssues.map(rec => (
                    <tr key={rec.id} className="hover:bg-surface-container-low transition-colors h-10">
                      <td className="px-4 py-2 font-bold text-primary">{rec.id}</td>
                      <td className="px-4 py-2 text-on-surface truncate max-w-[150px]">{rec.bookTitle}</td>
                      <td className="px-4 py-2 text-secondary">{rec.issueDate}</td>
                      <td className="px-4 py-2 font-semibold text-primary">{rec.dueDate}</td>
                      <td className="px-4 py-2">
                        <span className={`font-bold inline-flex items-center gap-0.5 ${rec.status === "OVERDUE" ? "text-error" : "text-primary"
                          }`}>
                          <Clock className="w-3 h-3" />
                          <span>{rec.status === "OVERDUE" ? "Overdue" : `${rec.daysRemaining} days`}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          onClick={() => onReturnBook(rec.id)}
                          className="px-2 py-1 text-[10px] font-bold bg-primary hover:bg-slate-800 text-white rounded-[2px] cursor-pointer"
                        >
                          Return book
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Footer controls */}
        <div className="p-4 bg-surface border-t border-outline-variant flex justify-end select-none">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-primary text-white hover:brightness-110 font-semibold rounded text-xs transition-colors cursor-pointer shadow-sm"
          >
            Finished
          </button>
        </div>

      </div>
    </div>
  );
}
