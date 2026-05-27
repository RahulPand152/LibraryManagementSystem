import { NextResponse } from "next/server";
import { circulationService } from "@/lib/services/circulation.service";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const record = await circulationService.returnBook(id);
    return NextResponse.json(record);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
