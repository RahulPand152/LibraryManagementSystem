import { NextResponse } from "next/server";
import { dashboardRepository } from "@/lib/repositories/dashboard.repository";

const activityTypeMap: Record<string, string> = {
  BOOK_ADDED: "book_add",
  BOOK_UPDATED: "book_add",
  BOOK_DELETED: "book_add",
  BOOK_ISSUED: "issue",
  BOOK_RETURNED: "return",
  STUDENT_ADDED: "student_add",
  STUDENT_UPDATED: "student_add",
};

export async function GET() {
  try {
    const stats = await dashboardRepository.getStats();
    const rawActivity = await dashboardRepository.getRecentActivity();

    // Map Prisma ActivityLog to frontend ActivityLog shape
    const activity = rawActivity.map((log) => ({
      id: log.id,
      type: activityTypeMap[log.type] || "book_add",
      title: log.title,
      description: log.description,
      timestamp: log.timestamp.toISOString(),
    }));

    return NextResponse.json({ stats, activity });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
