"use client";

import { CirculationView } from "@/components/CirculationView";
import { useLibrary } from "@/context/LibraryContext";

export default function CirculationPage() {
  const { books, students, circulation, handleIssueBook, handleReturnBook } = useLibrary();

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
