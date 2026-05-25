/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book } from "../types";
import { X, MapPin, Layers, CheckCircle, AlertTriangle, Trash2, Edit } from "lucide-react";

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
  onEditBook
}: BookDetailsModalProps) {
  
  const handleDelete = () => {
    if (confirm(`Are you absolutely sure you wish to permanently delete "${book.title}" from the archival LMS database?`)) {
      onDeleteBook(book.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#001b3c]/40 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-2xl rounded-sm border border-academic-border shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 font-sans">
        
        {/* Banner header navy style */}
        <div className="bg-academic-navy p-5 flex justify-between items-center text-white">
          <h2 className="font-headline-sm font-bold text-white tracking-tight">
            Book Details - {book.id}
          </h2>
          <button 
            onClick={onClose}
            className="text-white/80 hover:bg-white/10 p-1.5 rounded-full hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Modal body */}
        <div className="p-6 space-y-6">
          
          {/* Information block */}
          <div>
            <h3 className="font-label-sm text-[#7c839b] uppercase tracking-wider mb-4 border-b border-academic-border pb-1 font-bold">
              Book Information
            </h3>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <p className="text-xs text-[#545f72]">Title</p>
                <p className="font-semibold text-academic-navy truncate mt-0.5">{book.title}</p>
              </div>
              <div>
                <p className="text-xs text-[#545f72]">Author</p>
                <p className="font-semibold text-academic-navy mt-0.5">{book.author}</p>
              </div>
              <div>
                <p className="text-xs text-[#545f72]">Category</p>
                <p className="font-semibold text-academic-navy mt-0.5">{book.category}</p>
              </div>
              <div>
                <p className="text-xs text-[#545f72]">ISBN</p>
                <p className="font-semibold font-mono text-academic-navy mt-0.5">{book.isbn}</p>
              </div>
              <div>
                <p className="text-xs text-[#545f72]">Publisher</p>
                <p className="font-semibold text-[#545f72] mt-0.5">{book.publisher || "Archival Press"}</p>
              </div>
              <div>
                <p className="text-xs text-[#545f72]">Edition</p>
                <p className="font-semibold text-[#545f72] mt-0.5">{book.edition || "1st Edition"}</p>
              </div>
            </div>
          </div>

          {/* Physical detail indicators */}
          <div>
            <h3 className="font-label-sm text-[#7c839b] uppercase tracking-wider mb-4 border-b border-academic-border pb-1 font-bold">
              Physical Details
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-[#f2f4f6]/50 p-3.5 border border-academic-border rounded-sm flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-academic-navy shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] text-[#545f72] uppercase font-bold">Shelf Location</p>
                  <p className="font-semibold text-academic-navy text-xs mt-0.5">{book.shelf}</p>
                </div>
              </div>

              <div className="bg-[#f2f4f6]/50 p-3.5 border border-academic-border rounded-sm flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-academic-navy shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] text-[#545f72] uppercase font-bold">Total Quantity</p>
                  <p className="font-semibold text-academic-navy text-xs mt-0.5">{book.quantity}</p>
                </div>
              </div>

              <div className="bg-[#f2f4f6]/50 p-3.5 border border-academic-border rounded-sm flex items-start gap-2.5">
                {book.quantity > 0 ? (
                  <CheckCircle className="w-4 h-4 text-[#00522f] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-[10px] text-[#545f72] uppercase font-bold">Current Status</p>
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] uppercase font-bold border mt-1 block w-max ${
                    book.status === "Available"
                      ? "bg-[#e6fffa] text-[#006b5f] border-[#b2f5ea]"
                      : book.status === "Out of Stock"
                      ? "bg-[#fff5f5] text-[#c53030] border-[#fed7d7]"
                      : "bg-[#fffbeb] text-[#92400e] border-[#fef3c7]"
                  }`}>
                    {book.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Footer actions */}
        <div className="p-5 bg-[#f7f9fb] border-t border-academic-border flex justify-end gap-3 select-none">
          <button 
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-[#545f72] hover:text-academic-navy hover:bg-[#eceef0]/30 rounded-sm transition-colors cursor-pointer"
          >
            Close
          </button>
          <button 
            onClick={handleDelete}
            className="px-5 py-2 text-xs font-semibold text-error border border-error hover:bg-error/5 rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Book</span>
          </button>
          <button 
            onClick={() => onEditBook(book)}
            className="bg-academic-navy text-white px-6 py-2 rounded-sm text-xs font-semibold hover:brightness-110 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5 text-white" />
            <span>Edit Book</span>
          </button>
        </div>

      </div>
    </div>
  );
}
