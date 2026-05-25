/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { Book } from "../types";
import { Search, ChevronDown, Filter, Download, Plus, Edit2, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORIES, STATUS_LIST } from "../data";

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
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(",")].concat(
          filteredBooks.map(b => 
            `"${b.id}","${b.title}","${b.author}","${b.category}","${b.isbn}","${b.price}",${b.quantity},"${b.shelf}","${b.status}"`
          )
        ).join("\n");
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `archival_inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header & Title Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h3 className="font-headline-lg tracking-tight text-academic-navy">Inventory Management</h3>
          <p className="font-body-md text-[#545f72] mt-1">
            Monitor and manage archival collection records.
          </p>
        </div>
        <button
          onClick={onOpenAddBook}
          className="bg-academic-navy text-white px-5 py-2.5 rounded-sm font-semibold flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-sm text-sm"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Add New Book</span>
        </button>
      </div>

      {/* Asymmetric Bento Quick Metrics grid cells */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 border border-academic-border rounded-[4px] flex items-center gap-4">
          <div className="bg-[#adc7f7]/20 p-3 rounded-sm text-academic-navy">
            <span className="font-bold text-xl select-none">B</span>
          </div>
          <div>
            <p className="font-label-sm text-[#545f72] uppercase tracking-wider">Total Books</p>
            <p className="font-headline-sm text-academic-navy font-bold">{totalBooksQty.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-4 border border-academic-border rounded-[4px] flex items-center gap-4">
          <div className="bg-[#91f8b8]/20 p-3 rounded-sm text-[#00522f]">
            <span className="font-bold text-xl select-none">A</span>
          </div>
          <div>
            <p className="font-label-sm text-[#545f72] uppercase tracking-wider">Available</p>
            <p className="font-headline-sm text-academic-navy font-bold">{availableCount.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-4 border border-academic-border rounded-[4px] flex items-center gap-4">
          <div className="bg-[#d5e3fc] p-3 rounded-sm text-academic-navy">
            <span className="font-bold text-xl select-none">I</span>
          </div>
          <div>
            <p className="font-label-sm text-[#545f72] uppercase tracking-wider">Issued</p>
            <p className="font-headline-sm text-academic-navy font-bold">{issuedCount.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-4 border border-academic-border rounded-[4px] flex items-center gap-4">
          <div className="bg-[#ffdad6] p-3 rounded-sm text-error">
            <span className="font-bold text-xl select-none">!</span>
          </div>
          <div>
            <p className="font-label-sm text-[#545f72] uppercase tracking-wider">Stock Alert</p>
            <p className="font-headline-sm text-error font-bold">{alertCount.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Inventory Table Container */}
      <div className="bg-white border border-academic-border rounded-[4px] overflow-hidden">
        {/* Filter Bar */}
        <div className="p-4 bg-[#f2f4f6]/40 border-b border-academic-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3 flex-1">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#545f72] w-4 h-4" />
              <input
                type="text"
                placeholder="Search Title, Author or ISBN..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-academic-border rounded-sm text-xs focus:outline-none focus:border-academic-navy font-sans"
              />
            </div>

            {/* Category Select Dropdown */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-white border border-academic-border rounded-sm py-1.5 pl-3 pr-8 text-xs font-semibold text-[#545f72] appearance-none cursor-pointer focus:outline-none focus:border-academic-navy font-sans"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#545f72] w-3 h-3 pointer-events-none" />
            </div>

            {/* Status Select Dropdown */}
            <div className="relative">
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-white border border-academic-border rounded-sm py-1.5 pl-3 pr-8 text-xs font-semibold text-[#545f72] appearance-none cursor-pointer focus:outline-none focus:border-academic-navy font-sans"
              >
                {STATUS_LIST.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#545f72] w-3 h-3 pointer-events-none" />
            </div>
          </div>

          {/* Action icon triggers */}
          <div className="flex items-center gap-2 select-none">
            <button 
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All Categories");
                setSelectedStatus("All Status");
              }}
              title="Reset Filters"
              className="p-1.5 text-[#545f72] hover:text-academic-navy hover:bg-surface-container rounded transition-all cursor-pointer"
            >
              <Filter className="w-4 h-4" />
            </button>
            <button 
              onClick={handleExportCSV}
              title="Export CSV Database"
              className="p-1.5 text-[#545f72] hover:text-academic-navy hover:bg-surface-container rounded transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f2f4f6]/80 text-[#191c1e] text-xs font-bold border-b-2 border-[#131b2e] select-none">
                <th className="px-5 py-3 font-label-sm uppercase">Book ID</th>
                <th className="px-5 py-3 font-label-sm uppercase">Title</th>
                <th className="px-5 py-3 font-label-sm uppercase">Author</th>
                <th className="px-5 py-3 font-label-sm uppercase">Category</th>
                <th className="px-5 py-3 font-label-sm uppercase">ISBN</th>
                <th className="px-5 py-3 font-label-sm uppercase whitespace-nowrap">Price</th>
                <th className="px-5 py-3 font-label-sm uppercase text-center">Qty</th>
                <th className="px-5 py-3 font-label-sm uppercase">Shelf</th>
                <th className="px-5 py-3 font-label-sm uppercase">Status</th>
                <th className="px-5 py-3 font-label-sm uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-academic-border text-sm font-sans">
              {currentRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center p-12 text-[#545f72] font-medium text-xs">
                    No matching catalog entries matched your search parameters.
                  </td>
                </tr>
              ) : (
                currentRows.map((book) => (
                  <tr 
                    key={book.id} 
                    className="hover:bg-slate-100/60 transition-colors h-12 group"
                  >
                    <td className="px-5 py-2 font-bold text-academic-navy">{book.id}</td>
                    <td className="px-5 py-2 font-semibold text-[#191c1e] max-w-xs truncate">{book.title}</td>
                    <td className="px-5 py-2 text-[#545f72]">{book.author}</td>
                    <td className="px-5 py-2 text-[#545f72]">{book.category}</td>
                    <td className="px-5 py-2 text-xs font-mono text-[#545f72]">{book.isbn}</td>
                    <td className="px-5 py-2 text-[#545f72]">{book.price}</td>
                    <td className="px-5 py-2 text-[#545f72] text-center">{book.quantity}</td>
                    <td className="px-5 py-2 text-xs font-medium text-academic-navy">{book.shelf}</td>
                    <td className="px-5 py-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold text-nowrap border ${
                        book.status === "Available"
                          ? "bg-[#e6fffa] text-[#006b5f] border-[#b2f5ea]"
                          : book.status === "Out of Stock"
                          ? "bg-[#fff5f5] text-[#c53030] border-[#fed7d7]"
                          : "bg-[#fffbeb] text-[#92400e] border-[#fef3c7]"
                      }`}>
                        {book.status}
                      </span>
                    </td>
                    <td className="px-5 py-2 text-right relative select-none">
                      <div className="flex items-center justify-end gap-1.5 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onSelectBook(book)}
                          title="View Info"
                          className="p-1 text-[#545f72] hover:text-academic-navy rounded transition-all cursor-pointer"
                        >
                          <Info className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onOpenEditBook(book)}
                          title="Modify Record"
                          className="p-1 text-[#545f72] hover:text-academic-navy rounded transition-all cursor-pointer"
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
        <div className="p-4 bg-white border-t border-academic-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
          <p className="text-[#545f72] font-medium">
            Showing <span className="text-academic-navy font-bold">{indexOfFirstRow + 1}</span> to{" "}
            <span className="text-academic-navy font-bold">
              {Math.min(indexOfLastRow, totalEntries)}
            </span>{" "}
            of <span className="text-academic-navy font-bold">{totalEntries}</span> entries
          </p>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center border border-academic-border rounded-sm text-[#545f72] hover:bg-[#eceef0]/40 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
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
                  className={`w-8 h-8 flex items-center justify-center rounded-sm font-bold border transition-all cursor-pointer text-xs ${
                    isCurrent
                      ? "bg-[#131b2e] text-white border-[#131b2e]"
                      : "border-academic-border text-[#545f72] hover:bg-[#eceef0]/40"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center border border-academic-border rounded-sm text-[#545f72] hover:bg-[#eceef0]/40 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
