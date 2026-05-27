/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from "react";
import { Book } from "@/types";
import { X, FileText, Check, ImagePlus, Trash2 } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Badge } from "@/components/ui/badge";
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
  const [price, setPrice] = useState("");
  const [publisher, setPublisher] = useState("");
  const [edition, setEdition] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const coverImageInputRef = useRef<HTMLInputElement>(null);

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
      setCoverImage(bookToEdit.coverImage || null);
    }
  }, [bookToEdit]);

  const { uploadImage, isUploading } = useImageUpload();

  const handleCoverImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Cover image must be under 2MB.");
      return;
    }

    try {
      const publicUrl = await uploadImage(file);
      setCoverImage(publicUrl);
    } catch (error) {
      alert("Failed to upload image. Please try again.");
    }

    if (coverImageInputRef.current) coverImageInputRef.current.value = "";
  };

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
      coverImage: coverImage || undefined,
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

            <div className="flex gap-6 items-start">
              {/* Left Column: Cover Image Upload */}
              <div className="w-28 shrink-0 relative group">
                <div
                  className={`w-28 h-36 rounded-lg border-2 ${coverImage ? 'border-primary' : 'border-dashed border-outline-variant'} flex flex-col items-center justify-center bg-surface-variant/30 overflow-hidden relative group transition-colors hover:border-primary/50 cursor-pointer`}
                >
                  {coverImage ? (
                    <>
                      <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button
                          type="button"
                          onClick={() => setCoverImage(null)}
                          className="p-1.5 bg-error text-white rounded-full hover:bg-error/90 cursor-pointer h-auto border-0 shadow-none z-10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="w-7 h-7 text-secondary/50 mb-2" />
                      <span className="text-[10px] font-semibold text-secondary max-w-[50px] text-center leading-tight">Upload Cover</span>
                    </>
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-0"
                    onChange={handleCoverImageChange}
                    ref={coverImageInputRef}
                  />
                </div>
              </div>

              {/* Right Column: Title, Author & ISBN */}
              <div className="flex-1 space-y-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                    Title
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

                {/* Author & ISBN */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                      Author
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
                    <label className="block text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                      ISBN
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
              </div>
            </div>


            {/* Category Select */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                Category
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

            {/* Row 5: Quantity & Shelf Location */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  Quantity
                </label>
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  Shelf Location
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
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="19.99"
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
