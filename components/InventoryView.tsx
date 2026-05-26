/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { Book } from "@/types";
import { Search, FilterX, Download, Plus, Edit2, Info, ChevronLeft, ChevronRight, BookOpen, CheckCircle, Repeat, AlertTriangle, Banknote } from "lucide-react";
import { motion } from "motion/react";
import { CATEGORIES, STATUS_LIST } from "@/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  onOpenEditBook,
}: InventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch =
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn.includes(searchTerm);
      const matchesCategory =
        selectedCategory === "All Categories" || book.category === selectedCategory;
      const matchesStatus =
        selectedStatus === "All Status" || book.status === selectedStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [books, searchTerm, selectedCategory, selectedStatus]);

  const totalEntries = filteredBooks.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage) || 1;
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredBooks.slice(indexOfFirstRow, indexOfLastRow);

  const totalBooksQty = filteredBooks.reduce((sum, b) => sum + b.quantity, 0);
  const issuedCount = filteredBooks.reduce((sum, b) => sum + b.issuedQuantity, 0);
  const availableCount = totalBooksQty - issuedCount;
  const alertCount = filteredBooks.filter((b) => (b.quantity - b.issuedQuantity) <= 2).length;

  const totalValue = filteredBooks.reduce((sum, b) => {
    const numericPrice = parseFloat(b.price.replace(/[^0-9.]/g, '')) || 0;
    return sum + (numericPrice * b.quantity);
  }, 0);

  const handleExportCSV = () => {
    const headers = ["Book ID", "Title", "Author", "Category", "ISBN", "Price", "Total Qty", "Issued Qty", "Available Qty", "Shelf", "Status"];
    const csvContent = [headers.join(",")]
      .concat(
        filteredBooks.map(
          (b) =>
            `"${b.id}","${b.title}","${b.author}","${b.category}","${b.isbn}","${b.price}",${b.quantity},${b.issuedQuantity},${b.quantity - b.issuedQuantity},"${b.shelf}","${b.status}"`
        )
      )
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `archival_inventory_export_${new Date().toISOString().split("T")[0]}.csv`);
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
        <Button
          onClick={onOpenAddBook}
          className="bg-primary text-white w-fit px-5 py-2.5 rounded font-semibold flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-sm text-sm h-auto border-0"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Add New Book</span>
        </Button>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded">
          <div className="flex justify-between items-start mb-2">
            <p className="font-label-caps text-secondary tracking-wider mt-1">Total Value</p>
            <div className="w-9 h-9 bg-surface-variant text-primary rounded-full flex items-center justify-center shrink-0">
              <Banknote className="w-4 h-4" />
            </div>
          </div>
          <motion.p key={totalValue} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-sm text-primary font-bold block">NPR {totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</motion.p>
        </div>
        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded">
          <div className="flex justify-between items-start mb-2">
            <p className="font-label-caps text-secondary tracking-wider mt-1">Total Books</p>
            <div className="w-9 h-9 bg-primary-fixed-dim/20 text-primary rounded-full flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <motion.p key={totalBooksQty} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-sm text-primary font-bold block">{totalBooksQty.toLocaleString()}</motion.p>
        </div>
        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded">
          <div className="flex justify-between items-start mb-2">
            <p className="font-label-caps text-secondary tracking-wider mt-1"> Total Available</p>
            <div className="w-9 h-9 bg-tertiary-fixed/30 text-on-tertiary-fixed-variant rounded-full flex items-center justify-center shrink-0">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <motion.p key={availableCount} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-sm text-primary font-bold block">{availableCount.toLocaleString()}</motion.p>
        </div>
        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded">
          <div className="flex justify-between items-start mb-2">
            <p className="font-label-caps text-secondary tracking-wider mt-1"> Total Issued</p>
            <div className="w-9 h-9 bg-secondary-container text-primary rounded-full flex items-center justify-center shrink-0">
              <Repeat className="w-4 h-4" />
            </div>
          </div>
          <motion.p key={issuedCount} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-sm text-primary font-bold block">{issuedCount.toLocaleString()}</motion.p>
        </div>
        <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded">
          <div className="flex justify-between items-start mb-2">
            <p className="font-label-caps text-secondary tracking-wider mt-1">Stock Alert</p>
            <div className="w-9 h-9 bg-error-container text-error rounded-full flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <motion.p key={alertCount} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-headline-sm text-error font-bold block">{alertCount.toLocaleString()}</motion.p>
        </div>
      </div>

      {/* Inventory Table Container */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
        {/* Filter Bar */}
        <div className="p-4 bg-surface-variant/40 border-b border-outline-variant flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 flex-1 w-full">
            {/* Search input */}
            <div className="relative w-full sm:flex-1 sm:min-w-[200px] lg:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary w-4 h-4 z-10" />
              <Input
                type="text"
                placeholder="Search Title, Author or ISBN..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full pl-9 pr-3 py-2 bg-surface-container-lowest border-outline-variant rounded text-xs focus-visible:border-primary focus-visible:ring-0 font-sans h-auto"
              />
            </div>

            {/* Category Select */}
            <Select value={selectedCategory} onValueChange={(v) => { setSelectedCategory(v ?? "All Categories"); setCurrentPage(1); }}>
              <SelectTrigger className="w-full sm:w-40 lg:w-48 bg-surface-container-lowest border-outline-variant rounded py-2 pl-3 pr-3 text-xs font-semibold text-secondary focus-visible:border-primary focus-visible:ring-0 font-sans h-auto data-[size=default]:h-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-xs">
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Select */}
            <Select value={selectedStatus} onValueChange={(v) => { setSelectedStatus(v ?? "All Status"); setCurrentPage(1); }}>
              <SelectTrigger className="w-full sm:w-40 lg:w-48 bg-surface-container-lowest border-outline-variant rounded py-2 pl-3 pr-3 text-xs font-semibold text-secondary focus-visible:border-primary focus-visible:ring-0 font-sans h-auto data-[size=default]:h-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_LIST.map((st) => (
                  <SelectItem key={st} value={st} className="text-xs">
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Action icons */}
          <div className="flex items-center justify-end gap-2 select-none shrink-0 w-full lg:w-auto">
            {(searchTerm || selectedCategory !== "All Categories" || selectedStatus !== "All Status") && (
              <Button
                onClick={() => { setSearchTerm(""); setSelectedCategory("All Categories"); setSelectedStatus("All Status"); setCurrentPage(1); }}
                title="Clear active filters"
                className="flex items-center gap-1.5 px-3 py-1.5 text-error hover:bg-error-container/50 rounded transition-all cursor-pointer text-xs font-bold border border-transparent hover:border-error/20 bg-transparent shadow-none h-auto"
              >
                <FilterX className="w-4 h-4" />
                <span>Clear Filters</span>
              </Button>
            )}
            <Button
              onClick={handleExportCSV}
              title="Export CSV Database"
              className="p-1.5 text-secondary hover:text-primary hover:bg-surface-container rounded transition-all cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Data Table — Table component wraps in overflow-x-auto automatically */}
        <Table className="w-full text-left border-collapse">
          <TableHeader className="[&_tr]:border-b-0">
            <TableRow className="bg-surface-variant/80 text-on-surface text-xs font-bold border-b-2 border-primary select-none hover:bg-surface-variant/80">
              <TableHead className="px-5 py-3 font-label-caps h-auto text-on-surface">Book ID</TableHead>
              <TableHead className="px-5 py-3 font-label-caps h-auto text-on-surface">Title</TableHead>
              <TableHead className="px-5 py-3 font-label-caps h-auto text-on-surface">Author</TableHead>
              <TableHead className="px-5 py-3 font-label-caps h-auto text-on-surface">Category</TableHead>
              <TableHead className="px-5 py-3 font-label-caps h-auto text-on-surface">ISBN</TableHead>
              <TableHead className="px-5 py-3 font-label-caps whitespace-nowrap h-auto text-on-surface">Price</TableHead>
              <TableHead className="px-5 py-3 font-label-caps text-center h-auto text-on-surface">Total</TableHead>
              <TableHead className="px-5 py-3 font-label-caps text-center h-auto text-on-surface">Issued</TableHead>
              <TableHead className="px-5 py-3 font-label-caps text-center h-auto text-on-surface">Avail</TableHead>
              <TableHead className="px-5 py-3 font-label-caps h-auto text-on-surface">Shelf</TableHead>
              <TableHead className="px-5 py-3 font-label-caps h-auto text-on-surface">Status</TableHead>
              <TableHead className="px-5 py-3 font-label-caps text-right h-auto text-on-surface">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-outline-variant font-table-data">
            {currentRows.length === 0 ? (
              <TableRow className="hover:bg-transparent border-b-0">
                <TableCell colSpan={10} className="text-center p-12 text-secondary font-medium text-xs">
                  No matching catalog entries matched your search parameters.
                </TableCell>
              </TableRow>
            ) : (
              currentRows.map((book) => (
                <TableRow
                  key={book.id}
                  className="hover:bg-surface-container-low transition-colors h-10 group text-sm border-b-0"
                >
                  <TableCell className="px-5 py-0 font-bold text-primary">{book.id}</TableCell>
                  <TableCell className="px-5 py-0 font-semibold text-on-surface max-w-[12rem] truncate" title={book.title}>
                    {book.title}
                  </TableCell>
                  <TableCell className="px-5 py-0 text-secondary max-w-[10rem] truncate" title={book.author}>
                    {book.author}
                  </TableCell>
                  <TableCell className="px-5 py-0 text-secondary">{book.category}</TableCell>
                  <TableCell className="px-5 py-0 text-xs font-mono text-secondary max-w-[5rem] truncate">
                    {book.isbn}
                  </TableCell>
                  <TableCell className="px-5 py-0 text-secondary">{book.price}</TableCell>
                  <TableCell className="px-5 py-0 text-secondary text-center font-bold">{book.quantity}</TableCell>
                  <TableCell className="px-5 py-0 text-secondary text-center font-bold">{book.issuedQuantity}</TableCell>
                  <TableCell className="px-5 py-0 text-primary text-center font-bold">{book.quantity - book.issuedQuantity}</TableCell>
                  <TableCell className="px-5 py-0 text-xs font-medium text-primary">{book.shelf}</TableCell>
                  <TableCell className="px-5 py-0">
                    <Badge
                      className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold text-nowrap border h-auto ${book.status === "Available"
                        ? "bg-tertiary-fixed text-on-tertiary-fixed-variant border-tertiary-fixed-dim"
                        : book.status === "Out of Stock"
                          ? "bg-error-container text-error border-[#fed7d7]"
                          : "bg-[#fffbeb] text-[#92400e] border-[#fef3c7]"
                        }`}
                    >
                      {book.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-5 py-0 text-right relative select-none">
                    <div className="flex items-center justify-end gap-1.5 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <Button
                        onClick={() => onSelectBook(book)}
                        title="View Info"
                        className="p-1 text-secondary hover:text-primary hover:bg-surface-container rounded transition-all cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
                      >
                        <Info className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => onOpenEditBook(book)}
                        title="Modify Record"
                        className="p-1 text-secondary hover:text-primary hover:bg-surface-container rounded transition-all cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination footer */}
        <div className="p-4 bg-surface-container-lowest border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs select-none">
          <p className="text-secondary font-medium">
            Showing <span className="text-primary font-bold">{indexOfFirstRow + 1}</span> to{" "}
            <span className="text-primary font-bold">{Math.min(indexOfLastRow, totalEntries)}</span>{" "}
            of <span className="text-primary font-bold">{totalEntries}</span> entries
          </p>
          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <Button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer bg-transparent shadow-none p-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: totalPages }).map((_, pageIdx) => {
              const pageNum = pageIdx + 1;
              const isCurrent = pageNum === currentPage;
              return (
                <Button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 flex items-center justify-center rounded font-bold border transition-all cursor-pointer text-xs p-0 shadow-none ${isCurrent
                    ? "bg-primary text-white border-primary"
                    : "border-outline-variant text-secondary hover:bg-surface-container bg-transparent"
                    }`}
                >
                  {pageNum}
                </Button>
              );
            })}
            <Button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center border border-outline-variant rounded text-secondary hover:bg-surface-container disabled:opacity-30 disabled:pointer-events-none cursor-pointer bg-transparent shadow-none p-0"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
