import { prisma } from "@/lib/prisma";

export class DashboardRepository {
  async getStats() {
    const totalBooks = await prisma.book.aggregate({
      where: { deletedAt: null },
      _sum: { totalQuantity: true },
    });

    const issuedBooks = await prisma.book.aggregate({
      where: { deletedAt: null },
      _sum: { issuedQuantity: true },
    });

    const totalStudents = await prisma.student.count({
      where: { deletedAt: null },
    });

    const activeStudents = await prisma.student.count({
      where: { deletedAt: null, status: "ACTIVE" },
    });

    return {
      totalBooks: totalBooks._sum.totalQuantity || 0,
      issuedBooks: issuedBooks._sum.issuedQuantity || 0,
      totalStudents,
      activeStudents,
    };
  }

  async getRecentActivity() {
    return prisma.activityLog.findMany({
      orderBy: { timestamp: "desc" },
      take: 10,
    });
  }
  
  async addActivityLog(type: any, title: string, description: string) {
     return prisma.activityLog.create({
         data: {
             type,
             title,
             description
         }
     })
  }
}

export const dashboardRepository = new DashboardRepository();
