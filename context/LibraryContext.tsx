"use client";

import React, { createContext, useContext, useState } from "react";
import { Book, Student, CirculationRecord, ActivityLog } from "@/types";
import { INITIAL_BOOKS, INITIAL_STUDENTS, INITIAL_CIRCULATION, INITIAL_ACTIVITY } from "@/data";

interface LibraryContextType {
  books: Book[];
  students: Student[];
  circulation: CirculationRecord[];
  activityLogs: ActivityLog[];
  
  // Actions
  handleSaveBook: (bookData: Partial<Book>, isEdit: boolean) => void;
  handleDeleteBook: (bookId: string) => void;
  handleSaveStudent: (studentData: Partial<Student>) => void;
  handleIssueBook: (studentId: string, bookId: string, dueDate: string) => void;
  handleReturnBook: (recordId: string) => void;
  addActivityLog: (type: ActivityLog["type"], title: string, description: string) => void;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [circulation, setCirculation] = useState<CirculationRecord[]>(INITIAL_CIRCULATION);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(INITIAL_ACTIVITY);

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
    setActivityLogs(prev => [newLog, ...prev.slice(0, 9)]);
  };

  const handleSaveBook = (bookData: Partial<Book>, isEdit: boolean) => {
    if (isEdit) {
      setBooks(prev => prev.map(b => b.id === bookData.id ? { ...b, ...bookData } as Book : b));
      addActivityLog("book_add", "Book Updated", `Updated ${bookData.title}`);
    } else {
      const newBook: Book = {
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        issuedQuantity: 0,
        ...(bookData as Omit<Book, "id" | "issuedQuantity">)
      };
      setBooks(prev => [...prev, newBook]);
      addActivityLog("book_add", "Book Added", `Added ${newBook.title}`);
    }
  };

  const handleDeleteBook = (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    setBooks(prev => prev.filter(b => b.id !== bookId));
    if (book) addActivityLog("book_add", "Book Deleted", `Deleted ${book.title}`);
  };

  const handleSaveStudent = (studentData: Partial<Student>) => {
    setStudents(prev => [...prev, studentData as Student]);
    addActivityLog("student_add", "New Student Added", `${studentData.name}`);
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
          ? { ...b, issuedQuantity: b.issuedQuantity + 1, status: (b.quantity - (b.issuedQuantity + 1)) <= 0 ? "Out of Stock" : "Issued" } 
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
          ? { ...b, issuedQuantity: Math.max(0, b.issuedQuantity - 1), status: (b.quantity - Math.max(0, b.issuedQuantity - 1)) > 0 ? (Math.max(0, b.issuedQuantity - 1) > 0 ? "Issued" : "Available") : "Out of Stock" } 
          : b
      ));
      addActivityLog("return", "Book Returned", `${record.bookTitle} by ${record.studentName}`);
    }
  };

  return (
    <LibraryContext.Provider value={{
      books,
      students,
      circulation,
      activityLogs,
      handleSaveBook,
      handleDeleteBook,
      handleSaveStudent,
      handleIssueBook,
      handleReturnBook,
      addActivityLog
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (context === undefined) {
    throw new Error("useLibrary must be used within a LibraryProvider");
  }
  return context;
}
