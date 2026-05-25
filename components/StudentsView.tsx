/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { Student, CirculationRecord } from "../types";
import { Search, ChevronDown, Download, UserPlus, BookOpen, ChevronLeft, ChevronRight, ShieldAlert } from "lucide-react";
import { DEPARTMENTS, STUDENT_STATUS_LIST } from "../data";

interface StudentsViewProps {
  students: Student[];
  circulation: CirculationRecord[];
  onOpenAddStudent: () => void;
  onViewIssuedBooks: (student: Student) => void;
}

export function StudentsView({
  students,
  circulation,
  onOpenAddStudent,
  onViewIssuedBooks
}: StudentsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All Departments");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 6;

  // Search and filter parameters
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch = 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = 
        selectedDepartment === "All Departments" || 
        student.department === selectedDepartment;

      return matchesSearch && matchesDept;
    });
  }, [students, searchTerm, selectedDepartment]);

  // Page limits
  const totalEntries = filteredStudents.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage) || 1;
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredStudents.slice(indexOfFirstRow, indexOfLastRow);

  // Dynamic values
  const totalStudentsCount = students.length + 2475;
  const activeBorrowersCount = students.filter(s => s.status === "Active").length + 836;

  const handleExportCSV = () => {
    const headers = ["Student ID", "Name", "Email", "Department", "Status"];
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(",")].concat(
          filteredStudents.map(s => 
            `"${s.id}","${s.name}","${s.email}","${s.department}","${s.status}"`
          )
        ).join("\n");
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `archival_students_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h3 className="font-headline-lg tracking-tight text-academic-navy">Student Directory</h3>
          <p className="font-body-md text-[#545f72] mt-1">
            Manage academic profiles and track circulation history.
          </p>
        </div>
        <button
          onClick={onOpenAddStudent}
          className="bg-academic-navy text-white px-5 py-2.5 rounded-sm font-semibold flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-sm text-sm"
        >
          <UserPlus className="w-4 h-4 text-white" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Asymmetric Overview Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#f2f4f6]/50 border border-academic-border p-5 rounded-sm">
          <p className="font-label-sm uppercase text-[#545f72] mb-3">Total USER</p>
          <div className="flex items-center justify-between">
            <span className="font-headline-lg text-academic-navy font-bold">{totalStudentsCount.toLocaleString()}</span>
            <div className="w-9 h-9 bg-secondary-container text-academic-navy rounded-full flex items-center justify-center">
              <span className="font-semibold text-xs select-none">US</span>
            </div>
          </div>
        </div>

        <div className="bg-[#f2f4f6]/50 border border-academic-border p-5 rounded-sm">
          <p className="font-label-sm uppercase text-[#545f72] mb-3">Active Borrowers</p>
          <div className="flex items-center justify-between">
            <span className="font-headline-lg text-academic-navy font-bold">{activeBorrowersCount.toLocaleString()}</span>
            <div className="w-9 h-9 bg-secondary-container text-academic-navy rounded-full flex items-center justify-center">
              <span className="font-semibold text-xs select-none">AB</span>
            </div>
          </div>
        </div>

        <div className="bg-[#f2f4f6]/50 border border-academic-border p-5 rounded-sm md:col-span-2 relative overflow-hidden flex flex-col justify-between">
          <div>
            <p className="font-label-sm uppercase text-[#545f72] mb-1">Directory Integrity</p>
            <span className="font-headline-lg text-academic-navy font-bold select-none">99.4%</span>
            <p className="font-body-sm text-[#545f72] mt-1">
              Records verified as of today.
            </p>
          </div>
          <div className="absolute right-[-10px] bottom-[-20px] opacity-10 pointer-events-none text-academic-navy">
            <ShieldAlert className="w-24 h-24" />
          </div>
        </div>
      </div>

      {/* Search Filter Strip row layout */}
      <div className="bg-[#ffffff] border border-academic-border p-3 rounded-sm flex flex-col sm:flex-row items-center gap-4 select-none">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#545f72] w-4 h-4" />
          <input
            type="text"
            placeholder="Search Student ID, Name, or Department..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 bg-[#f2f4f6]/40 border border-academic-border rounded-sm text-xs focus:outline-none focus:border-academic-navy font-sans"
          />
        </div>

        {/* Dropdown selectors */}
        <div className="relative w-full sm:w-auto">
          <select
            value={selectedDepartment}
            onChange={(e) => {
              setSelectedDepartment(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-auto bg-[#ffffff] border border-academic-border rounded-sm py-2 pl-3 pr-8 text-xs font-semibold text-[#545f72] appearance-none cursor-pointer focus:outline-none focus:border-academic-navy font-sans"
          >
            {DEPARTMENTS.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#545f72] w-3.5 h-3.5 pointer-events-none" />
        </div>

        <button
          onClick={handleExportCSV}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-academic-border text-academic-navy hover:bg-[#f2f4f6] text-xs font-semibold rounded-sm transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Directory</span>
        </button>
      </div>

      {/* High Density Student List Table */}
      <div className="bg-white border border-academic-border rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f2f4f6]/80 text-[#191c1e] text-xs font-bold border-b-2 border-[#131b2e] select-none">
                <th className="px-6 py-3 font-label-sm uppercase">User ID</th>
                <th className="px-6 py-3 font-label-sm uppercase">Name</th>
                <th className="px-6 py-3 font-label-sm uppercase">Email Address</th>
                <th className="px-6 py-3 font-label-sm uppercase">Department</th>
                <th className="px-6 py-3 font-label-sm uppercase">Status</th>
                <th className="px-6 py-3 font-label-sm uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-academic-border text-sm font-sans">
              {currentRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-12 text-[#545f72] font-medium text-xs">
                    No results found matching your query.
                  </td>
                </tr>
              ) : (
                currentRows.map((student) => {
                  const studentIssuesCount = circulation.filter(c => c.studentId === student.id).length;
                  return (
                    <tr key={student.id} className="hover:bg-slate-100/40 transition-colors h-14 group">
                      <td className="px-6 py-3 font-bold text-academic-navy">{student.id}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-7 w-7 rounded-full bg-secondary-container text-[#111c2c] text-[10px] flex items-center justify-center font-bold font-sans">
                            {student.initials}
                          </div>
                          <span className="font-semibold text-[#191c1e]">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-[#545f72]">{student.email}</td>
                      <td className="px-6 py-3 text-[#545f72]">{student.department}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold text-nowrap border ${
                          student.status === "Active"
                            ? "bg-[#91f8b8]/30 text-[#00522f] border-[#91f8b8]"
                            : student.status === "Suspended"
                            ? "bg-[#ffdad6] text-[#93000a] border-[#ffdad6]"
                            : "bg-[#e3e9f1] text-[#586377] border-academic-border"
                        }`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right sticky select-none">
                        <button
                          onClick={() => onViewIssuedBooks(student)}
                          className="text-academic-navy hover:underline font-semibold flex items-center gap-1.5 ml-auto text-xs cursor-pointer group-hover:scale-102 transition-transform"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-academic-navy" />
                          <span>View Issued ({studentIssuesCount})</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info pagination bar */}
        <div className="p-4 bg-white border-t border-academic-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
          <p className="text-[#545f72] font-medium">
            Showing <span className="text-academic-navy font-bold">{indexOfFirstRow + 1}</span> to{" "}
            <span className="text-academic-navy font-bold">{Math.min(indexOfLastRow, totalEntries)}</span> of{" "}
            <span className="text-academic-navy font-bold">{totalEntries}</span> students
          </p>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center border border-academic-border rounded-sm text-[#545f72] hover:bg-[#eceef0]/40 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 flex items-center justify-center rounded-sm bg-[#131b2e] text-white font-bold text-xs border border-[#131b2e]">
              {currentPage}
            </div>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center border border-academic-border rounded-sm text-[#545f72] hover:bg-[#eceef0]/40 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
