import { NextResponse } from "next/server";
import { bookService } from "@/lib/services/book.service";

export async function GET() {
  try {
    const books = await bookService.getAllBooks();
    return NextResponse.json(books);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const book = await bookService.createBook(data);
    return NextResponse.json(book, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
