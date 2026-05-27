import { bookRepository } from "../repositories/book.repository";
import { dashboardRepository } from "../repositories/dashboard.repository";
import { prisma } from "@/lib/prisma";
import { Book } from "@/types";

function mapBookToFrontend(prismaBook: any): Book {
  return {
    id: prismaBook.id,
    title: prismaBook.title,
    author: prismaBook.author,
    category: prismaBook.category?.name || "Uncategorized",
    isbn: prismaBook.isbn,
    price: String(prismaBook.price),
    quantity: prismaBook.totalQuantity,
    issuedQuantity: prismaBook.issuedQuantity,
    shelf: prismaBook.shelfLocation,
    status: prismaBook.status === "AVAILABLE" ? "Available" : prismaBook.status === "ISSUED" ? "Issued" : "Out of Stock",
    publisher: prismaBook.publisher || undefined,
    edition: prismaBook.edition || undefined,
    coverImage: prismaBook.coverImageUrl || undefined,
  };
}

export class BookService {
  async getAllBooks() {
    const books = await bookRepository.findAll();
    return books.map(mapBookToFrontend);
  }

  async getBookById(id: string) {
    const book = await bookRepository.findById(id);
    return book ? mapBookToFrontend(book) : null;
  }

  private async getCategoryId(categoryName: string) {
    let cat = await prisma.category.findUnique({ where: { name: categoryName } });
    if (!cat) {
      cat = await prisma.category.create({ data: { name: categoryName } });
    }
    return cat.id;
  }

  async createBook(data: Partial<Book>) {
    const categoryId = await this.getCategoryId(data.category || "Uncategorized");
    
    // Generate a new ID like BK-0123
    const count = await prisma.book.count();
    const newId = `BK-${String(count + 1).padStart(4, '0')}`;

    const book = await bookRepository.create({
      id: data.id || newId,
      title: data.title!,
      author: data.author!,
      isbn: data.isbn!,
      price: data.price ? parseFloat(data.price.replace(/[^0-9.]/g, '')) : 0,
      totalQuantity: data.quantity || 1,
      shelfLocation: data.shelf!,
      publisher: data.publisher,
      edition: data.edition,
      coverImageUrl: data.coverImage,
      categoryId,
      status: data.quantity && data.quantity > 0 ? "AVAILABLE" : "OUT_OF_STOCK",
    });
    
    await dashboardRepository.addActivityLog("BOOK_ADDED", "Book Added", `Added ${book.title}`);
    return mapBookToFrontend(book);
  }

  async updateBook(id: string, data: Partial<Book>) {
    const updateData: any = {};
    if (data.title) updateData.title = data.title;
    if (data.author) updateData.author = data.author;
    if (data.isbn) updateData.isbn = data.isbn;
    if (data.price) updateData.price = parseFloat(data.price.replace(/[^0-9.]/g, ''));
    if (data.quantity !== undefined) updateData.totalQuantity = data.quantity;
    if (data.shelf) updateData.shelfLocation = data.shelf;
    if (data.publisher !== undefined) updateData.publisher = data.publisher;
    if (data.edition !== undefined) updateData.edition = data.edition;
    if (data.coverImage !== undefined) updateData.coverImageUrl = data.coverImage;
    if (data.category) {
      updateData.categoryId = await this.getCategoryId(data.category);
    }
    
    const book = await bookRepository.update(id, updateData);
    await dashboardRepository.addActivityLog("BOOK_UPDATED", "Book Updated", `Updated ${book.title}`);
    return mapBookToFrontend(book);
  }

  async deleteBook(id: string) {
    const book = await bookRepository.softDelete(id);
    await dashboardRepository.addActivityLog("BOOK_DELETED", "Book Deleted", `Deleted ${book.title}`);
    return mapBookToFrontend(book);
  }
}

export const bookService = new BookService();
