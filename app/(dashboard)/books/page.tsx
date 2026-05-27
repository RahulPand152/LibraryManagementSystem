"use client";

import { useState } from "react";
import { InventoryView } from "@/components/InventoryView";
import { useBooks } from "@/hooks/useBooks";
import { AddBookModal } from "@/components/AddBookModal";
import { BookDetailsModal } from "@/components/BookDetailsModal";
import { Book } from "@/types";

export default function BooksPage() {
  const { books, isLoading, createBook, updateBook, deleteBook } = useBooks();

  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(null);
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<Book | null>(null);

  const onSaveBook = async (bookData: Partial<Book>) => {
    if (selectedBookForEdit) {
      await updateBook.mutateAsync({ id: selectedBookForEdit.id, data: bookData });
    } else {
      await createBook.mutateAsync(bookData);
    }
    setIsAddBookOpen(false);
    setSelectedBookForEdit(null);
  };

  const onDeleteBook = async (bookId: string) => {
    await deleteBook.mutateAsync(bookId);
    setSelectedBookForDetails(null);
  };

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading books...</div>;
  }

  return (
    <>
      <InventoryView
        books={books}
        onOpenAddBook={() => setIsAddBookOpen(true)}
        onSelectBook={setSelectedBookForDetails}
        onOpenEditBook={(book) => {
          setSelectedBookForEdit(book);
          setIsAddBookOpen(true);
        }}
      />

      {isAddBookOpen && (
        <AddBookModal
          bookToEdit={selectedBookForEdit}
          onClose={() => {
            setIsAddBookOpen(false);
            setSelectedBookForEdit(null);
          }}
          onSaveBook={onSaveBook}
        />
      )}

      {selectedBookForDetails && (
        <BookDetailsModal
          book={selectedBookForDetails}
          onClose={() => setSelectedBookForDetails(null)}
          onDeleteBook={onDeleteBook}
          onEditBook={(book) => {
            setSelectedBookForDetails(null);
            setSelectedBookForEdit(book);
            setIsAddBookOpen(true);
          }}
        />
      )}
    </>
  );
}
