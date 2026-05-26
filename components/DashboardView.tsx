/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Book, Student, CirculationRecord, ActivityLog } from "@/types";
import { ArrowRight, Bell, ArrowUpFromLine, Inbox, UserPlus, ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface DashboardViewProps {
  books: Book[];
  students: Student[];
  circulation: CirculationRecord[];
  activityLogs: ActivityLog[];
  onNavigateToView: (view: "dashboard" | "books" | "users" | "circulation") => void;
  onOpenAddBook: () => void;
  onOpenAddStudent: () => void;
  onSendReminder: (recordId: string) => void;
}

export function DashboardView({
  books,
  students,
  circulation,
  activityLogs,
  onNavigateToView,
  onOpenAddBook,
  onOpenAddStudent,
  onSendReminder,
}: DashboardViewProps) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [overduePage, setOverduePage] = useState(1);
  const overdueRowsPerPage = 5;

  const totalBooksCount = books.reduce((sum, b) => sum + b.quantity, 0);
  const activeIssues = books.reduce((sum, b) => sum + b.issuedQuantity, 0);
  const availableBooks = totalBooksCount - activeIssues;
  const lowStockCount = books.filter((b) => (b.quantity - b.issuedQuantity) <= 2).length;
  const overdueCount = circulation.filter((c) => c.status === "OVERDUE").length;

  const handleActionSendReminder = (record: CirculationRecord) => {
    onSendReminder(record.id);
    setSuccessMessage(
      `Reminder alert dispatched successfully to ${record.studentName} for "${record.bookTitle}"`
    );
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const allOverdueRecords = circulation.filter((c) => c.status === "OVERDUE");
  const totalOverduePages = Math.ceil(allOverdueRecords.length / overdueRowsPerPage) || 1;
  const overdueLastIndex = overduePage * overdueRowsPerPage;
  const overdueFirstIndex = overdueLastIndex - overdueRowsPerPage;
  const overdueRecords = allOverdueRecords.slice(overdueFirstIndex, overdueLastIndex);

  return (
    <div className="space-y-6">
      {/* Banner Toast Notification */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 bg-primary text-white px-4 py-3 rounded shadow-lg border border-white/20 flex items-center gap-3 z-50 text-sm font-medium font-sans"
          >
            <Bell className="w-4 h-4 text-secondary-container" />
            <span>{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div>
        <h2 className="font-headline-lg tracking-tight text-primary">Library Overview</h2>
        <p className="font-body-md text-secondary mt-1">
          Operational metrics and system health for the central archive.
        </p>
      </div>

      {/* Stats Cards Row — using Shadcn Card */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-surface-container-lowest p-4 border border-outline-variant rounded border-l-4 border-l-primary hover:bg-surface-container/30 transition-all gap-0 py-0 ring-0">
          <CardContent className="px-0 py-4">
            <p className="font-label-caps text-secondary tracking-wider mb-2">Total Books</p>
            <motion.p key={totalBooksCount} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-lg text-primary font-bold">{totalBooksCount}</motion.p>
          </CardContent>
        </Card>

        <Card className="bg-surface-container-lowest p-4 border border-outline-variant rounded border-l-4 border-l-primary hover:bg-surface-container/30 transition-all gap-0 py-0 ring-0">
          <CardContent className="px-0 py-4">
            <p className="font-label-caps text-secondary tracking-wider mb-2">Issued Books</p>
            <motion.p key={activeIssues} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-lg text-primary font-bold">{activeIssues}</motion.p>
          </CardContent>
        </Card>

        <Card className="bg-surface-container-lowest p-4 border border-outline-variant rounded border-l-4 border-l-primary hover:bg-surface-container/30 transition-all gap-0 py-0 ring-0">
          <CardContent className="px-0 py-4">
            <p className="font-label-caps text-secondary tracking-wider mb-2">Available Stock</p>
            <motion.p key={availableBooks} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-lg text-primary font-bold">{availableBooks}</motion.p>
          </CardContent>
        </Card>

        <Card className="bg-surface-container-lowest p-4 border border-outline-variant rounded border-l-4 border-l-primary hover:bg-surface-container/30 transition-all col-span-2 lg:col-span-1 gap-0 py-0 ring-0">
          <CardContent className="px-0 py-4">
            <p className="font-label-caps text-secondary tracking-wider mb-2">Low Stock Alerts</p>
            <motion.p key={lowStockCount} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-lg text-primary font-bold">{lowStockCount}</motion.p>
          </CardContent>
        </Card>

        <Card className="bg-error-container p-4 border border-outline-variant rounded border-l-4 border-l-error hover:bg-error-container/80 transition-all col-span-2 lg:col-span-1 gap-0 py-0 ring-0">
          <CardContent className="px-0 py-4">
            <p className="font-label-caps text-error font-bold tracking-wider mb-2">Overdue</p>
            <motion.p key={overdueCount} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-lg text-error font-bold">{overdueCount}</motion.p>
          </CardContent>
        </Card>
      </div>

      {/* Chart & Activity Bento Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[440px]">

        {/* Bar Chart col-span-8 */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant p-6 rounded flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline-sm text-primary font-bold select-none">Weekly Issue Trends</h3>
            <div className="flex items-center gap-1.5 font-label-caps text-on-tertiary-fixed-variant bg-tertiary-fixed/30 px-2 py-0.5 rounded-sm">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Growth +12%</span>
            </div>
          </div>
          <div className="flex-grow flex items-end justify-between relative h-64 pt-6 border-b border-outline-variant">
            {[
              { day: "Mon", count: 12, pct: "h-[45%]" },
              { day: "Tue", count: 18, pct: "h-[65%]" },
              { day: "Wed", count: 15, pct: "h-[50%]" },
              { day: "Thu", count: 24, pct: "h-[85%]", highlight: true },
              { day: "Fri", count: 16, pct: "h-[58%]" },
              { day: "Sat", count: 13, pct: "h-[48%]" },
              { day: "Sun", count: 8, pct: "h-[30%]" },
            ].map((bar, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                <span
                  className={`opacity-0 group-hover:opacity-100 absolute -top-4 transition-opacity font-label-caps bg-primary text-white px-2 py-0.5 rounded-sm z-10 ${
                    bar.highlight ? "opacity-100" : ""
                  }`}
                >
                  {bar.count}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "100%" }}
                  transition={{ delay: idx * 0.05, duration: 0.4 }}
                  className="w-12 max-w-[80%] flex items-end h-full relative"
                >
                  <div
                    className={`w-full rounded-t-sm transition-colors cursor-pointer ${
                      bar.highlight ? "bg-primary hover:brightness-110" : "bg-primary-fixed-dim hover:bg-primary"
                    } ${bar.pct}`}
                  />
                </motion.div>
                <span className="font-label-caps text-secondary mt-2 block select-none h-6">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Log col-span-4 */}
        <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant p-6 rounded flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline-sm text-primary font-bold">Activity Log</h3>
            <Button
              onClick={() => onNavigateToView("circulation")}
              className="font-label-caps text-primary hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-0 shadow-none h-auto p-0"
            >
              View All
            </Button>
          </div>
          <div className="flex-grow space-y-4 overflow-y-auto max-h-[280px] pr-2">
            {activityLogs.map((log) => {
              const isIssue = log.type === "issue";
              const isReturn = log.type === "return";
              return (
                <div key={log.id} className="flex gap-3 pb-3 border-b border-outline-variant/50">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isIssue
                        ? "bg-secondary-container text-primary"
                        : isReturn
                        ? "bg-tertiary-fixed/30 text-on-tertiary-fixed-variant"
                        : "bg-surface-container-high text-secondary"
                    }`}
                  >
                    {isIssue ? (
                      <ArrowUpFromLine className="w-4 h-4" />
                    ) : isReturn ? (
                      <Inbox className="w-4 h-4" />
                    ) : (
                      <UserPlus className="w-4 h-4" />
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-body-md font-semibold text-primary leading-normal">{log.title}</p>
                    <p className="font-body-sm text-secondary truncate">{log.description}</p>
                    <p className="text-[10px] text-outline mt-1">{log.timestamp}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Overdue Notifications */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-variant">
          <h3 className="font-headline-sm text-primary font-bold">Overdue Notifications</h3>
          <Badge className="text-[11px] font-bold text-error bg-error-container px-2.5 py-0.5 rounded-full select-none h-auto border-error-container">
            Alarms Active
          </Badge>
        </div>

        {overdueRecords.length === 0 ? (
          <div className="p-8 text-center text-sm text-secondary font-sans">
            No outstanding overdue alarms detected at present. System status: Optimal.
          </div>
        ) : (
          <Table className="w-full text-left border-collapse select-none">
            <TableHeader className="[&_tr]:border-b-0">
              <TableRow className="bg-surface-container border-b border-outline-variant text-xs h-10 hover:bg-surface-container">
                <TableHead className="px-6 py-0 font-label-caps text-primary font-bold h-10">Book Title</TableHead>
                <TableHead className="px-6 py-0 font-label-caps text-primary font-bold h-10">Student</TableHead>
                <TableHead className="px-6 py-0 font-label-caps text-primary font-bold h-10">Due Date</TableHead>
                <TableHead className="px-6 py-0 font-label-caps text-primary font-bold h-10">Days Overdue</TableHead>
                <TableHead className="px-6 py-0 font-label-caps text-primary font-bold h-10">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="font-table-data text-on-background divide-y divide-outline-variant">
              {overdueRecords.map((record) => (
                <TableRow key={record.id} className="hover:bg-surface-container-low transition-colors h-10 border-b-0">
                  <TableCell className="px-6 py-0 text-primary font-semibold">{record.bookTitle}</TableCell>
                  <TableCell className="px-6 py-0 text-secondary">{record.studentName}</TableCell>
                  <TableCell className="px-6 py-0 text-error font-medium">{record.dueDate}</TableCell>
                  <TableCell className="px-6 py-0 text-error font-bold font-sans">
                    {Math.abs(record.daysRemaining)} Day{Math.abs(record.daysRemaining) > 1 ? "s" : ""}
                  </TableCell>
                  <TableCell className="px-6 py-0">
                    <Button
                      onClick={() => handleActionSendReminder(record)}
                      className="text-primary hover:underline font-bold text-xs cursor-pointer bg-transparent border-0 shadow-none p-0 h-auto inline-flex items-center gap-1 group/btn"
                    >
                      <span>Send Reminder</span>
                      <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Overdue Pagination */}
        {allOverdueRecords.length > 0 && (
          <div className="p-4 bg-surface-container-lowest border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
            <p className="text-secondary font-medium">
              Showing <span className="text-primary font-bold">{overdueFirstIndex + 1}</span> to{" "}
              <span className="text-primary font-bold">
                {Math.min(overdueLastIndex, allOverdueRecords.length)}
              </span>{" "}
              of <span className="text-primary font-bold">{allOverdueRecords.length}</span> overdue items
            </p>
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <Button
                onClick={() => setOverduePage((prev) => Math.max(prev - 1, 1))}
                disabled={overduePage === 1}
                className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer bg-transparent shadow-none p-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {Array.from({ length: totalOverduePages }).map((_, pageIdx) => {
                const pageNum = pageIdx + 1;
                const isCurrent = pageNum === overduePage;
                return (
                  <Button
                    key={pageNum}
                    onClick={() => setOverduePage(pageNum)}
                    className={`w-8 h-8 flex items-center justify-center rounded font-bold border transition-all cursor-pointer text-xs p-0 shadow-none ${
                      isCurrent
                        ? "bg-primary text-white border-primary"
                        : "border-outline-variant text-secondary hover:bg-surface-container bg-transparent"
                    }`}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                onClick={() => setOverduePage((prev) => Math.min(prev + 1, totalOverduePages))}
                disabled={overduePage === totalOverduePages}
                className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer bg-transparent shadow-none p-0"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
