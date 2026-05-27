/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Student, CirculationRecord } from "@/types";
import { X, BookOpen, Clock, RotateCcw, BookMarked, CheckCircle2, AlertTriangle, History } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");
  const [returningId, setReturningId] = useState<string | null>(null);

  // All records for this student
  const allRecords = circulation.filter((c) => c.studentId === student.id);
  // Only active (not returned)
  const activeIssues = allRecords.filter((c) => c.status !== "RETURNED");
  // Returned books
  const returnedBooks = allRecords.filter((c) => c.status === "RETURNED");
  // Overdue count
  const overdueCount = activeIssues.filter((c) => c.status === "OVERDUE").length;

  const handleReturn = async (recordId: string) => {
    setReturningId(recordId);
    try {
      await onReturnBook(recordId);
    } finally {
      setReturningId(null);
    }
  };

  return (
    <DialogPrimitive.Root open={true} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPortal>
        <DialogOverlay className="bg-inverse-surface/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-surface-container-lowest w-full max-w-2xl rounded-lg border border-outline-variant shadow-2xl overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-200 font-sans outline-none">

          {/* Header */}
          <div className="bg-primary px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-white/70" />
              <div>
                <h2 className="text-sm font-bold text-white leading-none">Student Book Activity</h2>
                <p className="text-white/60 text-[11px] mt-1 font-medium">{student.name} · {student.id}</p>
              </div>
            </div>
            <Button
              type="button"
              onClick={onClose}
              className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
            >
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>

          {/* Student Stats Bar */}
          <div className="grid grid-cols-3 border-b border-outline-variant bg-surface-variant/20">
            <div className="px-5 py-3.5 flex flex-col gap-0.5 border-r border-outline-variant">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Total Taken</span>
              <span className="text-xl font-bold text-primary">{allRecords.length}</span>
              <span className="text-[10px] text-secondary">all time</span>
            </div>
            <div className="px-5 py-3.5 flex flex-col gap-0.5 border-r border-outline-variant">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Currently Active</span>
              <span className={`text-xl font-bold ${activeIssues.length > 0 ? "text-primary" : "text-secondary/50"}`}>
                {activeIssues.length}
              </span>
              <span className="text-[10px] text-secondary">
                {overdueCount > 0 ? (
                  <span className="text-error font-semibold">{overdueCount} overdue</span>
                ) : "all on time"}
              </span>
            </div>
            <div className="px-5 py-3.5 flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Returned</span>
              <span className="text-xl font-bold text-secondary/70">{returnedBooks.length}</span>
              <span className="text-[10px] text-secondary">completed</span>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-outline-variant bg-surface-container-lowest">
            <button
              onClick={() => setActiveTab("active")}
              className={`flex items-center gap-2 px-5 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === "active"
                  ? "border-primary text-primary"
                  : "border-transparent text-secondary hover:text-primary"
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              Active ({activeIssues.length})
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`flex items-center gap-2 px-5 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === "history"
                  ? "border-primary text-primary"
                  : "border-transparent text-secondary hover:text-primary"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              History ({returnedBooks.length})
            </button>
          </div>

          {/* Tab Content */}
          <div className="max-h-[340px] overflow-y-auto">

            {/* ACTIVE TAB */}
            {activeTab === "active" && (
              activeIssues.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 px-6 text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-surface-variant/60 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-secondary/40" />
                  </div>
                  <p className="text-secondary text-sm font-semibold">No Active Checkouts</p>
                  <p className="text-secondary/60 text-xs max-w-xs">
                    This student currently has no books checked out. Issue a book from the directory to get started.
                  </p>
                </div>
              ) : (
                <Table className="w-full text-left font-sans text-xs">
                  <TableHeader className="[&_tr]:border-b-0">
                    <TableRow className="bg-surface-variant/40 border-b border-outline-variant hover:bg-surface-variant/40">
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px]">Book</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px]">Issued</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px]">Due</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px]">Status</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px] text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-outline-variant/50">
                    {activeIssues.map((rec) => (
                      <TableRow key={rec.id} className="hover:bg-surface-container-low transition-colors border-b-0">
                        <TableCell className="px-4 py-2.5 max-w-[160px]">
                          <p className="font-semibold text-primary truncate">{rec.bookTitle}</p>
                          <p className="text-[10px] text-secondary font-mono mt-0.5 truncate">{rec.id}</p>
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-secondary">{rec.issueDate}</TableCell>
                        <TableCell className="px-4 py-2.5 font-semibold text-on-surface">{rec.dueDate}</TableCell>
                        <TableCell className="px-4 py-2.5">
                          {rec.status === "OVERDUE" ? (
                            <Badge className="bg-error-container text-error border-error-container font-bold text-[10px] px-2 py-0.5 h-auto uppercase flex items-center gap-1 w-fit">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              Overdue
                            </Badge>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-primary font-semibold">
                              <Clock className="w-3 h-3" />
                              {rec.daysRemaining}d left
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right">
                          <Button
                            onClick={() => handleReturn(rec.id)}
                            disabled={returningId === rec.id}
                            className="px-3 py-1 text-[10px] font-bold bg-primary hover:brightness-110 text-white rounded cursor-pointer h-auto border-0 shadow-none flex items-center gap-1 ml-auto disabled:opacity-60"
                          >
                            <RotateCcw className="w-3 h-3" />
                            {returningId === rec.id ? "Returning..." : "Return"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )
            )}

            {/* HISTORY TAB */}
            {activeTab === "history" && (
              returnedBooks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 px-6 text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-surface-variant/60 flex items-center justify-center">
                    <History className="w-6 h-6 text-secondary/40" />
                  </div>
                  <p className="text-secondary text-sm font-semibold">No Return History</p>
                  <p className="text-secondary/60 text-xs max-w-xs">
                    This student has not returned any books yet.
                  </p>
                </div>
              ) : (
                <Table className="w-full text-left font-sans text-xs">
                  <TableHeader className="[&_tr]:border-b-0">
                    <TableRow className="bg-surface-variant/40 border-b border-outline-variant hover:bg-surface-variant/40">
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px]">Book</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px]">Issued</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px]">Due Date</TableHead>
                      <TableHead className="px-4 py-2.5 font-bold text-secondary h-auto uppercase tracking-wider text-[10px] text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-outline-variant/50">
                    {returnedBooks.map((rec) => (
                      <TableRow key={rec.id} className="hover:bg-surface-container-low transition-colors border-b-0 opacity-70">
                        <TableCell className="px-4 py-2.5 max-w-[180px]">
                          <p className="font-semibold text-on-surface truncate">{rec.bookTitle}</p>
                          <p className="text-[10px] text-secondary font-mono mt-0.5 truncate">{rec.id}</p>
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-secondary">{rec.issueDate}</TableCell>
                        <TableCell className="px-4 py-2.5 text-secondary">{rec.dueDate}</TableCell>
                        <TableCell className="px-4 py-2.5 text-right">
                          <Badge className="bg-surface-container-high text-secondary border-outline-variant font-bold text-[10px] px-2 py-0.5 h-auto uppercase flex items-center gap-1 w-fit ml-auto">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Returned
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-surface border-t border-outline-variant flex items-center justify-between select-none">
            <p className="text-[10px] text-secondary">
              <span className="font-semibold text-primary">{student.department}</span> · {student.email}
            </p>
            <Button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-primary text-white hover:brightness-110 font-semibold rounded text-xs transition-colors cursor-pointer shadow-sm h-auto border-0"
            >
              Close
            </Button>
          </div>

        </DialogPrimitive.Popup>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
