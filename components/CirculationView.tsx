/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent } from "react";
import { Book, Student, CirculationRecord } from "@/types";
import { Search, ChevronDown, CheckCircle, TrendingUp, History, Clock, FileText, ChevronLeft, ChevronRight, User, X } from "lucide-react";
import { CATEGORIES } from "@/data";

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
  onReturnBook
}: CirculationViewProps) {
  const [activeTab, setActiveTab] = useState<"issue" | "returns">("issue");
  
  // Issue Form state
  const [searchStudentInput, setSearchStudentInput] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [searchBookInput, setSearchBookInput] = useState("");
  const [searchBookCategory, setSearchBookCategory] = useState("All Categories");
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);

  const issueDateStr = "2026-05-25"; // standard current simulated date
  const [dueDateStr, setDueDateStr] = useState("2026-06-09"); // standard default +15 days from local metadata date

  // Manage Returns state
  const [returnSearch, setReturnSearch] = useState("");
  const [returnsPage, setReturnsPage] = useState(1);
  const rowsPerPage = 5;

  // Form submission indicators
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Student selection list based on search
  const filteredStudentsForSelect = useMemo(() => {
    if (!searchStudentInput) return [];
    return students.filter(s => 
      s.name.toLowerCase().includes(searchStudentInput.toLowerCase()) || 
      s.id.toLowerCase().includes(searchStudentInput.toLowerCase())
    ).slice(0, 4);
  }, [students, searchStudentInput]);

  // Book selection list based on search
  const filteredBooksForSelect = useMemo(() => {
    if (!searchBookInput && searchBookCategory === "All Categories") return [];
    return books.filter(b => 
      (searchBookInput === "" || b.title.toLowerCase().includes(searchBookInput.toLowerCase()) || 
      b.id.toLowerCase().includes(searchBookInput.toLowerCase())) &&
      (searchBookCategory === "All Categories" || b.category === searchBookCategory) &&
      b.status !== "Out of Stock"
    ).slice(0, 4);
  }, [books, searchBookInput, searchBookCategory]);

  // Selected entities details
  const currentSelectedStudent = students.find(s => s.id === selectedStudentId);
  const currentSelectedBooks = books.filter(b => selectedBookIds.includes(b.id));

  // Returns list filtered
  const filteredReturns = useMemo(() => {
    return circulation.filter(rec => {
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

  // Handle book issue
  const handleSubmitIssue = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || selectedBookIds.length === 0) return;

    setIsSubmitting(true);
    setTimeout(() => {
      selectedBookIds.forEach(id => {
        onIssueBook(selectedStudentId, id, dueDateStr);
      });
      setIsSubmitting(false);
      setSuccessBanner(`${selectedBookIds.length} book(s) issued successfully to ${currentSelectedStudent?.name}!`);
      
      // reset states
      setSearchStudentInput("");
      setSelectedStudentId("");
      setSearchBookInput("");
      setSelectedBookIds([]);
      
      setTimeout(() => setSuccessBanner(null), 4000);
    }, 1200);
  };

  // Handle returns
  const handleProcessReturn = (recordId: string) => {
    onReturnBook(recordId);
    setSuccessBanner("Circulation record returned successfully. Inventory stock incremented.");
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Alert Banner popups */}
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
            Manage book check-outs and returns across the campus library network.
          </p>
        </div>

        {/* Tab switcher buttons under title */}
        <div className="flex border-b border-outline-variant select-none bg-none">
          <button
            onClick={() => setActiveTab("issue")}
            className={`px-6 py-3 font-body-md font-semibold transition-all border-b-2 cursor-pointer ${
              activeTab === "issue"
                ? "border-primary text-primary text-sm font-bold"
                : "border-transparent text-secondary hover:text-primary"
            }`}
          >
            Issue New Book
          </button>
          <button
            onClick={() => setActiveTab("returns")}
            className={`px-6 py-3 font-body-md font-semibold transition-all border-b-2 cursor-pointer ${
              activeTab === "returns"
                ? "border-primary text-primary text-sm font-bold"
                : "border-transparent text-secondary hover:text-primary"
            }`}
          >
            Manage Returns ({circulation.length})
          </button>
        </div>
      </div>

      {/* TABS CONTAINER CONTROLLER */}
      {activeTab === "issue" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Issue New Book Block Form (col-span-8) */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm">
            <h4 className="font-headline-sm text-primary font-bold mb-6">Transaction Details</h4>
            
            <form onSubmit={handleSubmitIssue} className="space-y-6 font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Find Student Input container */}
                <div className="space-y-2 relative">
                  <label className="font-label-caps text-secondary tracking-wider block">Student Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Enter ID or Name..."
                      value={searchStudentInput}
                      onChange={(e) => {
                        setSearchStudentInput(e.target.value);
                        if (selectedStudentId) setSelectedStudentId(""); // clear selected hook
                      }}
                      className="w-full pl-9 pr-3 py-2.5 bg-surface border border-outline-variant rounded text-sm focus:outline-none focus:border-primary"
                    />
                  </div>

                  {/* Suggestion Dropdown elements dynamically rendered */}
                  {filteredStudentsForSelect.length > 0 && !selectedStudentId && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-surface-container-lowest border border-outline-variant rounded shadow-lg z-20 divide-y divide-surface-container max-h-48 overflow-y-auto">
                      {filteredStudentsForSelect.map(st => (
                        <div
                          key={st.id}
                          onClick={() => {
                            setSelectedStudentId(st.id);
                            setSearchStudentInput(st.name);
                          }}
                          className="px-4 py-2.5 cursor-pointer hover:bg-surface-container/60 text-xs font-semibold text-primary flex justify-between items-center"
                        >
                          <span>{st.name} ({st.id})</span>
                          <span className="text-[10px] uppercase font-bold text-secondary">{st.department}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Active Selected Card Preview directly below input */}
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

                {/* Find Book Inventory Input container */}
                <div className="space-y-2 relative">
                  <label className="font-label-caps text-secondary tracking-wider block">Book Search</label>
                  <div className="flex gap-2 relative">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4" />
                      <input
                        type="text"
                        placeholder="Enter ISBN or Title..."
                        value={searchBookInput}
                        onChange={(e) => setSearchBookInput(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-surface border border-outline-variant rounded text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="relative w-1/3 min-w-[140px]">
                      <select
                        value={searchBookCategory}
                        onChange={(e) => setSearchBookCategory(e.target.value)}
                        className="w-full pl-3 pr-8 py-2.5 bg-surface border border-outline-variant rounded text-sm focus:outline-none focus:border-primary appearance-none truncate font-semibold text-primary"
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary pointer-events-none" />
                    </div>
                  </div>

                  {/* Suggestion Dropdown elements dynamically rendered */}
                  {filteredBooksForSelect.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-surface-container-lowest border border-outline-variant rounded shadow-lg z-20 divide-y divide-surface-container max-h-48 overflow-y-auto">
                      {filteredBooksForSelect.map(b => (
                        <div
                          key={b.id}
                          onClick={() => {
                            if (!selectedBookIds.includes(b.id)) {
                              setSelectedBookIds([...selectedBookIds, b.id]);
                            }
                            setSearchBookInput("");
                          }}
                          className="px-4 py-2.5 cursor-pointer hover:bg-surface-container/60 text-xs font-semibold text-primary flex justify-between items-center"
                        >
                          <span className="truncate max-w-[70%]">{b.title} ({b.id})</span>
                          <span className="text-[10px] uppercase font-bold text-secondary">Shelf: {b.shelf}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Active Selected Card Preview directly below input */}
                  {currentSelectedBooks.length > 0 ? (
                    <div className="space-y-2 mt-2">
                      {currentSelectedBooks.map(b => (
                        <div key={b.id} className="p-3.5 border border-tertiary-fixed bg-tertiary-fixed/10 rounded flex items-center gap-3">
                          <div className="w-8 h-10 bg-secondary-container rounded-[2px] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-on-secondary-container" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-primary text-xs leading-normal truncate">{b.title}</p>
                            <p className="text-[10px] text-secondary truncate">ISBN: {b.isbn} | Shelf: {b.shelf}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedBookIds(prev => prev.filter(id => id !== b.id))}
                            className="p-1.5 hover:bg-tertiary-fixed/30 rounded text-secondary hover:text-error transition-colors cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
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

              {/* Due Date details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="font-label-caps text-secondary tracking-wider block">Issue Date</label>
                  <input
                    type="date"
                    value={issueDateStr}
                    disabled
                    className="w-full p-2.5 bg-surface/60 border border-outline-variant rounded text-sm text-secondary font-semibold select-none cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-label-caps text-secondary tracking-wider block">Due Date (Default +15 Days)</label>
                  <input
                    type="date"
                    value={dueDateStr}
                    onChange={(e) => setDueDateStr(e.target.value)}
                    className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded text-sm text-primary font-semibold focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Bottom buttons actions */}
              <div className="pt-6 border-t border-outline-variant flex justify-end gap-3 select-none">
                <button
                  type="button"
                  onClick={() => {
                    setSearchStudentInput("");
                    setSelectedStudentId("");
                    setSearchBookInput("");
                    setSearchBookCategory("All Categories");
                    setSelectedBookIds([]);
                  }}
                  className="px-6 py-2.5 border border-outline-variant text-secondary font-semibold rounded hover:bg-surface-container/30 transition-all text-sm cursor-pointer"
                >
                  Clear Form
                </button>
                <button
                  type="submit"
                  disabled={!selectedStudentId || selectedBookIds.length === 0 || isSubmitting}
                  className="px-6 py-2.5 bg-primary text-white font-semibold rounded hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none transition-all text-sm flex items-center gap-2 cursor-pointer shadow-sm"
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
                </button>
              </div>
            </form>
          </div>

          {/* Quick stats right sidebar (col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-primary p-5 rounded text-white relative overflow-hidden select-none">
              <div className="flex justify-between items-start mb-3">
                <h5 className="font-label-caps text-white/80 tracking-widest font-bold">Daily Circulation</h5>
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <p className="font-headline-lg font-bold text-white leading-none">142</p>
              <p className="text-[10px] text-inverse-primary mt-1.5 font-medium">12% more than yesterday status</p>
            </div>

            {/* Recent issues */}
            <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded flex-grow">
              <h5 className="font-label-caps text-secondary tracking-widest font-bold mb-4">Recent Issues</h5>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-tertiary-fixed shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-primary truncate">Clean Code</p>
                    <p className="text-[10px] text-secondary">to Aman Gupta</p>
                  </div>
                  <span className="text-[10px] text-outline whitespace-nowrap">2m ago</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-tertiary-fixed shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-primary truncate">Operating Systems</p>
                    <p className="text-[10px] text-secondary">to Sara Khan</p>
                  </div>
                  <span className="text-[10px] text-outline whitespace-nowrap">15m ago</span>
                </div>

                <div className="flex items-center gap-3 opacity-60">
                  <div className="w-2 h-2 rounded-full bg-outline shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-primary truncate">Discrete Math</p>
                    <p className="text-[10px] text-secondary">to John Doe</p>
                  </div>
                  <span className="text-[10px] text-outline whitespace-nowrap">1h ago</span>
                </div>
              </div>

              {/* Golden atmospheric artwork box */}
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
        /* MANAGE RETURNS TAB list */
        <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
          
          {/* List Search Strip */}
          <div className="p-4 bg-surface-variant/40 border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-3 flex-1 items-center">
              <span className="text-[10px] uppercase font-bold text-error bg-error-container px-2.5 py-1 rounded-[2px] select-none">
                {circulation.filter(c => c.status === "OVERDUE").length} Overdue
              </span>
              <span className="text-[10px] uppercase font-bold text-on-tertiary-fixed-variant bg-tertiary-fixed/30 px-2.5 py-1 rounded-[2px] select-none">
                {circulation.filter(c => c.status === "ON TIME").length} On Time
              </span>

              <div className="relative flex-1 w-full min-w-[200px] max-w-sm md:ml-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search student, book title, or ID..."
                  value={returnSearch}
                  onChange={(e) => {
                    setReturnSearch(e.target.value);
                    setReturnsPage(1);
                  }}
                  className="w-full pl-9 pr-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded text-xs focus:outline-none focus:border-primary font-sans"
                />
              </div>
            </div>
          </div>

          {/* Checkout Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-variant/80 text-on-surface text-xs border-b-2 border-primary select-none h-10">
                  <th className="px-6 py-0 font-label-caps">Iss ID</th>
                  <th className="px-6 py-0 font-label-caps">Student</th>
                  <th className="px-6 py-0 font-label-caps">Book Title</th>
                  <th className="px-6 py-0 font-label-caps">Issue Date</th>
                  <th className="px-6 py-0 font-label-caps">Due Date</th>
                  <th className="px-6 py-0 font-label-caps">Status</th>
                  <th className="px-6 py-0 font-label-caps text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-table-data text-table-data">
                {returnRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center p-12 text-secondary font-medium text-xs">
                      No matching checkout records matched your query terms.
                    </td>
                  </tr>
                ) : (
                  returnRows.map((record) => (
                    <tr key={record.id} className="hover:bg-surface-container-low transition-colors h-10 group">
                      <td className="px-6 py-0 font-bold text-primary">{record.id}</td>
                      <td className="px-6 py-0 font-semibold text-on-surface">{record.studentName}</td>
                      <td className="px-6 py-0 italic text-secondary">{record.bookTitle}</td>
                      <td className="px-6 py-0 text-xs text-secondary">{record.issueDate}</td>
                      <td className="px-6 py-0 text-xs font-semibold text-on-surface">{record.dueDate}</td>
                      <td className="px-6 py-0">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                          record.status === "ON TIME"
                            ? "bg-tertiary-fixed/30 text-on-tertiary-fixed-variant border-tertiary-fixed"
                            : "bg-error-container text-error border-error-container"
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-6 py-0 text-right select-none">
                        <button
                          onClick={() => handleProcessReturn(record.id)}
                          className="bg-primary hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded active:scale-[0.97] md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer text-nowrap"
                        >
                          Process Return
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer list numbers pagination */}
          <div className="p-4 bg-surface-container-lowest border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
            <p className="text-secondary font-medium">
              Showing <span className="text-primary font-bold">{indexFirst + 1}</span> to{" "}
              <span className="text-primary font-bold">{Math.min(indexLast, totalReturnEntries)}</span> of{" "}
              <span className="text-primary font-bold">{totalReturnEntries}</span> checkouts
            </p>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                onClick={() => setReturnsPage(prev => Math.max(prev - 1, 1))}
                disabled={returnsPage === 1}
                className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="w-8 h-8 flex items-center justify-center rounded bg-primary text-white font-bold text-xs border border-primary">
                {returnsPage}
              </div>
              <button
                onClick={() => setReturnsPage(prev => Math.min(prev + 1, totalReturnPages))}
                disabled={returnsPage === totalReturnPages}
                className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
