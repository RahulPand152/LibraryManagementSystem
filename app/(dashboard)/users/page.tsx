"use client";

import { useState } from "react";
import { StudentsView } from "@/components/StudentsView";
import { useStudents } from "@/hooks/useStudents";
import { useCirculation } from "@/hooks/useCirculation";
import { AddStudentModal } from "@/components/AddStudentModal";
import { IssuedBooksModal } from "@/components/IssuedBooksModal";
import { IssueBookModal } from "@/components/IssueBookModal";
import { useBooks } from "@/hooks/useBooks";
import { Student } from "@/types";

export default function UsersPage() {
  const { students, isLoading: isStudentsLoading, createStudent } = useStudents();
  const { records: circulation, returnBook, issueBook } = useCirculation();
  const { books, isLoading: isBooksLoading } = useBooks();
  
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [selectedStudentForIssues, setSelectedStudentForIssues] = useState<Student | null>(null);
  const [selectedStudentForNewIssue, setSelectedStudentForNewIssue] = useState<Student | null>(null);

  const onSaveStudent = async (studentData: Partial<Student>) => {
    await createStudent.mutateAsync(studentData);
    setIsAddStudentOpen(false);
  };

  const handleReturnBook = async (recordId: string) => {
    await returnBook.mutateAsync(recordId);
  };

  const handleIssueBook = async (studentId: string, bookId: string, dueDate: string) => {
    const issueCode = `ISS-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(4, "0")}`;
    const student = students.find((s) => s.id === studentId);
    const book = books.find((b) => b.id === bookId);
    if (student && book) {
      await issueBook.mutateAsync({
        issueCode,
        studentId,
        studentName: student.name,
        bookId,
        bookTitle: book.title,
        dueDate,
      });
    }
  };

  if (isStudentsLoading || isBooksLoading) {
    return <div className="flex justify-center p-8">Loading directory data...</div>;
  }

  return (
    <>
      <StudentsView
        students={students}
        circulation={circulation}
        onOpenAddStudent={() => setIsAddStudentOpen(true)}
        onViewIssuedBooks={setSelectedStudentForIssues}
        onImportStudent={onSaveStudent}
      />

      {isAddStudentOpen && (
        <AddStudentModal
          onClose={() => setIsAddStudentOpen(false)}
          onSaveStudent={onSaveStudent}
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

      {selectedStudentForNewIssue && (
        <IssueBookModal
          student={selectedStudentForNewIssue}
          books={books}
          onClose={() => setSelectedStudentForNewIssue(null)}
          onIssueBook={handleIssueBook}
        />
      )}
    </>
  );
}
