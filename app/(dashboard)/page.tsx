"use client";

import { useState } from "react";
import { DashboardView } from "@/components/DashboardView";
import { AddBookModal } from "@/components/AddBookModal";
import { AddStudentModal } from "@/components/AddStudentModal";
import { useRouter } from "next/navigation";
import { Book, Student } from "@/types";
import { useDashboard } from "@/hooks/useDashboard";
import { useBooks } from "@/hooks/useBooks";
import { useStudents } from "@/hooks/useStudents";
import { useCirculation } from "@/hooks/useCirculation";

export default function DashboardPage() {
  const router = useRouter();
  
  const { data: dashboardData, isLoading: isDashboardLoading } = useDashboard();
  const { books, isLoading: isBooksLoading, createBook } = useBooks();
  const { students, isLoading: isStudentsLoading, createStudent } = useStudents();
  const { records: circulation, isLoading: isCirculationLoading } = useCirculation();
  
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  const onSaveBook = async (bookData: Partial<Book>) => {
    await createBook.mutateAsync(bookData);
    setIsAddBookOpen(false);
  };

  const onSaveStudent = async (studentData: Partial<Student>) => {
    await createStudent.mutateAsync(studentData);
    setIsAddStudentOpen(false);
  };

  const handleSendReminder = (recordId: string) => {
    console.log(`Sending reminder for record ${recordId}`);
    // Future API integration
  };

  if (isDashboardLoading || isBooksLoading || isStudentsLoading || isCirculationLoading) {
    return <div className="flex justify-center p-8">Loading dashboard data...</div>;
  }

  return (
    <>
      <DashboardView
        books={books}
        students={students}
        circulation={circulation}
        activityLogs={dashboardData?.activity || []}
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
