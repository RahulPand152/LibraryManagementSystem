import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class BookRepository {
  async findAll() {
    return prisma.book.findMany({
      include: { category: true },
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    return prisma.book.findFirst({
      where: { id, deletedAt: null },
      include: { category: true },
    });
  }

  async create(data: Prisma.BookUncheckedCreateInput) {
    return prisma.book.create({
      data,
      include: { category: true },
    });
  }

  async update(id: string, data: Prisma.BookUncheckedUpdateInput) {
    return prisma.book.update({
      where: { id },
      data,
      include: { category: true },
    });
  }

  async softDelete(id: string) {
    return prisma.book.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async incrementIssued(id: string) {
    const book = await prisma.book.findUniqueOrThrow({ where: { id } });
    const newStatus = book.totalQuantity - book.issuedQuantity - 1 <= 0 ? "OUT_OF_STOCK" : "ISSUED";

    return prisma.book.update({
      where: { id },
      data: {
        issuedQuantity: { increment: 1 },
        status: newStatus as any,
      },
    });
  }

  async decrementIssued(id: string) {
    return prisma.book.update({
      where: { id },
      data: {
        issuedQuantity: { decrement: 1 },
        status: "AVAILABLE",
      },
    });
  }
}

export const bookRepository = new BookRepository();
