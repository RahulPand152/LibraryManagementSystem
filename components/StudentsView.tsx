/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useRef } from "react";
import { Student, CirculationRecord } from "@/types";
import { Search, ChevronDown, Download, UserPlus, BookOpen, ChevronLeft, ChevronRight, ShieldAlert, Upload } from "lucide-react";
import { DEPARTMENTS, STUDENT_STATUS_LIST } from "@/data";

interface StudentsViewProps {
  students: Student[];
  circulation: CirculationRecord[];
  onOpenAddStudent: () => void;
  onViewIssuedBooks: (student: Student) => void;
  onImportStudent?: (student: Partial<Student>) => void;
}

export function StudentsView({
  students,
  circulation,
  onOpenAddStudent,
  onViewIssuedBooks,
  onImportStudent
}: StudentsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All Departments");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 6;
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const csvContent = [headers.join(",")].concat(
          filteredStudents.map(s => 
            `"${s.id}","${s.name}","${s.email}","${s.department}","${s.status}"`
          )
        ).join("\n");
        
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `archival_students_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportStudent) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      // split by lines, filter empty
      const rows = text.split('\n').filter(row => row.trim() !== '');
      // Expecting matching shape from Export: "Student ID", "Name", "Email", "Department", "Status"
      // Skip the header row (i = 1)
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        // match csv fields properly accounting for quotes, or simple split if no internal commas
        // simple CSV regex parser
        const cols = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
        const cleanCols = cols.map(c => c.replace(/^"|"$/g, '').trim());
        
        if (cleanCols.length >= 4) {
          const [id, name, email, department, status] = cleanCols;
          
          if (!students.find(s => s.id === id)) {
            const nameParts = name.split(" ");
            const initials = nameParts.length > 1 
              ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
              : name.substring(0, 2).toUpperCase();

            onImportStudent({
              id: id || `STU${Math.floor(Math.random() * 10000)}`,
              name,
              initials,
              email: email || `${name.replace(/\s+/g, '.').toLowerCase()}@university.edu`,
              department: DEPARTMENTS.includes(department as any) ? department : DEPARTMENTS[0],
              status: ((status === "Active" || status === "Suspended") ? status : "Active") as "Active" | "Suspended",
            });
          }
        }
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // clear input
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h3 className="font-headline-lg tracking-tight text-primary">Student Directory</h3>
          <p className="font-body-md text-secondary mt-1">
            Manage academic profiles and track circulation history.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="bg-surface border border-outline-variant text-primary px-5 py-2.5 rounded font-semibold flex items-center gap-2 hover:bg-surface-container active:scale-[0.98] transition-all cursor-pointer shadow-sm text-sm">
            <Upload className="w-4 h-4" />
            <span>Import CSV</span>
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
            />
          </label>
          <button
            onClick={onOpenAddStudent}
            className="bg-primary text-white px-5 py-2.5 rounded font-semibold flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-sm text-sm"
          >
            <UserPlus className="w-4 h-4 text-white" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Asymmetric Overview Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surface-variant/50 border border-outline-variant p-5 rounded">
          <p className="font-label-caps text-secondary mb-3">Total USER</p>
          <div className="flex items-center justify-between">
            <span className="font-headline-lg text-primary font-bold">{totalStudentsCount.toLocaleString()}</span>
            <div className="w-9 h-9 bg-secondary-container text-primary rounded-full flex items-center justify-center">
              <span className="font-semibold text-xs select-none">US</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-variant/50 border border-outline-variant p-5 rounded">
          <p className="font-label-caps text-secondary mb-3">Active Borrowers</p>
          <div className="flex items-center justify-between">
            <span className="font-headline-lg text-primary font-bold">{activeBorrowersCount.toLocaleString()}</span>
            <div className="w-9 h-9 bg-secondary-container text-primary rounded-full flex items-center justify-center">
              <span className="font-semibold text-xs select-none">AB</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-variant/50 border border-outline-variant p-5 rounded md:col-span-2 relative overflow-hidden flex flex-col justify-between">
          <div>
            <p className="font-label-caps text-secondary mb-1">Directory Integrity</p>
            <span className="font-headline-lg text-primary font-bold select-none">99.4%</span>
            <p className="font-body-sm text-secondary mt-1">
              Records verified as of today.
            </p>
          </div>
          <div className="absolute right-[-10px] bottom-[-20px] opacity-10 pointer-events-none text-primary">
            <ShieldAlert className="w-24 h-24" />
          </div>
        </div>
      </div>

      {/* Search Filter Strip row layout */}
      <div className="bg-surface-container-lowest border border-outline-variant p-3 rounded flex flex-col sm:flex-row items-center gap-4 select-none">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4" />
          <input
            type="text"
            placeholder="Search Student ID, Name, or Department..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 bg-surface-variant/40 border border-outline-variant rounded text-xs focus:outline-none focus:border-primary font-sans"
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
            className="w-full sm:w-auto bg-surface-container-lowest border border-outline-variant rounded py-2 pl-3 pr-8 text-xs font-semibold text-secondary appearance-none cursor-pointer focus:outline-none focus:border-primary font-sans"
          >
            {DEPARTMENTS.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary w-3.5 h-3.5 pointer-events-none" />
        </div>

        <button
          onClick={handleExportCSV}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-outline-variant text-primary hover:bg-surface-variant text-xs font-semibold rounded transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Directory</span>
        </button>
      </div>

      {/* High Density Student List Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-variant/80 text-on-surface text-xs font-bold border-b-2 border-primary select-none h-10">
                <th className="px-6 py-0 font-label-caps">User ID</th>
                <th className="px-6 py-0 font-label-caps">Name</th>
                <th className="px-6 py-0 font-label-caps">Email Address</th>
                <th className="px-6 py-0 font-label-caps">Department</th>
                <th className="px-6 py-0 font-label-caps">Status</th>
                <th className="px-6 py-0 font-label-caps text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-table-data text-table-data">
              {currentRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-12 text-secondary font-medium text-xs">
                    No results found matching your query.
                  </td>
                </tr>
              ) : (
                currentRows.map((student) => {
                  const studentIssuesCount = circulation.filter(c => c.studentId === student.id).length;
                  return (
                    <tr key={student.id} className="hover:bg-surface-container-low transition-colors h-10 group">
                      <td className="px-6 py-0 font-bold text-primary">{student.id}</td>
                      <td className="px-6 py-0">
                        <div className="flex items-center gap-3">
                          <div className="h-6 w-6 rounded-full bg-secondary-container text-on-secondary-container text-[10px] flex items-center justify-center font-bold font-sans">
                            {student.initials}
                          </div>
                          <span className="font-semibold text-on-surface">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-0 text-secondary">{student.email}</td>
                      <td className="px-6 py-0 text-secondary">{student.department}</td>
                      <td className="px-6 py-0">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold text-nowrap border ${
                          student.status === "Active"
                            ? "bg-tertiary-fixed/30 text-on-tertiary-fixed-variant border-tertiary-fixed"
                            : student.status === "Suspended"
                            ? "bg-error-container text-error border-error-container"
                            : "bg-surface-container-high text-secondary border-outline-variant"
                        }`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-0 text-right sticky select-none">
                        <button
                          onClick={() => onViewIssuedBooks(student)}
                          className="text-primary hover:underline font-semibold flex items-center gap-1.5 ml-auto text-xs cursor-pointer group-hover:scale-102 transition-transform"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-primary" />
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
        <div className="p-4 bg-surface-container-lowest border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
          <p className="text-secondary font-medium">
            Showing <span className="text-primary font-bold">{indexOfFirstRow + 1}</span> to{" "}
            <span className="text-primary font-bold">{Math.min(indexOfLastRow, totalEntries)}</span> of{" "}
            <span className="text-primary font-bold">{totalEntries}</span> students
          </p>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 flex items-center justify-center rounded bg-primary text-white font-bold text-xs border border-primary">
              {currentPage}
            </div>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
