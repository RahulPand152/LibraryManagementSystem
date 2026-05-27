import { NextResponse } from "next/server";
import { studentService } from "@/lib/services/student.service";

export async function GET() {
  try {
    const students = await studentService.getAllStudents();
    return NextResponse.json(students);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const student = await studentService.createStudent(data);
    return NextResponse.json(student, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
