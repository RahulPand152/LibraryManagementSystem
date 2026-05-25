/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Book, Student, CirculationRecord, ActivityLog } from "../types";
import { ArrowRight, Bell, Library, Calendar, TrendingUp, Inbox, ArrowUpFromLine, UserPlus, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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
  onSendReminder
}: DashboardViewProps) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Dynamic calculations
  const totalBooksCount = books.reduce((sum, b) => sum + b.quantity, 0);
  const activeIssues = circulation.length;
  // Available is total books on shelf
  const availableBooks = books.filter(b => b.status === "Available" || b.status === "Issued").reduce((sum, b) => sum + (b.quantity), 0);
  const totalBorrowBooksCount = activeIssues; 
  const overdueCount = circulation.filter(c => c.status === "OVERDUE").length;

  const handleActionSendReminder = (record: CirculationRecord) => {
    onSendReminder(record.id);
    setSuccessMessage(`Reminder alert dispatched successfully to ${record.studentName} for "${record.bookTitle}"`);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const overdueRecords = circulation.filter(c => c.status === "OVERDUE").slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Banner Toast Notification */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 bg-academic-navy text-white px-4 py-3 rounded-md shadow-lg border border-white/20 flex items-center gap-3 z-50 text-sm font-medium font-sans"
          >
            <Bell className="w-4 h-4 text-secondary-container" />
            <span>{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div>
        <h2 className="font-headline-lg tracking-tight text-academic-navy">Library Overview</h2>
        <p className="font-body-md text-[#545f72] mt-1">
          Operational metrics and system health for the central archive.
        </p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 border border-academic-border rounded-[4px] border-l-4 border-l-academic-navy hover:bg-[#eceef0]/30 transition-all">
          <p className="font-label-sm uppercase text-[#545f72] tracking-wider mb-2">Total Books</p>
          <p className="font-headline-lg text-academic-navy font-bold">{totalBooksCount}</p>
        </div>

        <div className="bg-white p-4 border border-academic-border rounded-[4px] border-l-4 border-l-academic-navy hover:bg-[#eceef0]/30 transition-all">
          <p className="font-label-sm uppercase text-[#545f72] tracking-wider mb-2">Issued Books</p>
          <p className="font-headline-lg text-academic-navy font-bold">{activeIssues}</p>
        </div>

        <div className="bg-white p-4 border border-academic-border rounded-[4px] border-l-4 border-l-academic-navy hover:bg-[#eceef0]/30 transition-all">
          <p className="font-label-sm uppercase text-[#545f72] tracking-wider mb-2">Available Stock</p>
          <p className="font-headline-lg text-academic-navy font-bold">{availableBooks}</p>
        </div>

        <div className="bg-white p-4 border border-academic-border rounded-[4px] border-l-4 border-l-academic-navy hover:bg-[#eceef0]/30 transition-all col-span-2 lg:col-span-1">
          <p className="font-label-sm uppercase text-[#545f72] tracking-wider mb-2">Total Borrow Books</p>
          <p className="font-headline-lg text-academic-navy font-bold">91</p>
        </div>

        <div className="bg-[#ffdad6] p-4 border border-academic-border rounded-[4px] border-l-4 border-l-error hover:bg-[#ffdad6]/80 transition-all col-span-2 lg:col-span-1">
          <p className="font-label-sm uppercase text-error font-bold tracking-wider mb-2">Overdue</p>
          <p className="font-headline-lg text-error font-bold">{overdueCount}</p>
        </div>
      </div>

      {/* High Density Graphic & Activity Bounding Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[440px]">
        
        {/* Weekly issue graph col-span-8 */}
        <div className="lg:col-span-8 bg-white border border-academic-border p-6 rounded-[4px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline-sm text-academic-navy font-bold select-none">Weekly Issue Trends</h3>
            <div className="flex items-center gap-1.5 font-label-sm text-[#00522f] bg-[#91f8b8]/30 px-2 py-0.5 rounded-sm">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Growth +12%</span>
            </div>
          </div>

          {/* Bar Chart Graphics container */}
          <div className="flex-grow flex items-end justify-between relative h-64 pt-6 border-b border-academic-border">
            {/* Days graphic bars */}
            {[
              { day: "Mon", count: 12, pct: "h-[45%]" },
              { day: "Tue", count: 18, pct: "h-[65%]" },
              { day: "Wed", count: 15, pct: "h-[50%]" },
              { day: "Thu", count: 24, pct: "h-[85%]", highlight: true },
              { day: "Fri", count: 16, pct: "h-[58%]" },
              { day: "Sat", count: 13, pct: "h-[48%]" },
              { day: "Sun", count: 8, pct: "h-[30%]" }
            ].map((bar, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                {/* Value tooltip tool */}
                <span className={`opacity-0 group-hover:opacity-100 absolute -top-4 transition-opacity font-label-sm bg-academic-navy text-white px-2 py-0.5 rounded-[2px] z-10 ${
                  bar.highlight ? "opacity-100" : ""
                }`}>
                  {bar.count}
                </span>

                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: "100%" }}
                  transition={{ delay: idx * 0.05, duration: 0.4 }}
                  className="w-12 max-w-[80%] flex items-end h-full relative"
                >
                  <div className={`w-full rounded-t-sm transition-colors cursor-pointer ${
                    bar.highlight 
                      ? "bg-academic-navy hover:brightness-110" 
                      : "bg-[#adc7f7] hover:bg-academic-navy"
                  } ${bar.pct}`} />
                </motion.div>

                {/* Axis label */}
                <span className="font-label-sm text-[#545f72] mt-2 block select-none h-6">
                  {bar.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Log col-span-4 */}
        <div className="lg:col-span-4 bg-white border border-academic-border p-6 rounded-[4px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline-sm text-academic-navy font-bold">Activity Log</h3>
            <button 
              onClick={() => onNavigateToView("circulation")}
              className="font-label-sm text-academic-navy hover:underline flex items-center gap-1 cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="flex-grow space-y-4 overflow-y-auto max-h-[280px] pr-2">
            {activityLogs.map((log) => {
              const isIssue = log.type === "issue";
              const isReturn = log.type === "return";
              return (
                <div key={log.id} className="flex gap-3 pb-3 border-b border-academic-border/50">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    isIssue 
                      ? "bg-[#d5e0f7] text-academic-navy" 
                      : isReturn 
                      ? "bg-[#91f8b8]/30 text-[#00522f]" 
                      : "bg-[#e3e9f1] text-[#545f72]"
                  }`}>
                    {isIssue ? (
                      <ArrowUpFromLine className="w-4 h-4" />
                    ) : isReturn ? (
                      <Inbox className="w-4 h-4" />
                    ) : (
                      <UserPlus className="w-4 h-4" />
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-body-md font-semibold text-academic-navy leading-normal">
                      {log.title}
                    </p>
                    <p className="font-body-sm text-[#545f72] truncate">
                      {log.description}
                    </p>
                    <p className="text-[10px] text-[#7c839b] mt-1">
                      {log.timestamp}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Admin Quick Actions Grid */}
      <div className="space-y-4">
        <h3 className="font-label-sm text-[#545f72] uppercase tracking-widest font-bold">
          Admin Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button 
            onClick={() => onNavigateToView("circulation")}
            className="flex items-center gap-4 p-5 bg-academic-navy text-white rounded-md border border-academic-navy hover:brightness-110 active:scale-[0.99] transition-all text-left group cursor-pointer"
          >
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20">
              <ArrowUpFromLine className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-headline-sm font-bold text-white">Issue Book</p>
              <p className="font-body-sm text-white/70">Assign a title to a student</p>
            </div>
          </button>

          <button 
            onClick={onOpenAddStudent}
            className="flex items-center gap-4 p-5 bg-white text-academic-navy rounded-md border border-academic-border hover:border-academic-navy hover:bg-surface-container-low transition-all text-left group cursor-pointer"
          >
            <div className="w-12 h-12 bg-secondary-container rounded-full flex items-center justify-center group-hover:bg-secondary-container/80">
              <UserPlus className="w-6 h-6 text-academic-navy" />
            </div>
            <div>
              <p className="font-headline-sm font-bold text-academic-navy">Add Student</p>
              <p className="font-body-sm text-[#545f72]">Register new library user</p>
            </div>
          </button>

          <button 
            onClick={onOpenAddBook}
            className="flex items-center gap-4 p-5 bg-white text-academic-navy rounded-md border border-academic-border hover:border-academic-navy hover:bg-surface-container-low transition-all text-left group cursor-pointer"
          >
            <div className="w-12 h-12 bg-secondary-container rounded-full flex items-center justify-center group-hover:bg-secondary-container/80">
              <FileText className="w-6 h-6 text-academic-navy" />
            </div>
            <div>
              <p className="font-headline-sm font-bold text-academic-navy">Add Book</p>
              <p className="font-body-sm text-[#545f72]">Catalog new acquisitions</p>
            </div>
          </button>
        </div>
      </div>

      {/* Overdue Notification lists */}
      <div className="bg-white border border-academic-border rounded-[4px] overflow-hidden">
        <div className="px-6 py-4 border-b border-academic-border flex justify-between items-center bg-[#f2f4f6]/30">
          <h3 className="font-headline-sm text-academic-navy font-bold">Overdue Notifications</h3>
          <span className="text-[11px] font-bold text-error bg-[#ffdad6] px-2.5 py-0.5 rounded-full select-none">
            Alarms Active
          </span>
        </div>

        <div className="overflow-x-auto">
          {overdueRecords.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#545f72] font-sans">
              No outstanding overdue alarms detected at present. System status: Optimal.
            </div>
          ) : (
            <table className="w-full text-left border-collapse select-none">
              <thead>
                <tr className="bg-[#f2f4f6]/60 border-b border-academic-border text-xs">
                  <th className="px-6 py-3 font-label-sm uppercase text-academic-navy font-bold">Book Title</th>
                  <th className="px-6 py-3 font-label-sm uppercase text-academic-navy font-bold">Student</th>
                  <th className="px-6 py-3 font-label-sm uppercase text-academic-navy font-bold">Due Date</th>
                  <th className="px-6 py-3 font-label-sm uppercase text-academic-navy font-bold">Days Overdue</th>
                  <th className="px-6 py-3 font-label-sm uppercase text-academic-navy font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="font-table-data text-table-data text-on-background divide-y divide-academic-border">
                {overdueRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="px-6 py-4 text-academic-navy font-semibold">{record.bookTitle}</td>
                    <td className="px-6 py-4 text-[#545f72]">{record.studentName}</td>
                    <td className="px-6 py-4 text-error font-medium">{record.dueDate}</td>
                    <td className="px-6 py-4 text-error font-bold font-sans">
                      {Math.abs(record.daysRemaining)} Day{Math.abs(record.daysRemaining) > 1 ? "s" : ""}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleActionSendReminder(record)}
                        className="text-academic-navy hover:underline font-bold text-xs cursor-pointer bg-none border-none p-0 inline-flex items-center gap-1 group/btn"
                      >
                        <span>Send Reminder</span>
                        <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
