import { NextResponse } from "next/server";
import { circulationService } from "@/lib/services/circulation.service";

export async function GET() {
  try {
    const records = await circulationService.getAllRecords();
    return NextResponse.json(records);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const record = await circulationService.issueBook(data);
    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    const isDuplicate = error.message?.startsWith("DUPLICATE_ISSUE:");
    const clientMessage = isDuplicate
      ? error.message.replace("DUPLICATE_ISSUE: ", "")
      : error.message;
    return NextResponse.json({ message: clientMessage }, { status: isDuplicate ? 409 : 400 });
  }
}
