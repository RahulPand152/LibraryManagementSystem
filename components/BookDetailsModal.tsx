/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book } from "@/types";
import { X, MapPin, Layers, CheckCircle, AlertTriangle, Trash2, Edit } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface BookDetailsModalProps {
  book: Book;
  onClose: () => void;
  onDeleteBook: (bookId: string) => void;
  onEditBook: (book: Book) => void;
}

export function BookDetailsModal({
  book,
  onClose,
  onDeleteBook,
  onEditBook,
}: BookDetailsModalProps) {
  const handleDelete = () => {
    if (
      confirm(
        `Are you absolutely sure you wish to permanently delete "${book.title}" from the archival LMS database?`
      )
    ) {
      onDeleteBook(book.id);
    }
  };

  return (
    <DialogPrimitive.Root
      open={true}
      onOpenChange={(open) => { if (!open) onClose(); }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-inverse-surface/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-surface-container-lowest w-full max-w-2xl rounded border border-outline-variant shadow-2xl overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-200 font-sans outline-none">

          {/* Banner header navy style */}
          <div className="bg-primary p-5 flex justify-between items-center text-white">
            <h2 className="font-headline-sm font-bold text-white tracking-tight">
              Book Details - {book.id}
            </h2>
            <Button
              onClick={onClose}
              className="text-white/80 hover:bg-white/10 p-1.5 rounded-full hover:text-white transition-all cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
            >
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>

          {/* Modal body */}
          <div className="p-6 space-y-6">

            {/* Information block */}
            <div>
              <h3 className="font-label-caps text-outline tracking-wider mb-4 border-b border-outline-variant pb-1 font-bold">
                Book Information
              </h3>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                <div>
                  <p className="text-xs text-secondary">Title</p>
                  <p className="font-semibold text-primary truncate mt-0.5">{book.title}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary">Author</p>
                  <p className="font-semibold text-primary mt-0.5">{book.author}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary">Category</p>
                  <p className="font-semibold text-primary mt-0.5">{book.category}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary">ISBN</p>
                  <p className="font-semibold font-mono text-primary mt-0.5">{book.isbn}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary">Publisher</p>
                  <p className="font-semibold text-secondary mt-0.5">{book.publisher || "Archival Press"}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary">Edition</p>
                  <p className="font-semibold text-secondary mt-0.5">{book.edition || "1st Edition"}</p>
                </div>
              </div>
            </div>

            {/* Physical detail indicators */}
            <div>
              <h3 className="font-label-caps text-outline tracking-wider mb-4 border-b border-outline-variant pb-1 font-bold">
                Physical Details
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-surface-variant/50 p-3.5 border border-outline-variant rounded flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label-caps text-secondary font-bold">Shelf Location</p>
                    <p className="font-semibold text-primary text-xs mt-0.5">{book.shelf}</p>
                  </div>
                </div>

                <div className="bg-surface-variant/50 p-3.5 border border-outline-variant rounded flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-label-caps text-secondary font-bold">Inventory</p>
                    <p className="font-semibold text-primary text-xs mt-0.5">{book.quantity - book.issuedQuantity} Available / {book.quantity} Total</p>
                  </div>
                </div>

                <div className="bg-surface-variant/50 p-3.5 border border-outline-variant rounded flex items-start gap-2.5">
                  {book.quantity > 0 ? (
                    <CheckCircle className="w-4 h-4 text-on-tertiary-fixed-variant shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-label-caps text-secondary font-bold">Current Status</p>
                    <Badge
                      className={`px-1.5 py-0.5 rounded-full text-[9px] uppercase font-bold border mt-1 h-auto ${
                        book.status === "Available"
                          ? "bg-tertiary-fixed/30 text-on-tertiary-fixed-variant border-tertiary-fixed"
                          : book.status === "Out of Stock"
                          ? "bg-error-container text-error border-error-container"
                          : "bg-secondary-container text-on-secondary-container border-secondary-container"
                      }`}
                    >
                      {book.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Footer actions */}
          <div className="p-5 bg-surface border-t border-outline-variant flex justify-end gap-3 select-none">
            <Button
              onClick={onClose}
              className="px-5 py-2 text-xs font-semibold text-secondary hover:text-primary hover:bg-surface-container/30 rounded transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto"
            >
              Close
            </Button>
            <Button
              onClick={handleDelete}
              className="px-5 py-2 text-xs font-semibold text-error border border-error hover:bg-error/5 rounded transition-colors flex items-center gap-1.5 cursor-pointer bg-transparent shadow-none h-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Book</span>
            </Button>
            <Button
              onClick={() => onEditBook(book)}
              className="bg-primary text-white px-6 py-2 rounded text-xs font-semibold hover:brightness-110 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer h-auto border-0"
            >
              <Edit className="w-3.5 h-3.5 text-white" />
              <span>Edit Book</span>
            </Button>
          </div>

        </DialogPrimitive.Popup>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
