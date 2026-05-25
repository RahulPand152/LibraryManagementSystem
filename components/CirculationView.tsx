/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent } from "react";
import { Book, Student, CirculationRecord } from "../types";
import { Search, ChevronDown, CheckCircle, TrendingUp, History, Clock, FileText, ChevronLeft, ChevronRight, User } from "lucide-react";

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
  const [selectedBookId, setSelectedBookId] = useState("");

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
    if (!searchBookInput) return [];
    return books.filter(b => 
      (b.title.toLowerCase().includes(searchBookInput.toLowerCase()) || 
      b.id.toLowerCase().includes(searchBookInput.toLowerCase())) &&
      b.status !== "Out of Stock"
    ).slice(0, 4);
  }, [books, searchBookInput]);

  // Selected entities details
  const currentSelectedStudent = students.find(s => s.id === selectedStudentId);
  const currentSelectedBook = books.find(b => b.id === selectedBookId);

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
    if (!selectedStudentId || !selectedBookId) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onIssueBook(selectedStudentId, selectedBookId, dueDateStr);
      setIsSubmitting(false);
      setSuccessBanner(`Book catalog entry issued successfully to ${currentSelectedStudent?.name}!`);
      
      // reset states
      setSearchStudentInput("");
      setSelectedStudentId("");
      setSearchBookInput("");
      setSelectedBookId("");
      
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
        <div className="bg-academic-navy text-white px-4 py-3 rounded-md shadow-md border border-white/20 flex items-center gap-3 font-sans text-sm font-semibold relative animate-pulse">
          <CheckCircle className="w-5 h-5 text-[#91f8b8]" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="font-headline-lg tracking-tight text-academic-navy">Circulation Control</h3>
          <p className="font-body-md text-[#545f72] mt-1">
            Manage book check-outs and returns across the campus library network.
          </p>
        </div>

        {/* Tab switcher buttons under title */}
        <div className="flex border-b border-academic-border select-none bg-none">
          <button
            onClick={() => setActiveTab("issue")}
            className={`px-6 py-3 font-body-md font-semibold transition-all border-b-2 cursor-pointer ${
              activeTab === "issue"
                ? "border-academic-navy text-academic-navy text-sm font-bold"
                : "border-transparent text-[#545f72] hover:text-academic-navy"
            }`}
          >
            Issue New Book
          </button>
          <button
            onClick={() => setActiveTab("returns")}
            className={`px-6 py-3 font-body-md font-semibold transition-all border-b-2 cursor-pointer ${
              activeTab === "returns"
                ? "border-academic-navy text-academic-navy text-sm font-bold"
                : "border-transparent text-[#545f72] hover:text-academic-navy"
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
          <div className="lg:col-span-8 bg-white border border-academic-border p-6 rounded-[4px] shadow-sm">
            <h4 className="font-headline-sm text-academic-navy font-bold mb-6">Transaction Details</h4>
            
            <form onSubmit={handleSubmitIssue} className="space-y-6 font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Find Student Input container */}
                <div className="space-y-2 relative">
                  <label className="font-label-sm text-[#545f72] uppercase tracking-wider block">Student Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#545f72] w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Enter ID or Name..."
                      value={searchStudentInput}
                      onChange={(e) => {
                        setSearchStudentInput(e.target.value);
                        if (selectedStudentId) setSelectedStudentId(""); // clear selected hook
                      }}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#f7f9fb] border border-academic-border rounded-sm text-sm focus:outline-none focus:border-academic-navy"
                    />
                  </div>

                  {/* Suggestion Dropdown elements dynamically rendered */}
                  {filteredStudentsForSelect.length > 0 && !selectedStudentId && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-academic-border rounded-sm shadow-lg z-20 divide-y divide-[#eceef0] max-h-48 overflow-y-auto">
                      {filteredStudentsForSelect.map(st => (
                        <div
                          key={st.id}
                          onClick={() => {
                            setSelectedStudentId(st.id);
                            setSearchStudentInput(st.name);
                          }}
                          className="px-4 py-2.5 cursor-pointer hover:bg-[#eceef0]/60 text-xs font-semibold text-academic-navy flex justify-between items-center"
                        >
                          <span>{st.name} ({st.id})</span>
                          <span className="text-[10px] uppercase font-bold text-[#545f72]">{st.department}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Active Selected Card Preview directly below input */}
                  {currentSelectedStudent ? (
                    <div className="p-3.5 border border-[#91f8b8] bg-[#91f8b8]/10 rounded-sm flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#d5e3fc] text-[#131b2e] flex items-center justify-center font-bold text-xs select-none">
                        {currentSelectedStudent.initials}
                      </div>
                      <div>
                        <p className="font-semibold text-academic-navy text-xs leading-normal">{currentSelectedStudent.name}</p>
                        <p className="text-[10px] text-[#545f72]">Student ID: {currentSelectedStudent.id} | {currentSelectedStudent.department}</p>
                      </div>
                      <CheckCircle className="w-4 h-4 text-[#00522f] ml-auto shrink-0" />
                    </div>
                  ) : (
                    <div className="p-3 text-center border border-dashed border-academic-border text-xs text-[#545f72] font-semibold bg-[#f7f9fb] select-none">
                      No student selected. Enter text to find registered users.
                    </div>
                  )}
                </div>

                {/* Find Book Inventory Input container */}
                <div className="space-y-2 relative">
                  <label className="font-label-sm text-[#545f72] uppercase tracking-wider block">Book Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#545f72] w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Enter ISBN or Title..."
                      value={searchBookInput}
                      onChange={(e) => {
                        setSearchBookInput(e.target.value);
                        if (selectedBookId) setSelectedBookId(""); // clear selected hook
                      }}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#f7f9fb] border border-academic-border rounded-sm text-sm focus:outline-none focus:border-academic-navy"
                    />
                  </div>

                  {/* Suggestion Dropdown elements dynamically rendered */}
                  {filteredBooksForSelect.length > 0 && !selectedBookId && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-academic-border rounded-sm shadow-lg z-20 divide-y divide-[#eceef0] max-h-48 overflow-y-auto">
                      {filteredBooksForSelect.map(b => (
                        <div
                          key={b.id}
                          onClick={() => {
                            setSelectedBookId(b.id);
                            setSearchBookInput(b.title);
                          }}
                          className="px-4 py-2.5 cursor-pointer hover:bg-[#eceef0]/60 text-xs font-semibold text-academic-navy flex justify-between items-center"
                        >
                          <span className="truncate max-w-[70%]">{b.title} ({b.id})</span>
                          <span className="text-[10px] uppercase font-bold text-[#545f72]">Shelf: {b.shelf}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Active Selected Card Preview directly below input */}
                  {currentSelectedBook ? (
                    <div className="p-3.5 border border-[#91f8b8] bg-[#91f8b8]/10 rounded-sm flex items-center gap-3">
                      <div className="w-8 h-10 bg-secondary-container rounded-[2px] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#111c2c]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-academic-navy text-xs leading-normal truncate">{currentSelectedBook.title}</p>
                        <p className="text-[10px] text-[#545f72] truncate">ISBN: {currentSelectedBook.isbn} | Shelf: {currentSelectedBook.shelf}</p>
                      </div>
                      <CheckCircle className="w-4 h-4 text-[#00522f] ml-auto shrink-0" />
                    </div>
                  ) : (
                    <div className="p-3 text-center border border-dashed border-academic-border text-xs text-[#545f72] font-semibold bg-[#f7f9fb] select-none">
                      No book catalog entry selected. Enter text to find available books.
                    </div>
                  )}
                </div>

              </div>

              {/* Due Date details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="font-label-sm text-[#545f72] uppercase tracking-wider block">Issue Date</label>
                  <input
                    type="date"
                    value={issueDateStr}
                    disabled
                    className="w-full p-2.5 bg-[#f7f9fb]/60 border border-academic-border rounded-sm text-sm text-[#545f72] font-semibold select-none cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-label-sm text-[#545f72] uppercase tracking-wider block">Due Date (Default +15 Days)</label>
                  <input
                    type="date"
                    value={dueDateStr}
                    onChange={(e) => setDueDateStr(e.target.value)}
                    className="w-full p-2.5 bg-[#ffffff] border border-academic-border rounded-sm text-sm text-academic-navy font-semibold focus:outline-none focus:border-academic-navy"
                  />
                </div>
              </div>

              {/* Bottom buttons actions */}
              <div className="pt-6 border-t border-academic-border flex justify-end gap-3 select-none">
                <button
                  type="button"
                  onClick={() => {
                    setSearchStudentInput("");
                    setSelectedStudentId("");
                    setSearchBookInput("");
                    setSelectedBookId("");
                  }}
                  className="px-6 py-2.5 border border-academic-border text-[#545f72] font-semibold rounded-sm hover:bg-[#eceef0]/30 transition-all text-sm cursor-pointer"
                >
                  Clear Form
                </button>
                <button
                  type="submit"
                  disabled={!selectedStudentId || !selectedBookId || isSubmitting}
                  className="px-6 py-2.5 bg-[#131b2e] text-white font-semibold rounded-sm hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none transition-all text-sm flex items-center gap-2 cursor-pointer shadow-sm"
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
            <div className="bg-academic-navy p-5 rounded-[4px] text-white relative overflow-hidden select-none">
              <div className="flex justify-between items-start mb-3">
                <h5 className="font-label-sm text-white/80 uppercase tracking-widest font-bold">Daily Circulation</h5>
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <p className="font-headline-lg font-bold text-white leading-none">142</p>
              <p className="text-[10px] text-[#adc7f7] mt-1.5 font-medium">12% more than yesterday status</p>
            </div>

            {/* Recent issues */}
            <div className="bg-white border border-academic-border p-5 rounded-[4px] flex-grow">
              <h5 className="font-label-sm text-[#545f72] uppercase tracking-widest font-bold mb-4">Recent Issues</h5>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#91f8b8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-academic-navy truncate">Clean Code</p>
                    <p className="text-[10px] text-[#545f72]">to Aman Gupta</p>
                  </div>
                  <span className="text-[10px] text-[#7c839b] whitespace-nowrap">2m ago</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#91f8b8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-academic-navy truncate">Operating Systems</p>
                    <p className="text-[10px] text-[#545f72]">to Sara Khan</p>
                  </div>
                  <span className="text-[10px] text-[#7c839b] whitespace-nowrap">15m ago</span>
                </div>

                <div className="flex items-center gap-3 opacity-60">
                  <div className="w-2 h-2 rounded-full bg-[#7c839b] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-academic-navy truncate">Discrete Math</p>
                    <p className="text-[10px] text-[#545f72]">to John Doe</p>
                  </div>
                  <span className="text-[10px] text-[#7c839b] whitespace-nowrap">1h ago</span>
                </div>
              </div>

              {/* Golden atmospheric artwork box */}
              <div className="mt-6 relative h-28 rounded-sm overflow-hidden border border-academic-border">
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
        <div className="bg-white border border-academic-border rounded-[4px] overflow-hidden">
          
          {/* List Search Strip */}
          <div className="p-4 bg-[#f2f4f6]/40 border-b border-academic-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-3 flex-1 items-center select-none">
              <span className="text-[10px] uppercase font-bold text-[#93000a] bg-[#ffdad6] px-2.5 py-1 rounded-[2px]">
                {circulation.filter(c => c.status === "OVERDUE").length} Overdue
              </span>
              <span className="text-[10px] uppercase font-bold text-[#00522f] bg-[#e6fffa] px-2.5 py-1 rounded-[2px]">
                {circulation.filter(c => c.status === "ON TIME").length} On Time
              </span>

              <div className="relative w-full max-w-sm md:ml-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#545f72] w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search student, book title, or ID..."
                  value={returnSearch}
                  onChange={(e) => {
                    setReturnSearch(e.target.value);
                    setReturnsPage(1);
                  }}
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-academic-border rounded-sm text-xs focus:outline-none focus:border-academic-navy font-sans"
                />
              </div>
            </div>
          </div>

          {/* Checkout Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f2f4f6]/80 text-[#191c1e] text-xs border-b-2 border-academic-navy select-none">
                  <th className="px-6 py-3 font-label-sm uppercase">Iss ID</th>
                  <th className="px-6 py-3 font-label-sm uppercase">Student</th>
                  <th className="px-6 py-3 font-label-sm uppercase">Book Title</th>
                  <th className="px-6 py-3 font-label-sm uppercase">Issue Date</th>
                  <th className="px-6 py-3 font-label-sm uppercase">Due Date</th>
                  <th className="px-6 py-3 font-label-sm uppercase">Status</th>
                  <th className="px-6 py-3 font-label-sm uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceef0] text-sm font-sans">
                {returnRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center p-12 text-[#545f72] font-medium text-xs">
                      No matching checkout records matched your query terms.
                    </td>
                  </tr>
                ) : (
                  returnRows.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-100/50 transition-colors h-11 group">
                      <td className="px-6 py-2 font-bold text-academic-navy">{record.id}</td>
                      <td className="px-6 py-2 font-semibold text-[#191c1e]">{record.studentName}</td>
                      <td className="px-6 py-2 italic text-[#545f72]">{record.bookTitle}</td>
                      <td className="px-6 py-2 text-xs text-[#545f72]">{record.issueDate}</td>
                      <td className="px-6 py-2 text-xs font-semibold text-[#191c1e]">{record.dueDate}</td>
                      <td className="px-6 py-2">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                          record.status === "ON TIME"
                            ? "bg-[#e6fffa] text-[#006b5f] border-[#b2f5ea]"
                            : "bg-[#fff5f5] text-[#c53030] border-[#fed7d7]"
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-6 py-2 text-right select-none">
                        <button
                          onClick={() => handleProcessReturn(record.id)}
                          className="bg-academic-navy hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-sm active:scale-[0.97] md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer text-nowrap"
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
          <div className="p-4 bg-white border-t border-academic-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
            <p className="text-[#545f72] font-medium">
              Showing <span className="text-academic-navy font-bold">{indexFirst + 1}</span> to{" "}
              <span className="text-academic-navy font-bold">{Math.min(indexLast, totalReturnEntries)}</span> of{" "}
              <span className="text-academic-navy font-bold">{totalReturnEntries}</span> checkouts
            </p>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                onClick={() => setReturnsPage(prev => Math.max(prev - 1, 1))}
                disabled={returnsPage === 1}
                className="w-8 h-8 flex items-center justify-center border border-academic-border rounded-sm text-[#545f72] hover:bg-[#eceef0]/40 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="w-8 h-8 flex items-center justify-center rounded-sm bg-[#131b2e] text-white font-bold text-xs border border-[#131b2e]">
                {returnsPage}
              </div>
              <button
                onClick={() => setReturnsPage(prev => Math.min(prev + 1, totalReturnPages))}
                disabled={returnsPage === totalReturnPages}
                className="w-8 h-8 flex items-center justify-center border border-academic-border rounded-sm text-[#545f72] hover:bg-[#eceef0]/40 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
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
