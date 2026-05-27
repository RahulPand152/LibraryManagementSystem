import { NextResponse } from "next/server";
import { s3Service } from "@/lib/services/s3.service";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const contentType = file.type || "application/octet-stream";
    const filename = file.name || "upload";

    const result = await s3Service.uploadFile(buffer, filename, contentType);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
