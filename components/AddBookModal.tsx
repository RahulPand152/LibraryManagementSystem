/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { Book } from "../types";
import { X, FileText, Check } from "lucide-react";

interface AddBookModalProps {
  bookToEdit?: Book | null;
  onClose: () => void;
  onSaveBook: (bookData: Partial<Book>) => void;
}

export function AddBookModal({
  bookToEdit,
  onClose,
  onSaveBook
}: AddBookModalProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [shelf, setShelf] = useState("");
  const [price, setPrice] = useState("NPR 14.99");
  const [publisher, setPublisher] = useState("");
  const [edition, setEdition] = useState("");

  const [categories, setCategories] = useState([
    "Computer Science",
    "Literature",
    "History",
    "Mathematics",
    "Biotechnology"
  ]);
  const [isAddingNewCat, setIsAddingNewCat] = useState(false);
  const [newCatInput, setNewCatInput] = useState("");

  // Sync state if editing a book
  useEffect(() => {
    if (bookToEdit) {
      setTitle(bookToEdit.title);
      setAuthor(bookToEdit.author);
      setIsbn(bookToEdit.isbn);
      setCategory(bookToEdit.category);
      setQuantity(bookToEdit.quantity || 1);
      setShelf(bookToEdit.shelf);
      setPrice(bookToEdit.price || "NPR 14.99");
      setPublisher(bookToEdit.publisher || "");
      setEdition(bookToEdit.edition || "");
    }
  }, [bookToEdit]);

  const handleAddNewCategoryInModal = () => {
    if (newCatInput.trim()) {
      setCategories(prev => [...prev.filter(c => c !== newCatInput.trim()), newCatInput.trim()]);
      setCategory(newCatInput.trim());
      setNewCatInput("");
      setIsAddingNewCat(false);
    }
  };

  const handleFormSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title || !author || !isbn || !category || !shelf) {
      alert("Please ensure all critical fields (*) are accurately cataloged.");
      return;
    }

    onSaveBook({
      title,
      author,
      isbn,
      category,
      quantity: Number(quantity),
      shelf,
      price,
      publisher: publisher || "Archival Press",
      edition: edition || "1st Edition",
      status: quantity > 0 ? "Available" : "Out of Stock"
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#001b3c]/40 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-xl rounded-sm border border-academic-border shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 font-sans">
        
        {/* Header visual banner */}
        <div className="bg-academic-navy px-6 py-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-secondary-container" />
            <h2 className="text-md font-bold text-white tracking-tight">
              {bookToEdit ? `Edit Catalog Record - ${bookToEdit.id}` : "Add New Book"}
            </h2>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Form area body */}
        <form onSubmit={handleFormSave} className="space-y-4 p-6 text-sm">
          
          {/* Row 1: Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Full book title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
              required
            />
          </div>

          {/* Row 2: Author & ISBN */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                Author <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Author name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                ISBN <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="978-0-00-000000-0"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
                required
              />
            </div>
          </div>

          {/* Row 3: Category Select with direct dynamic "+ Add category" creator inline */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
              Category <span className="text-red-500">*</span>
            </label>
            {!isAddingNewCat ? (
              <div className="flex gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="flex-1 border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsAddingNewCat(true)}
                  className="px-4 py-2 border border-[#76777d]/30 text-academic-navy hover:bg-[#f7f9fb] transition-all rounded-sm text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  + Add Category
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter new category name"
                  value={newCatInput}
                  onChange={(e) => setNewCatInput(e.target.value)}
                  className="flex-1 border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddNewCategoryInModal}
                  className="p-2.5 bg-academic-navy text-white rounded-sm hover:brightness-110 font-bold transition-all cursor-pointer shrink-0"
                >
                  <Check className="w-4 h-4 text-white" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingNewCat(false)}
                  className="p-2.5 border border-academic-border text-[#545f72] rounded-sm hover:bg-[#eceef0] font-bold transition-all cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Row 4: Quantity & Shelf Location */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                Shelf Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. C-04/R-2"
                value={shelf}
                onChange={(e) => setShelf(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
                required
              />
            </div>
          </div>

          {/* Extended Optional Info row: Price & Publisher & Edition */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">Price</label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm text-xs text-[#545f72]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">Publisher</label>
              <input
                type="text"
                placeholder="MIT Press"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm text-xs text-[#545f72]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">Edition</label>
              <input
                type="text"
                placeholder="4th Edition"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm text-xs text-[#545f72]"
              />
            </div>
          </div>

          {/* Footer Save / Cancel controls */}
          <div className="bg-[#f7f9fb] -mx-6 -mb-6 mt-6 px-6 py-4 flex justify-end gap-3 border-t border-academic-border select-none">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 font-semibold text-[#545f72] hover:text-[#191c1e] text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-academic-navy text-white px-8 py-2 rounded-sm text-xs font-bold hover:brightness-110 shadow-sm transition-all cursor-pointer"
            >
              {bookToEdit ? "Update Catalog Entry" : "Save Book to Archival"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
