import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class CirculationRepository {
  async findAll() {
    return prisma.circulationRecord.findMany({
      include: {
        book: true,
        student: true,
      },
      orderBy: { issueDate: "desc" },
    });
  }

  async findById(id: string) {
    return prisma.circulationRecord.findUnique({
      where: { id },
      include: { book: true, student: true },
    });
  }

  async create(data: Prisma.CirculationRecordUncheckedCreateInput) {
    return prisma.circulationRecord.create({
      data,
      include: { book: true, student: true },
    });
  }

  async findActiveByStudentAndBook(studentId: string, bookId: string) {
    return prisma.circulationRecord.findFirst({
      where: {
        studentId,
        bookId,
        status: { not: "RETURNED" },
      },
    });
  }

  async update(id: string, data: Prisma.CirculationRecordUncheckedUpdateInput) {
    return prisma.circulationRecord.update({
      where: { id },
      data,
      include: { book: true, student: true },
    });
  }
}

export const circulationRepository = new CirculationRepository();
