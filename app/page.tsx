"use client";

import { useState } from "react";
import { DashboardView } from "@/components/DashboardView";
import { useLibrary } from "@/context/LibraryContext";
import { AddBookModal } from "@/components/AddBookModal";
import { AddStudentModal } from "@/components/AddStudentModal";
import { useRouter } from "next/navigation";
import { Book, Student } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const { books, students, circulation, activityLogs, handleSaveBook, handleSaveStudent } = useLibrary();
  
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  const onSaveBook = (bookData: Partial<Book>) => {
    handleSaveBook(bookData, false);
    setIsAddBookOpen(false);
  };

  const onSaveStudent = (studentData: Partial<Student>) => {
    handleSaveStudent(studentData);
    setIsAddStudentOpen(false);
  };

  const handleSendReminder = (recordId: string) => {
    console.log(`Sending reminder for record ${recordId}`);
    // Simulated API call
  };

  return (
    <>
      <DashboardView
        books={books}
        students={students}
        circulation={circulation}
        activityLogs={activityLogs}
        onNavigateToView={(view) => {
          if (view === "dashboard") router.push("/");
          else router.push(`/${view}`);
        }}
        onOpenAddBook={() => setIsAddBookOpen(true)}
        onOpenAddStudent={() => setIsAddStudentOpen(true)}
        onSendReminder={handleSendReminder}
      />

      {isAddBookOpen && (
        <AddBookModal
          onClose={() => setIsAddBookOpen(false)}
          onSaveBook={onSaveBook}
        />
      )}

      {isAddStudentOpen && (
        <AddStudentModal
          onClose={() => setIsAddStudentOpen(false)}
          onSaveStudent={onSaveStudent}
        />
      )}
    </>
  );
}
