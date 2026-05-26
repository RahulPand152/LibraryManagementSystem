/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent } from "react";
import { Book, Student, CirculationRecord } from "@/types";
import { Search, CheckCircle, TrendingUp, FileText, ChevronLeft, ChevronRight, X } from "lucide-react";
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

  const issueDateStr = "2026-05-25";
  const [dueDateStr, setDueDateStr] = useState("2026-06-09");

  const [returnSearch, setReturnSearch] = useState("");
  const [returnsPage, setReturnsPage] = useState(1);
  const rowsPerPage = 5;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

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
    setIsSubmitting(true);
    setTimeout(() => {
      selectedBookIds.forEach((id) => { onIssueBook(selectedStudentId, id, dueDateStr); });
      setIsSubmitting(false);
      setSuccessBanner(`${selectedBookIds.length} book(s) issued successfully to ${currentSelectedStudent?.name}!`);
      setSearchStudentInput("");
      setSelectedStudentId("");
      setSearchBookInput("");
      setSelectedBookIds([]);
      setTimeout(() => setSuccessBanner(null), 4000);
    }, 1200);
  };

  const handleProcessReturn = (recordId: string) => {
    onReturnBook(recordId);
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
            Manage Returns ({circulation.length})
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
                      {filteredBooksForSelect.map((b) => (
                        <div
                          key={b.id}
                          onClick={() => { if (!selectedBookIds.includes(b.id)) setSelectedBookIds([...selectedBookIds, b.id]); setSearchBookInput(""); }}
                          className="px-4 py-2.5 cursor-pointer hover:bg-surface-container/60 text-xs font-semibold text-primary flex justify-between items-center"
                        >
                          <span className="truncate max-w-[70%]">{b.title} ({b.id})</span>
                          <span className="text-[10px] uppercase font-bold text-secondary">Shelf: {b.shelf}</span>
                        </div>
                      ))}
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

          {/* Quick Stats col-span-4 */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-primary p-5 rounded text-white relative overflow-hidden select-none">
              <div className="flex justify-between items-start mb-3">
                <h5 className="font-label-caps text-white/80 tracking-widest font-bold">Daily Circulation</h5>
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <p className="font-headline-lg font-bold text-white leading-none">142</p>
              <p className="text-[10px] text-inverse-primary mt-1.5 font-medium">12% more than yesterday status</p>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded flex-grow">
              <h5 className="font-label-caps text-secondary tracking-widest font-bold mb-4">Recent Issues</h5>
              <div className="space-y-4">
                {[
                  { title: "Clean Code", to: "Aman Gupta", time: "2m ago", active: true },
                  { title: "Operating Systems", to: "Sara Khan", time: "15m ago", active: true },
                  { title: "Discrete Math", to: "John Doe", time: "1h ago", active: false },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center gap-3 ${!item.active ? "opacity-60" : ""}`}>
                    <div className={`w-2 h-2 rounded-full shrink-0 ${item.active ? "bg-tertiary-fixed" : "bg-outline"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-primary truncate">{item.title}</p>
                      <p className="text-[10px] text-secondary">to {item.to}</p>
                    </div>
                    <span className="text-[10px] text-outline whitespace-nowrap">{item.time}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 relative h-28 rounded overflow-hidden border border-outline-variant">
                <div className="absolute inset-0 bg-[#1a365d]/50 mix-blend-multiply z-10" />
                <img
                  alt="Atmospheric library interior artwork"
                  className="w-full h-full object-cover select-none"
                  src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=600"
                />
                <div className="absolute bottom-3 left-3 right-3 z-20 text-white select-none">
                  <p className="text-[10px] font-bold uppercase tracking-widest leading-none">Archival Reading Grid</p>
                  <p className="text-[8px] opacity-75 mt-1 truncate">Central repository status: Safe and active</p>
                </div>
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
                        onClick={() => handleProcessReturn(record.id)}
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
    </div>
  );
}
