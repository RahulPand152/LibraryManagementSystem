/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { Book } from "@/types";
import { Search, ChevronDown, FilterX, Download, Plus, Edit2, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORIES, STATUS_LIST } from "@/data";

interface InventoryViewProps {
  books: Book[];
  onOpenAddBook: () => void;
  onSelectBook: (book: Book) => void;
  onOpenEditBook: (book: Book) => void;
}

export function InventoryView({
  books,
  onOpenAddBook,
  onSelectBook,
  onOpenEditBook
}: InventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  // Filter books
  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch =
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn.includes(searchTerm);

      const matchesCategory =
        selectedCategory === "All Categories" ||
        book.category === selectedCategory;

      const matchesStatus =
        selectedStatus === "All Status" ||
        book.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [books, searchTerm, selectedCategory, selectedStatus]);

  // Pagination bounds
  const totalEntries = filteredBooks.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage) || 1;
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredBooks.slice(indexOfFirstRow, indexOfLastRow);

  // Stats calculation
  const totalBooksQty = books.reduce((sum, b) => sum + b.quantity, 0) + 12000;
  const availableCount = books.filter(b => b.status === "Available").reduce((sum, b) => sum + b.quantity, 0) + 8000;
  const issuedCount = books.filter(b => b.status === "Issued").reduce((sum, b) => sum + b.quantity, 0) + 4300;
  const alertCount = books.filter(b => b.quantity === 0).length + 65;

  const handleExportCSV = () => {
    const headers = ["Book ID", "Title", "Author", "Category", "ISBN", "Price", "Qty", "Shelf", "Status"];
    const csvContent = [headers.join(",")].concat(
        filteredBooks.map(b =>
          `"${b.id}","${b.title}","${b.author}","${b.category}","${b.isbn}","${b.price}",${b.quantity},"${b.shelf}","${b.status}"`
        )
      ).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `archival_inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Title Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h3 className="font-headline-lg tracking-tight text-primary">Book Management</h3>
          <p className="font-body-md text-secondary mt-1">
            Monitor and manage archival collection records.
          </p>
        </div>
        <button
          onClick={onOpenAddBook}
          className="bg-primary text-white w-fit px-5 py-2.5 rounded font-semibold flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-sm text-sm"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Add New Book</span>
        </button>
      </div>

      {/* Asymmetric Bento Quick Metrics grid cells */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded flex items-center gap-4">
          <div className="bg-primary-fixed-dim/20 p-3 rounded text-primary">
            <span className="font-bold text-xl select-none">B</span>
          </div>
          <div>
            <p className="font-label-caps text-secondary tracking-wider">Total Books</p>
            <p className="font-headline-sm text-primary font-bold">{totalBooksQty.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded flex items-center gap-4">
          <div className="bg-tertiary-fixed/20 p-3 rounded text-on-tertiary-fixed-variant">
            <span className="font-bold text-xl select-none">A</span>
          </div>
          <div>
            <p className="font-label-caps text-secondary tracking-wider">Available</p>
            <p className="font-headline-sm text-primary font-bold">{availableCount.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded flex items-center gap-4">
          <div className="bg-secondary-container p-3 rounded text-primary">
            <span className="font-bold text-xl select-none">I</span>
          </div>
          <div>
            <p className="font-label-caps text-secondary tracking-wider">Issued</p>
            <p className="font-headline-sm text-primary font-bold">{issuedCount.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded flex items-center gap-4">
          <div className="bg-error-container p-3 rounded text-error">
            <span className="font-bold text-xl select-none">!</span>
          </div>
          <div>
            <p className="font-label-caps text-secondary tracking-wider">Stock Alert</p>
            <p className="font-headline-sm text-error font-bold">{alertCount.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Inventory Table Container */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
        {/* Filter Bar */}
        <div className="p-4 bg-surface-variant/40 border-b border-outline-variant flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 flex-1 w-full">
            <div className="relative w-full sm:flex-1 sm:min-w-[200px] lg:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4" />
              <input
                type="text"
                placeholder="Search Title, Author or ISBN..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 bg-surface-container-lowest border border-outline-variant rounded text-xs focus:outline-none focus:border-primary font-sans"
              />
            </div>

            {/* Category Select Dropdown */}
            <div className="relative w-full sm:w-auto">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full sm:w-40 lg:w-48 bg-surface-container-lowest border border-outline-variant rounded py-2 pl-3 pr-8 text-xs font-semibold text-secondary appearance-none cursor-pointer focus:outline-none focus:border-primary font-sans"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary w-3 h-3 pointer-events-none" />
            </div>

            {/* Status Select Dropdown */}
            <div className="relative w-full sm:w-auto">
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full sm:w-40 lg:w-48 bg-surface-container-lowest border border-outline-variant rounded py-2 pl-3 pr-8 text-xs font-semibold text-secondary appearance-none cursor-pointer focus:outline-none focus:border-primary font-sans"
              >
                {STATUS_LIST.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary w-3 h-3 pointer-events-none" />
            </div>
          </div>

          {/* Action icon triggers */}
          <div className="flex items-center justify-end gap-2 select-none shrink-0 w-full lg:w-auto">
            {(searchTerm || selectedCategory !== "All Categories" || selectedStatus !== "All Status") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All Categories");
                  setSelectedStatus("All Status");
                  setCurrentPage(1);
                }}
                title="Clear active filters"
                className="flex items-center gap-1.5 px-3 py-1.5 text-error hover:bg-error-container/50 rounded transition-all cursor-pointer text-xs font-bold border border-transparent hover:border-error/20"
              >
                <FilterX className="w-4 h-4" />
                <span>Clear Filters</span>
              </button>
            )}
            <button
              onClick={handleExportCSV}
              title="Export CSV Database"
              className="p-1.5 text-secondary hover:text-primary hover:bg-surface-container rounded transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-variant/80 text-on-surface text-xs font-bold border-b-2 border-primary select-none">
                <th className="px-5 py-3 font-label-caps">Book ID</th>
                <th className="px-5 py-3 font-label-caps">Title</th>
                <th className="px-5 py-3 font-label-caps">Author</th>
                <th className="px-5 py-3 font-label-caps">Category</th>
                <th className="px-5 py-3 font-label-caps">ISBN</th>
                <th className="px-5 py-3 font-label-caps whitespace-nowrap">Price</th>
                <th className="px-5 py-3 font-label-caps text-center">Qty</th>
                <th className="px-5 py-3 font-label-caps">Shelf</th>
                <th className="px-5 py-3 font-label-caps">Status</th>
                <th className="px-5 py-3 font-label-caps text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-table-data text-table-data">
              {currentRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center p-12 text-secondary font-medium text-xs">
                    No matching catalog entries matched your search parameters.
                  </td>
                </tr>
              ) : (
                currentRows.map((book) => (
                  <tr
                    key={book.id}
                    className="hover:bg-surface-container-low transition-colors h-10 group text-sm "
                  >
                    <td className="px-5 py-0 font-bold text-primary">{book.id}</td>
                    <td className="px-5 py-0 font-semibold text-on-surface max-w-[12rem] truncate" title={book.title}>{book.title}</td>
                    <td className="px-5 py-0 text-secondary max-w-[10rem] truncate" title={book.author}>{book.author}</td>
                    <td className="px-5 py-0 text-secondary">{book.category}</td>
                    <td className="px-5 py-0 text-xs font-mono text-secondary max-w-[5rem] truncate ">{book.isbn}</td>
                    <td className="px-5 py-0 text-secondary ">{book.price}</td>
                    <td className="px-5 py-0 text-secondary text-center">{book.quantity}</td>
                    <td className="px-5 py-0 text-xs font-medium text-primary">{book.shelf}</td>
                    <td className="px-5 py-0">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold text-nowrap border ${book.status === "Available"
                        ? "bg-tertiary-fixed text-on-tertiary-fixed-variant border-tertiary-fixed-dim"
                        : book.status === "Out of Stock"
                          ? "bg-error-container text-error border-[#fed7d7]"
                          : "bg-[#fffbeb] text-[#92400e] border-[#fef3c7]"
                        }`}>
                        {book.status}
                      </span>
                    </td>
                    <td className="px-5 py-0 text-right relative select-none">
                      <div className="flex items-center justify-end gap-1.5 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onSelectBook(book)}
                          title="View Info"
                          className="p-1 text-secondary hover:text-primary hover:bg-surface-container rounded transition-all cursor-pointer"
                        >
                          <Info className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onOpenEditBook(book)}
                          title="Modify Record"
                          className="p-1 text-secondary hover:text-primary hover:bg-surface-container rounded transition-all cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer bar */}
        <div className="p-4 bg-surface-container-lowest border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
          <p className="text-secondary font-medium">
            Showing <span className="text-primary font-bold">{indexOfFirstRow + 1}</span> to{" "}
            <span className="text-primary font-bold">
              {Math.min(indexOfLastRow, totalEntries)}
            </span>{" "}
            of <span className="text-primary font-bold">{totalEntries}</span> entries
          </p>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, pageIdx) => {
              const pageNum = pageIdx + 1;
              const isCurrent = pageNum === currentPage;
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 flex items-center justify-center rounded font-bold border transition-all cursor-pointer text-xs ${isCurrent
                    ? "bg-primary text-white border-primary"
                    : "border-outline-variant text-secondary hover:bg-surface-container"
                    }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
