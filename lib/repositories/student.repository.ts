import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class StudentRepository {
  async findAll() {
    return prisma.student.findMany({
      include: { department: true },
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    return prisma.student.findFirst({
      where: { id, deletedAt: null },
      include: { department: true },
    });
  }

  async create(data: Prisma.StudentUncheckedCreateInput) {
    return prisma.student.create({
      data,
      include: { department: true },
    });
  }

  async update(id: string, data: Prisma.StudentUncheckedUpdateInput) {
    return prisma.student.update({
      where: { id },
      data,
      include: { department: true },
    });
  }

  async softDelete(id: string) {
    return prisma.student.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

export const studentRepository = new StudentRepository();
