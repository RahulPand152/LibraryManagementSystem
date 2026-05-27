"use client";

import { CirculationView } from "@/components/CirculationView";
import { useCirculation } from "@/hooks/useCirculation";
import { useBooks } from "@/hooks/useBooks";
import { useStudents } from "@/hooks/useStudents";

export default function CirculationPage() {
  const { records: circulation, isLoading: isCircLoading, issueBook, returnBook } = useCirculation();
  const { books, isLoading: isBooksLoading } = useBooks();
  const { students, isLoading: isStudentsLoading } = useStudents();

  if (isCircLoading || isBooksLoading || isStudentsLoading) {
    return <div className="flex justify-center p-8">Loading circulation data...</div>;
  }

  const handleIssueBook = async (studentId: string, bookId: string, dueDate: string) => {
    // Generate an issue code.
    const issueCode = `ISS-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(4, "0")}`;
    
    // Find the names
    const student = students.find((s: any) => s.id === studentId);
    const book = books.find((b: any) => b.id === bookId);

    if (student && book) {
      await issueBook.mutateAsync({
        issueCode,
        studentId,
        studentName: student.name,
        bookId,
        bookTitle: book.title,
        dueDate,        // pass as string — the service converts it to Date
      });
    }
  };

  const handleReturnBook = async (recordId: string) => {
    await returnBook.mutateAsync(recordId);
  };

  return (
    <CirculationView
      books={books}
      students={students}
      circulation={circulation}
      onIssueBook={handleIssueBook}
      onReturnBook={handleReturnBook}
    />
  );
}
