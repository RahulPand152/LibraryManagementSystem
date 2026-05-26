/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, CirculationRecord } from "@/types";
import { X, BookOpen, Clock, RefreshCw } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
  onReturnBook,
}: IssuedBooksModalProps) {
  const studentIssues = circulation.filter((c) => c.studentId === student.id);

  return (
    <DialogPrimitive.Root
      open={true}
      onOpenChange={(open) => { if (!open) onClose(); }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-inverse-surface/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-surface-container-lowest w-full max-w-2xl rounded border border-outline-variant shadow-2xl overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-200 font-sans outline-none">

          {/* Banner header visual style */}
          <div className="bg-primary px-6 py-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-secondary-container" />
              <h2 className="text-md font-bold text-white tracking-tight">
                Circulation History: {student.name}
              </h2>
            </div>
            <Button
              type="button"
              onClick={onClose}
              className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
            >
              <X className="w-5 h-5 text-white" />
            </Button>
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
                <Table className="w-full text-left border-collapse font-sans text-xs">
                  <TableHeader className="[&_tr]:border-b-0">
                    <TableRow className="bg-surface-variant/60 border-b border-outline-variant hover:bg-surface-variant/60">
                      <TableHead className="px-4 py-2.5 font-bold text-primary h-auto">Issue ID</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-primary h-auto">Book Title</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-primary h-auto">Issue Date</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-primary h-auto">Due Date</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-primary h-auto">Remaining</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-primary h-auto text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-surface-container bg-surface-container-lowest font-medium">
                    {studentIssues.map((rec) => (
                      <TableRow
                        key={rec.id}
                        className="hover:bg-surface-container-low transition-colors h-10 border-b-0"
                      >
                        <TableCell className="px-4 py-2 font-bold text-primary">{rec.id}</TableCell>
                        <TableCell className="px-4 py-2 text-on-surface truncate max-w-[150px]">{rec.bookTitle}</TableCell>
                        <TableCell className="px-4 py-2 text-secondary">{rec.issueDate}</TableCell>
                        <TableCell className="px-4 py-2 font-semibold text-primary">{rec.dueDate}</TableCell>
                        <TableCell className="px-4 py-2">
                          <span
                            className={`font-bold inline-flex items-center gap-0.5 ${
                              rec.status === "OVERDUE" ? "text-error" : "text-primary"
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            <span>
                              {rec.status === "OVERDUE" ? "Overdue" : `${rec.daysRemaining} days`}
                            </span>
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-2 text-right">
                          <Button
                            onClick={() => onReturnBook(rec.id)}
                            className="px-2 py-1 text-[10px] font-bold bg-primary hover:bg-slate-800 text-white rounded-[2px] cursor-pointer h-auto border-0 shadow-none"
                          >
                            Return book
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>

          {/* Footer controls */}
          <div className="p-4 bg-surface border-t border-outline-variant flex justify-end select-none">
            <Button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-primary text-white hover:brightness-110 font-semibold rounded text-xs transition-colors cursor-pointer shadow-sm h-auto border-0"
            >
              Finished
            </Button>
          </div>

        </DialogPrimitive.Popup>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
