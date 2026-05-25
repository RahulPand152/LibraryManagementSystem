"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { DashboardView } from "@/components/DashboardView";
import { InventoryView } from "@/components/InventoryView";
import { StudentsView } from "@/components/StudentsView";
import { CirculationView } from "@/components/CirculationView";
import { AddBookModal } from "@/components/AddBookModal";
import { AddStudentModal } from "@/components/AddStudentModal";
import { BookDetailsModal } from "@/components/BookDetailsModal";
import { IssuedBooksModal } from "@/components/IssuedBooksModal";
import { Book, Student, CirculationRecord, ActivityLog, ViewType } from "@/types";
import { INITIAL_BOOKS, INITIAL_STUDENTS, INITIAL_CIRCULATION, INITIAL_ACTIVITY } from "@/data";

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>("dashboard");
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [circulation, setCirculation] = useState<CirculationRecord[]>(INITIAL_CIRCULATION);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(INITIAL_ACTIVITY);

  // Modal States
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<Book | null>(null);
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(null);
  const [selectedStudentForIssues, setSelectedStudentForIssues] = useState<Student | null>(null);

  // Actions
  const handleSaveBook = (bookData: Partial<Book>) => {
    if (selectedBookForEdit) {
      setBooks(prev => prev.map(b => b.id === bookData.id ? { ...b, ...bookData } as Book : b));
      addActivityLog("book_add", "Book Updated", `Updated ${bookData.title}`);
    } else {
      const newBook: Book = {
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        ...(bookData as Omit<Book, "id">)
      };
      setBooks(prev => [...prev, newBook]);
      addActivityLog("book_add", "Book Added", `Added ${newBook.title}`);
    }
    setIsAddBookOpen(false);
    setSelectedBookForEdit(null);
  };

  const handleDeleteBook = (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    setBooks(prev => prev.filter(b => b.id !== bookId));
    if (book) addActivityLog("book_add", "Book Deleted", `Deleted ${book.title}`);
    setSelectedBookForDetails(null);
  };

  const handleSaveStudent = (studentData: Partial<Student>) => {
    setStudents(prev => [...prev, studentData as Student]);
    addActivityLog("student_add", "New Student Added", `${studentData.name}`);
    setIsAddStudentOpen(false);
  };

  const handleIssueBook = (studentId: string, bookId: string, dueDate: string) => {
    const student = students.find(s => s.id === studentId);
    const book = books.find(b => b.id === bookId);
    
    if (student && book) {
      const newRecord: CirculationRecord = {
        id: `ISS-2026-${Math.floor(100 + Math.random() * 900)}`,
        studentId,
        studentName: student.name,
        bookId,
        bookTitle: book.title,
        issueDate: "2026-05-25",
        dueDate,
        status: "ON TIME",
        daysRemaining: 15
      };
      
      setCirculation(prev => [newRecord, ...prev]);
      
      setBooks(prev => prev.map(b => 
        b.id === bookId 
          ? { ...b, quantity: Math.max(0, b.quantity - 1), status: b.quantity - 1 <= 0 ? "Out of Stock" : "Available" } 
          : b
      ));

      addActivityLog("issue", "Book Issued", `${book.title} to ${student.name}`);
    }
  };

  const handleReturnBook = (recordId: string) => {
    const record = circulation.find(r => r.id === recordId);
    if (record) {
      setCirculation(prev => prev.filter(r => r.id !== recordId));
      setBooks(prev => prev.map(b => 
        b.id === record.bookId 
          ? { ...b, quantity: b.quantity + 1, status: "Available" } 
          : b
      ));
      addActivityLog("return", "Book Returned", `${record.bookTitle} by ${record.studentName}`);
    }
  };

  const handleSendReminder = (recordId: string) => {
    console.log(`Sending reminder for record ${recordId}`);
    // Simulated API call
  };

  const addActivityLog = (type: ActivityLog["type"], title: string, description: string) => {
    const newLog: ActivityLog = {
      id: `LOG-${Math.floor(100 + Math.random() * 900)}`,
      type,
      title,
      description,
      timestamp: new Date().toLocaleString("en-US", { 
        day: "2-digit", month: "short", year: "numeric", 
        hour: "2-digit", minute: "2-digit", hour12: false 
      }).replace(",", "")
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 9)]); // Keep last 10
  };

  return (
    <div className="flex h-screen bg-surface-container-lowest font-sans text-on-background">
      <Sidebar 
        currentView={currentView}
        onViewChange={setCurrentView}
        onOpenAddBook={() => setIsAddBookOpen(true)}
        onOpenAddStudent={() => setIsAddStudentOpen(true)}
      />

      <main className="flex-1 ml-64 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto min-h-full">
          {currentView === "dashboard" && (
            <DashboardView
              books={books}
              students={students}
              circulation={circulation}
              activityLogs={activityLogs}
              onNavigateToView={setCurrentView}
              onOpenAddBook={() => setIsAddBookOpen(true)}
              onOpenAddStudent={() => setIsAddStudentOpen(true)}
              onSendReminder={handleSendReminder}
            />
          )}

          {currentView === "books" && (
            <InventoryView
              books={books}
              onOpenAddBook={() => setIsAddBookOpen(true)}
              onSelectBook={setSelectedBookForDetails}
              onOpenEditBook={(book) => {
                setSelectedBookForEdit(book);
                setIsAddBookOpen(true);
              }}
            />
          )}

          {currentView === "users" && (
            <StudentsView
              students={students}
              circulation={circulation}
              onOpenAddStudent={() => setIsAddStudentOpen(true)}
              onViewIssuedBooks={setSelectedStudentForIssues}
            />
          )}

          {currentView === "circulation" && (
            <CirculationView
              books={books}
              students={students}
              circulation={circulation}
              onIssueBook={handleIssueBook}
              onReturnBook={handleReturnBook}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      {isAddBookOpen && (
        <AddBookModal
          bookToEdit={selectedBookForEdit}
          onClose={() => {
            setIsAddBookOpen(false);
            setSelectedBookForEdit(null);
          }}
          onSaveBook={handleSaveBook}
        />
      )}

      {isAddStudentOpen && (
        <AddStudentModal
          onClose={() => setIsAddStudentOpen(false)}
          onSaveStudent={handleSaveStudent}
        />
      )}

      {selectedBookForDetails && (
        <BookDetailsModal
          book={selectedBookForDetails}
          onClose={() => setSelectedBookForDetails(null)}
          onDeleteBook={handleDeleteBook}
          onEditBook={(book) => {
            setSelectedBookForDetails(null);
            setSelectedBookForEdit(book);
            setIsAddBookOpen(true);
          }}
        />
      )}

      {selectedStudentForIssues && (
        <IssuedBooksModal
          student={selectedStudentForIssues}
          circulation={circulation}
          onClose={() => setSelectedStudentForIssues(null)}
          onReturnBook={handleReturnBook}
        />
      )}
    </div>
  );
}
