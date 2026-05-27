/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent } from "react";
import { Book, Student, CirculationRecord } from "@/types";
import { Search, CheckCircle, TrendingUp, FileText, ChevronLeft, ChevronRight, X, BookOpen, RotateCcw, AlertTriangle, Clock } from "lucide-react";
import { CATEGORIES } from "@/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CirculationViewProps {
  books: Book[];
  students: Student[];
  circulation: CirculationRecord[];
  onIssueBook: (studentId: string, bookId: string, dueDate: string) => void;
  onReturnBook: (recordId: string) => void;
}

export function CirculationView({
  books,
  students,
  circulation,
  onIssueBook,
  onReturnBook,
}: CirculationViewProps) {
  const [activeTab, setActiveTab] = useState<"issue" | "returns">("issue");

  const [searchStudentInput, setSearchStudentInput] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [searchBookInput, setSearchBookInput] = useState("");
  const [searchBookCategory, setSearchBookCategory] = useState("All Categories");
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);

  const issueDateStr = new Date().toISOString().split("T")[0];
  const [dueDateStr, setDueDateStr] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split("T")[0];
  });

  const [returnSearch, setReturnSearch] = useState("");
  const [returnsPage, setReturnsPage] = useState(1);
  const rowsPerPage = 5;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [confirmReturnRecord, setConfirmReturnRecord] = useState<CirculationRecord | null>(null);

  const filteredStudentsForSelect = useMemo(() => {
    if (!searchStudentInput) return [];
    return students
      .filter(
        (s) =>
          s.name.toLowerCase().includes(searchStudentInput.toLowerCase()) ||
          s.id.toLowerCase().includes(searchStudentInput.toLowerCase())
      )
      .slice(0, 4);
  }, [students, searchStudentInput]);

  const filteredBooksForSelect = useMemo(() => {
    if (!searchBookInput && searchBookCategory === "All Categories") return [];
    return books
      .filter(
        (b) =>
          (searchBookInput === "" ||
            b.title.toLowerCase().includes(searchBookInput.toLowerCase()) ||
            b.id.toLowerCase().includes(searchBookInput.toLowerCase())) &&
          (searchBookCategory === "All Categories" || b.category === searchBookCategory) &&
          b.status !== "Out of Stock"
      )
      .slice(0, 4);
  }, [books, searchBookInput, searchBookCategory]);

  const currentSelectedStudent = students.find((s) => s.id === selectedStudentId);
  const currentSelectedBooks = books.filter((b) => selectedBookIds.includes(b.id));

  const filteredReturns = useMemo(() => {
    return circulation.filter((rec) => {
      if (rec.status === "RETURNED") return false;
      const matchText =
        rec.studentName.toLowerCase().includes(returnSearch.toLowerCase()) ||
        rec.bookTitle.toLowerCase().includes(returnSearch.toLowerCase()) ||
        rec.id.toLowerCase().includes(returnSearch.toLowerCase());
      return matchText;
    });
  }, [circulation, returnSearch]);

  const totalReturnEntries = filteredReturns.length;
  const totalReturnPages = Math.ceil(totalReturnEntries / rowsPerPage) || 1;
  const indexLast = returnsPage * rowsPerPage;
  const indexFirst = indexLast - rowsPerPage;
  const returnRows = filteredReturns.slice(indexFirst, indexLast);

  const handleSubmitIssue = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || selectedBookIds.length === 0) return;

    // Validate availability
    const unavailableBook = currentSelectedBooks.find(b => (b.quantity - b.issuedQuantity) <= 0);
    if (unavailableBook) {
      setErrorBanner(`Error: "${unavailableBook.title}" is not available (0 copies left).`);
      setTimeout(() => setErrorBanner(null), 4000);
      return;
    }

    // Validate duplicate issue for the same student (by exact Book ID)
    const alreadyIssuedBook = currentSelectedBooks.find(book => 
      circulation.some(rec => rec.studentId === selectedStudentId && rec.bookId === book.id && rec.status !== "RETURNED")
    );
    if (alreadyIssuedBook) {
      setErrorBanner(`Error: Student already has an active issue for "${alreadyIssuedBook.title}" (ID: ${alreadyIssuedBook.id}).`);
      setTimeout(() => setErrorBanner(null), 4000);
      return;
    }

    setIsSubmitting(true);
    
    // Process issues in parallel and wait for results
    Promise.allSettled(
      selectedBookIds.map(id => onIssueBook(selectedStudentId, id, dueDateStr))
    ).then((results) => {
      setIsSubmitting(false);

      const failed = results.filter(r => r.status === "rejected") as PromiseRejectedResult[];
      const succeeded = results.filter(r => r.status === "fulfilled");

      if (failed.length > 0) {
        // If there are failures, show the first error message in the error banner
        setErrorBanner(failed[0].reason?.message || "Failed to issue one or more books.");
        setTimeout(() => setErrorBanner(null), 6000);
      }
      
      if (succeeded.length > 0) {
        setSuccessBanner(`${succeeded.length} book(s) issued successfully to ${currentSelectedStudent?.name}!`);
        setTimeout(() => setSuccessBanner(null), 4000);
        
        // Clear form only if completely successful
        if (failed.length === 0) {
          setSearchStudentInput("");
          setSelectedStudentId("");
          setSearchBookInput("");
          setSelectedBookIds([]);
        }
      }
    });
  };

  const handleProcessReturn = (recordId: string) => {
    onReturnBook(recordId);
    setConfirmReturnRecord(null);
    setSuccessBanner("Circulation record returned successfully. Inventory stock incremented.");
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Success Banner */}
      {successBanner && (
        <div className="bg-primary text-white px-4 py-3 rounded shadow-md border border-white/20 flex items-center gap-3 font-sans text-sm font-semibold relative animate-pulse">
          <CheckCircle className="w-5 h-5 text-tertiary-fixed" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Error Banner */}
      {errorBanner && (
        <div className="bg-error text-white px-4 py-3 rounded shadow-md border border-white/20 flex items-center gap-3 font-sans text-sm font-semibold relative animate-in slide-in-from-top-2">
          <AlertTriangle className="w-5 h-5 text-white" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="font-headline-lg tracking-tight text-primary">Circulation Control</h3>
          <p className="font-body-md text-secondary mt-1">
            Manage book check-outs and returns within the school library system
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-outline-variant select-none bg-none">
          <Button
            onClick={() => setActiveTab("issue")}
            className={`px-6 py-3 font-body-md font-semibold transition-all border-b-2 cursor-pointer bg-transparent border-0 shadow-none h-auto rounded-none ${activeTab === "issue"
              ? "border-b-primary text-primary text-sm font-bold border-b-2"
              : "border-b-transparent text-secondary hover:text-primary border-b-2"
              }`}
          >
            Issue New Book
          </Button>
          <Button
            onClick={() => setActiveTab("returns")}
            className={`px-6 py-3 font-body-md font-semibold transition-all border-b-2 cursor-pointer bg-transparent border-0 shadow-none h-auto rounded-none ${activeTab === "returns"
              ? "border-b-primary text-primary text-sm font-bold border-b-2"
              : "border-b-transparent text-secondary hover:text-primary border-b-2"
              }`}
          >
            Manage Returns ({circulation.filter(c => c.status !== "RETURNED").length})
          </Button>
        </div>
      </div>

      {/* ISSUE TAB */}
      {activeTab === "issue" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Issue Form col-span-8 */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm">
            <h4 className="font-headline-sm text-primary font-bold mb-6">Transaction Details</h4>
            <form onSubmit={handleSubmitIssue} className="space-y-6 font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Student search */}
                <div className="space-y-2 relative">
                  <label className="font-label-caps text-secondary tracking-wider block">Student Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4 z-10" />
                    <Input
                      type="text"
                      placeholder="Enter ID or Name..."
                      value={searchStudentInput}
                      onChange={(e) => { setSearchStudentInput(e.target.value); if (selectedStudentId) setSelectedStudentId(""); }}
                      className="w-full pl-9 pr-3 py-2.5 bg-surface border-outline-variant rounded text-sm focus-visible:border-primary focus-visible:ring-0 h-auto"
                    />
                  </div>
                  {filteredStudentsForSelect.length > 0 && !selectedStudentId && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-surface-container-lowest border border-outline-variant rounded shadow-lg z-20 divide-y divide-surface-container max-h-48 overflow-y-auto">
                      {filteredStudentsForSelect.map((st) => (
                        <div
                          key={st.id}
                          onClick={() => { setSelectedStudentId(st.id); setSearchStudentInput(st.name); }}
                          className="px-4 py-2.5 cursor-pointer hover:bg-surface-container/60 text-xs font-semibold text-primary flex justify-between items-center"
                        >
                          <span>{st.name} ({st.id})</span>
                          <span className="text-[10px] uppercase font-bold text-secondary">{st.department}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {currentSelectedStudent ? (
                    <div className="p-3.5 border border-tertiary-fixed bg-tertiary-fixed/10 rounded flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-xs select-none">
                        {currentSelectedStudent.initials}
                      </div>
                      <div>
                        <p className="font-semibold text-primary text-xs leading-normal">{currentSelectedStudent.name}</p>
                        <p className="text-[10px] text-secondary">Student ID: {currentSelectedStudent.id} | {currentSelectedStudent.department}</p>
                      </div>
                      <CheckCircle className="w-4 h-4 text-on-tertiary-fixed-variant ml-auto shrink-0" />
                    </div>
                  ) : (
                    <div className="p-3 text-center border border-dashed border-outline-variant text-xs text-secondary font-semibold bg-surface select-none">
                      No student selected. Enter text to find registered users.
                    </div>
                  )}
                </div>

                {/* Book search */}
                <div className="space-y-2 relative">
                  <label className="font-label-caps text-secondary tracking-wider block">Book Search</label>
                  <div className="flex gap-2 relative">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4 z-10" />
                      <Input
                        type="text"
                        placeholder="Enter ISBN or Title..."
                        value={searchBookInput}
                        onChange={(e) => setSearchBookInput(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-surface border-outline-variant rounded text-sm focus-visible:border-primary focus-visible:ring-0 h-auto"
                      />
                    </div>
                    <Select value={searchBookCategory} onValueChange={(v) => setSearchBookCategory(v ?? "All Categories")}>
                      <SelectTrigger className="w-1/3 min-w-[140px] pl-3 pr-3 py-2.5 bg-surface border-outline-variant rounded text-sm focus-visible:border-primary focus-visible:ring-0 font-semibold text-primary h-auto data-[size=default]:h-auto">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat} className="text-xs">{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {filteredBooksForSelect.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-surface-container-lowest border border-outline-variant rounded shadow-lg z-20 divide-y divide-surface-container max-h-48 overflow-y-auto">
                      {filteredBooksForSelect.map((b) => {
                        const isAlreadyIssued = !!selectedStudentId && circulation.some(
                          rec => rec.studentId === selectedStudentId && rec.bookId === b.id && rec.status !== "RETURNED"
                        );
                        const isSelected = selectedBookIds.includes(b.id);
                        return (
                          <div
                            key={b.id}
                            onClick={() => {
                              if (isAlreadyIssued || isSelected) return;
                              setSelectedBookIds([...selectedBookIds, b.id]);
                              setSearchBookInput("");
                            }}
                            className={`px-4 py-2.5 text-xs font-semibold flex justify-between items-center gap-2
                              ${isAlreadyIssued ? "cursor-not-allowed bg-error-container/40 opacity-70" : isSelected ? "cursor-not-allowed opacity-50 bg-surface-container" : "cursor-pointer hover:bg-surface-container/60 text-primary"}`}
                          >
                            <span className="truncate max-w-[60%] text-inherit">{b.title} ({b.id})</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {isAlreadyIssued ? (
                                <span className="text-[9px] uppercase font-bold bg-error text-white px-1.5 py-0.5 rounded-sm">Already Issued</span>
                              ) : isSelected ? (
                                <span className="text-[9px] uppercase font-bold bg-primary/20 text-primary px-1.5 py-0.5 rounded-sm">Selected</span>
                              ) : (
                                <span className="text-[10px] uppercase font-bold text-secondary">Shelf: {b.shelf}</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {currentSelectedBooks.length > 0 ? (
                    <div className="space-y-2 mt-2">
                      {currentSelectedBooks.map((b) => (
                        <div key={b.id} className="p-3.5 border border-tertiary-fixed bg-tertiary-fixed/10 rounded flex items-center gap-3">
                          <div className="w-8 h-10 bg-secondary-container rounded-[2px] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-on-secondary-container" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-primary text-xs leading-normal truncate">{b.title}</p>
                            <p className="text-[10px] text-secondary truncate">ISBN: {b.isbn} | Shelf: {b.shelf}</p>
                          </div>
                          <Button
                            type="button"
                            onClick={() => setSelectedBookIds((prev) => prev.filter((id) => id !== b.id))}
                            className="p-1.5 hover:bg-tertiary-fixed/30 rounded text-secondary hover:text-error transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 text-center border border-dashed border-outline-variant text-xs text-secondary font-semibold bg-surface select-none mt-2">
                      No book catalog entry selected. Enter text to find available books.
                    </div>
                  )}
                </div>
              </div>

              {/* Date inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="font-label-caps text-secondary tracking-wider block">Issue Date</label>
                  <Input
                    type="date"
                    value={issueDateStr}
                    disabled
                    className="w-full p-2.5 bg-surface/60 border-outline-variant rounded text-sm text-secondary font-semibold select-none cursor-not-allowed h-auto"
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-label-caps text-secondary tracking-wider block">Due Date (Default +15 Days)</label>
                  <Input
                    type="date"
                    value={dueDateStr}
                    onChange={(e) => setDueDateStr(e.target.value)}
                    className="w-full p-2.5 bg-surface-container-lowest border-outline-variant rounded text-sm text-primary font-semibold focus-visible:border-primary focus-visible:ring-0 h-auto"
                  />
                </div>
              </div>

              {/* Form actions */}
              <div className="pt-6 border-t border-outline-variant flex justify-end gap-3 select-none">
                <Button
                  type="button"
                  onClick={() => { setSearchStudentInput(""); setSelectedStudentId(""); setSearchBookInput(""); setSearchBookCategory("All Categories"); setSelectedBookIds([]); }}
                  className="px-6 py-2.5 border border-outline-variant text-secondary font-semibold rounded hover:bg-surface-container/30 transition-all text-sm cursor-pointer bg-transparent shadow-none h-auto"
                >
                  Clear Form
                </Button>
                <Button
                  type="submit"
                  disabled={!selectedStudentId || selectedBookIds.length === 0 || isSubmitting}
                  className="px-6 py-2.5 bg-primary text-white font-semibold rounded hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none transition-all text-sm flex items-center gap-2 cursor-pointer shadow-sm h-auto border-0"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 text-white shrink-0" />
                      <span>Confirm Issue</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>

          {/* Dynamic Activity Log sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Stats card */}
            <div className="bg-primary p-5 rounded text-white relative overflow-hidden select-none">
              <div className="flex justify-between items-start mb-3">
                <h5 className="font-label-caps text-white/80 tracking-widest font-bold">Daily Circulation</h5>
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <p className="font-headline-lg font-bold text-white leading-none">
                {circulation.filter((r) => r.status !== "RETURNED").length}
              </p>
              <p className="text-[10px] text-inverse-primary mt-1.5 font-medium">
                {circulation.filter((r) => r.status === "OVERDUE").length} overdue &nbsp;·&nbsp;&nbsp;
                {circulation.filter((r) => r.status === "RETURNED").length} returned
              </p>
            </div>

            {/* Live activity feed */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded flex flex-col flex-grow min-h-0">
              <div className="px-5 pt-5 pb-3 border-b border-outline-variant flex items-center justify-between">
                <h5 className="font-label-caps text-secondary tracking-widest font-bold">Active Issues</h5>
                <Badge className="bg-primary/10 text-primary text-[9px] px-2 py-0.5 h-auto font-bold border-0">
                  {circulation.filter((r) => r.status !== "RETURNED").length} active
                </Badge>
              </div>

              {/* Scrollable list */}
              <div className="overflow-y-auto max-h-72 divide-y divide-outline-variant/40">
                {circulation.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                    <BookOpen className="w-8 h-8 text-secondary/30 mb-2" />
                    <p className="text-xs text-secondary">No circulation records yet.</p>
                  </div>
                ) : (
                  [...circulation]
                    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
                    .map((rec) => {
                      const isReturned = rec.status === "RETURNED";
                      const isOverdue = rec.status === "OVERDUE";
                      return (
                        <div key={rec.id} className={`flex items-start gap-3 px-5 py-3 ${isReturned ? "opacity-50" : ""}`}>
                          <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${isReturned ? "bg-outline" : isOverdue ? "bg-error" : "bg-tertiary-fixed"
                            }`} />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-on-surface truncate">{rec.bookTitle}</p>
                            <p className="text-[10px] text-secondary truncate">to {rec.studentName}</p>
                            <p className="text-[9px] text-outline mt-0.5">
                              Due: {new Date(rec.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </p>
                          </div>
                          {isReturned ? (
                            <RotateCcw className="w-3 h-3 text-outline mt-0.5 shrink-0" />
                          ) : isOverdue ? (
                            <AlertTriangle className="w-3 h-3 text-error mt-0.5 shrink-0" />
                          ) : (
                            <Clock className="w-3 h-3 text-tertiary-fixed mt-0.5 shrink-0" />
                          )}
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          </div>
        </div>

      ) : (
        /* RETURNS TAB */
        <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
          {/* Search strip */}
          <div className="p-4 bg-surface-variant/40 border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-3 flex-1 items-center">
              <Badge className="text-[10px] uppercase font-bold text-error bg-error-container px-2.5 py-1 rounded-[2px] select-none h-auto border-error-container">
                {circulation.filter((c) => c.status === "OVERDUE").length} Overdue
              </Badge>
              <Badge className="text-[10px] uppercase font-bold text-on-tertiary-fixed-variant bg-tertiary-fixed/30 px-2.5 py-1 rounded-[2px] select-none h-auto border-tertiary-fixed">
                {circulation.filter((c) => c.status === "ON TIME").length} On Time
              </Badge>
              <div className="relative flex-1 w-full min-w-[200px] max-w-sm md:ml-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4 z-10" />
                <Input
                  type="text"
                  placeholder="Search student, book title, or ID..."
                  value={returnSearch}
                  onChange={(e) => { setReturnSearch(e.target.value); setReturnsPage(1); }}
                  className="w-full pl-9 pr-3 py-1.5 bg-surface-container-lowest border-outline-variant rounded text-xs focus-visible:border-primary focus-visible:ring-0 font-sans h-auto"
                />
              </div>
            </div>
          </div>

          {/* Checkout Table */}
          <Table className="w-full text-left border-collapse">
            <TableHeader className="[&_tr]:border-b-0">
              <TableRow className="bg-surface-variant/80 text-on-surface text-xs border-b-2 border-primary select-none h-10 hover:bg-surface-variant/80">
                <TableHead className="px-6 py-0 font-label-caps h-10 text-on-surface">Iss ID</TableHead>
                <TableHead className="px-6 py-0 font-label-caps h-10 text-on-surface">Student</TableHead>
                <TableHead className="px-6 py-0 font-label-caps h-10 text-on-surface">Book Title</TableHead>
                <TableHead className="px-6 py-0 font-label-caps h-10 text-on-surface">Issue Date</TableHead>
                <TableHead className="px-6 py-0 font-label-caps h-10 text-on-surface">Due Date</TableHead>
                <TableHead className="px-6 py-0 font-label-caps h-10 text-on-surface">Status</TableHead>
                <TableHead className="px-6 py-0 font-label-caps h-10 text-on-surface text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-outline-variant font-table-data">
              {returnRows.length === 0 ? (
                <TableRow className="hover:bg-transparent border-b-0">
                  <TableCell colSpan={7} className="text-center p-12 text-secondary font-medium text-xs">
                    No matching checkout records matched your query terms.
                  </TableCell>
                </TableRow>
              ) : (
                returnRows.map((record) => (
                  <TableRow key={record.id} className="hover:bg-surface-container-low transition-colors h-10 group border-b-0">
                    <TableCell className="px-6 py-0 font-bold text-primary">{record.id}</TableCell>
                    <TableCell className="px-6 py-0 font-semibold text-on-surface">{record.studentName}</TableCell>
                    <TableCell className="px-6 py-0 italic text-secondary">{record.bookTitle}</TableCell>
                    <TableCell className="px-6 py-0 text-xs text-secondary">{record.issueDate}</TableCell>
                    <TableCell className="px-6 py-0 text-xs font-semibold text-on-surface">{record.dueDate}</TableCell>
                    <TableCell className="px-6 py-0">
                      <Badge
                        className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border h-auto ${record.status === "ON TIME"
                          ? "bg-tertiary-fixed/30 text-on-tertiary-fixed-variant border-tertiary-fixed"
                          : "bg-error-container text-error border-error-container"
                          }`}
                      >
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-0 text-right select-none">
                      <Button
                        onClick={() => setConfirmReturnRecord(record)}
                        className="bg-primary hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded active:scale-[0.97] md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer text-nowrap h-auto border-0 shadow-none"
                      >
                        Process Return
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="p-4 bg-surface-container-lowest border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
            <p className="text-secondary font-medium">
              Showing <span className="text-primary font-bold">{indexFirst + 1}</span> to{" "}
              <span className="text-primary font-bold">{Math.min(indexLast, totalReturnEntries)}</span> of{" "}
              <span className="text-primary font-bold">{totalReturnEntries}</span> checkouts
            </p>
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <Button
                onClick={() => setReturnsPage((prev) => Math.max(prev - 1, 1))}
                disabled={returnsPage === 1}
                className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer bg-transparent shadow-none p-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <div className="w-8 h-8 flex items-center justify-center rounded bg-primary text-white font-bold text-xs border border-primary">
                {returnsPage}
              </div>
              <Button
                onClick={() => setReturnsPage((prev) => Math.min(prev + 1, totalReturnPages))}
                disabled={returnsPage === totalReturnPages}
                className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer bg-transparent shadow-none p-0"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Return Confirmation Modal */}
      {confirmReturnRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface-container-lowest w-fit rounded shadow-2xl border border-outline-variant overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-outline-variant bg-surface-variant/30">
              <h2 className="font-headline-sm text-primary font-bold">Confirm Book Return</h2>
              <Button
                variant="ghost"
                className="h-8 w-8 p-0 rounded-full text-secondary hover:text-primary hover:bg-surface-container cursor-pointer border-0 shadow-none"
                onClick={() => setConfirmReturnRecord(null)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-[#f8fafc] border border-outline-variant rounded p-4 space-y-3">
                <div>
                  <p className="text-[10px] font-label-caps text-secondary uppercase tracking-widest mb-1">Student</p>
                  <p className="font-semibold text-sm text-on-surface">{confirmReturnRecord.studentName}</p>
                </div>
                <div>
                  <p className="text-[10px] font-label-caps text-secondary uppercase tracking-widest mb-1">Book</p>
                  <p className="font-semibold text-sm text-primary">{confirmReturnRecord.bookTitle}</p>
                </div>
                <div className="flex gap-6 pt-1">
                  <div>
                    <p className="text-[10px] font-label-caps text-secondary uppercase tracking-widest mb-1">Issue Date</p>
                    <p className="text-xs text-on-surface">{confirmReturnRecord.issueDate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-label-caps text-secondary uppercase tracking-widest mb-1">Due Date</p>
                    <p className={`text-xs font-bold ${confirmReturnRecord.status === 'OVERDUE' ? 'text-error' : 'text-on-surface'}`}>
                      {confirmReturnRecord.dueDate}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-secondary pt-2">
                Are you sure you want to process this return? The book will be marked as returned and inventory will be updated.
              </p>
            </div>

            <div className="px-6 py-4 border-t border-outline-variant flex justify-end gap-3 bg-surface-variant/30">
              <Button
                type="button"
                className="bg-transparent border border-outline-variant text-secondary font-semibold hover:bg-surface-container hover:text-primary cursor-pointer shadow-none"
                onClick={() => setConfirmReturnRecord(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-primary text-white font-semibold hover:brightness-110 flex items-center gap-2 cursor-pointer shadow-sm border-0"
                onClick={() => handleProcessReturn(confirmReturnRecord.id)}
              >
                <CheckCircle className="w-4 h-4 shrink-0" />
                Confirm Return
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
