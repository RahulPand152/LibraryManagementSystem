"use client";

import { useState } from "react";
import { StudentsView } from "@/components/StudentsView";
import { useLibrary } from "@/context/LibraryContext";
import { AddStudentModal } from "@/components/AddStudentModal";
import { IssuedBooksModal } from "@/components/IssuedBooksModal";
import { Student } from "@/types";

export default function UsersPage() {
  const { students, circulation, handleSaveStudent, handleReturnBook } = useLibrary();
  
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [selectedStudentForIssues, setSelectedStudentForIssues] = useState<Student | null>(null);

  const onSaveStudent = (studentData: Partial<Student>) => {
    handleSaveStudent(studentData);
    setIsAddStudentOpen(false);
  };

  return (
    <>
      <StudentsView
        students={students}
        circulation={circulation}
        onOpenAddStudent={() => setIsAddStudentOpen(true)}
        onViewIssuedBooks={setSelectedStudentForIssues}
        onImportStudent={handleSaveStudent}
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
    </>
  );
}
