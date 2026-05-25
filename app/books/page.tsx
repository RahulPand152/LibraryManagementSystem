"use client";

import { useState } from "react";
import { InventoryView } from "@/components/InventoryView";
import { useLibrary } from "@/context/LibraryContext";
import { AddBookModal } from "@/components/AddBookModal";
import { BookDetailsModal } from "@/components/BookDetailsModal";
import { Book } from "@/types";

export default function BooksPage() {
  const { books, handleSaveBook, handleDeleteBook } = useLibrary();
  
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(null);
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<Book | null>(null);

  const onSaveBook = (bookData: Partial<Book>) => {
    handleSaveBook(bookData, !!selectedBookForEdit);
    setIsAddBookOpen(false);
    setSelectedBookForEdit(null);
  };

  const onDeleteBook = (bookId: string) => {
    handleDeleteBook(bookId);
    setSelectedBookForDetails(null);
  };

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
