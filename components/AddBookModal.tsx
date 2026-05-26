/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { Book } from "@/types";
import { X, FileText, Check } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddBookModalProps {
  bookToEdit?: Book | null;
  onClose: () => void;
  onSaveBook: (bookData: Partial<Book>) => void;
}

export function AddBookModal({
  bookToEdit,
  onClose,
  onSaveBook,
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
    "Biotechnology",
  ]);
  const [isAddingNewCat, setIsAddingNewCat] = useState(false);
  const [newCatInput, setNewCatInput] = useState("");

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
      setCategories((prev) => [
        ...prev.filter((c) => c !== newCatInput.trim()),
        newCatInput.trim(),
      ]);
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
      status: quantity > 0 ? "Available" : "Out of Stock",
    });
  };

  return (
    <DialogPrimitive.Root
      open={true}
      onOpenChange={(open) => { if (!open) onClose(); }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-inverse-surface/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-surface-container-lowest w-fit rounded border border-outline-variant shadow-2xl overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-200 font-sans outline-none">

          {/* Header visual banner */}
          <div className="bg-primary px-6 py-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-secondary-container" />
              <h2 className="text-md font-bold text-white tracking-tight">
                {bookToEdit ? `Edit Catalog Record - ${bookToEdit.id}` : "Add New Book"}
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

          {/* Form area body */}
          <form onSubmit={handleFormSave} className="space-y-4 p-6 text-sm">

            {/* Row 1: Title */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                Title <span className="text-error">*</span>
              </label>
              <Input
                type="text"
                placeholder="Full book title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                required
              />
            </div>

            {/* Row 2: Author & ISBN */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  Author <span className="text-error">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="Author name"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  ISBN <span className="text-error">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="978-0-00-000000-0"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                  required
                />
              </div>
            </div>

            {/* Row 3: Category Select */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                Category <span className="text-error">*</span>
              </label>
              {!isAddingNewCat ? (
                <div className="flex gap-2">
                  <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
                    <SelectTrigger className="flex-1 border-outline-variant focus-visible:border-primary focus-visible:ring-0 rounded h-auto py-2.5 pl-3 pr-3 text-sm data-[size=default]:h-auto">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    onClick={() => setIsAddingNewCat(true)}
                    className="px-4 py-2 border border-outline-variant text-primary bg-transparent hover:bg-surface shadow-none h-auto text-xs font-semibold cursor-pointer whitespace-nowrap rounded"
                  >
                    + Add Category
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Enter new category name"
                    value={newCatInput}
                    onChange={(e) => setNewCatInput(e.target.value)}
                    className="flex-1 border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent text-xs"
                  />
                  <Button
                    type="button"
                    onClick={handleAddNewCategoryInModal}
                    className="p-2.5 bg-primary text-white rounded hover:brightness-110 font-bold transition-all cursor-pointer shrink-0 h-auto shadow-none border-0"
                  >
                    <Check className="w-4 h-4 text-white" />
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setIsAddingNewCat(false)}
                    className="p-2.5 border border-outline-variant text-secondary rounded bg-transparent hover:bg-surface-container font-bold transition-all cursor-pointer shrink-0 h-auto shadow-none"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Row 4: Quantity & Shelf Location */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  Quantity <span className="text-error">*</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  Shelf Location <span className="text-error">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g. C-04/R-2"
                  value={shelf}
                  onChange={(e) => setShelf(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                  required
                />
              </div>
            </div>

            {/* Extended Optional Info: Price, Publisher, Edition */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">Price</label>
                <Input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent text-xs text-secondary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">Publisher</label>
                <Input
                  type="text"
                  placeholder="MIT Press"
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent text-xs text-secondary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">Edition</label>
                <Input
                  type="text"
                  placeholder="4th Edition"
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent text-xs text-secondary"
                />
              </div>
            </div>

            {/* Footer Save / Cancel controls */}
            <div className="bg-surface -mx-6 -mb-6 mt-6 px-6 py-4 flex justify-end gap-3 border-t border-outline-variant select-none">
              <Button
                type="button"
                onClick={onClose}
                className="px-5 py-2 font-semibold text-secondary hover:text-on-surface text-xs transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary text-white px-8 py-2 rounded text-xs font-bold hover:brightness-110 shadow-sm transition-all cursor-pointer h-auto border-0"
              >
                {bookToEdit ? "Update Catalog Entry" : "Save Book to Archival"}
              </Button>
            </div>

          </form>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
