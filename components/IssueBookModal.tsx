import { useState, useMemo } from "react";
import { Student, Book } from "@/types";
import { X, BookPlus, Search, AlertCircle } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface IssueBookModalProps {
  student: Student;
  books: Book[];
  onClose: () => void;
  onIssueBook: (studentId: string, bookId: string, dueDate: string) => void;
}

export function IssueBookModal({
  student,
  books,
  onClose,
  onIssueBook,
}: IssueBookModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");

  // Default due date is 15 days from today
  const defaultDueDate = new Date();
  defaultDueDate.setDate(defaultDueDate.getDate() + 15);
  const [dueDate, setDueDate] = useState(defaultDueDate.toISOString().split("T")[0]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableBooks = useMemo(() => {
    if (!searchQuery) return [];
    return books
      .filter(
        (b) =>
          b.status !== "Out of Stock" &&
          (b.quantity - b.issuedQuantity) > 0 &&
          (b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.author.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .slice(0, 5); // Limit to top 5 results
  }, [books, searchQuery]);

  const selectedBook = books.find((b) => b.id === selectedBookId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookId || !dueDate) return;

    setIsSubmitting(true);
    try {
      await onIssueBook(student.id, selectedBookId, dueDate);
      onClose();
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <DialogPrimitive.Root open={true} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPortal>
        <DialogOverlay className="bg-inverse-surface/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-surface-container-lowest w-fit rounded border border-outline-variant shadow-2xl overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-200 font-sans outline-none">

          <div className="bg-primary px-6 py-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <BookPlus className="w-5 h-5 text-secondary-container" />
              <h2 className="text-md font-bold text-white tracking-tight">
                Issue Book to {student.name}
              </h2>
            </div>
            <Button
              type="button"
              onClick={onClose}
              className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
            >
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="flex items-center gap-4 p-4 bg-surface-variant/30 border border-outline-variant rounded-md">
              <div className="h-10 w-10 rounded-full bg-secondary-container text-on-secondary-container text-xs flex items-center justify-center font-bold">
                {student.initials}
              </div>
              <div>
                <p className="font-semibold text-primary text-sm leading-none">{student.name}</p>
                <p className="text-[11px] text-secondary mt-1.5 font-medium">
                  ID: {student.id} | Dept: {student.department}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-secondary uppercase tracking-wider">
                  Search & Select Book
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Search by Title, ID, or Author..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSelectedBookId(""); // Reset selection when searching
                    }}
                    className="w-full pl-9 py-2 bg-surface focus-visible:border-primary"
                  />
                </div>

                {searchQuery && !selectedBookId && (
                  <div className="mt-2 border border-outline-variant rounded-md overflow-hidden shadow-sm max-h-48 overflow-y-auto">
                    {availableBooks.length === 0 ? (
                      <div className="p-3 text-center text-sm text-secondary italic">
                        No available books found matching "{searchQuery}"
                      </div>
                    ) : (
                      <div className="divide-y divide-outline-variant">
                        {availableBooks.map((book) => (
                          <div
                            key={book.id}
                            onClick={() => setSelectedBookId(book.id)}
                            className="p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex justify-between items-center"
                          >
                            <div>
                              <p className="font-semibold text-primary text-sm line-clamp-1">{book.title}</p>
                              <p className="text-xs text-secondary mt-0.5">{book.author}</p>
                            </div>
                            <div className="text-right ml-2 shrink-0">
                              <span className="text-xs font-mono font-bold text-tertiary">
                                {book.quantity - book.issuedQuantity} Available
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {selectedBookId && selectedBook && (
                  <div className="mt-3 p-3 bg-tertiary-container/30 border border-tertiary-container rounded-md flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-primary text-sm">{selectedBook.title}</p>
                      <p className="text-xs text-secondary mt-0.5">ID: {selectedBook.id}</p>
                    </div>
                    <Button
                      type="button"
                      onClick={() => setSelectedBookId("")}
                      className="text-xs text-error hover:underline bg-transparent border-0 h-auto p-0 shadow-none cursor-pointer"
                    >
                      Clear
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-secondary uppercase tracking-wider">
                  Due Date
                </label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="w-full bg-surface focus-visible:border-primary"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-outline-variant mt-6">
              <Button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-transparent text-secondary hover:bg-surface-variant font-medium rounded transition-colors cursor-pointer border border-outline-variant shadow-none"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!selectedBookId || isSubmitting}
                className="px-6 py-2 bg-primary text-white hover:brightness-110 font-semibold rounded transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm border-0"
              >
                {isSubmitting ? "Processing..." : "Confirm Issue"}
              </Button>
            </div>
          </form>

        </DialogPrimitive.Popup>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
