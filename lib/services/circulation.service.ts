import { circulationRepository } from "../repositories/circulation.repository";
import { bookRepository } from "../repositories/book.repository";
import { dashboardRepository } from "../repositories/dashboard.repository";
import { CirculationRecord as FrontendCirculationRecord } from "@/types";

function mapCirculationToFrontend(record: any): FrontendCirculationRecord {
  return {
    id: record.id,
    studentId: record.student?.studentCode || record.studentId,
    studentName: record.student?.name || "Unknown",
    bookId: record.book?.id || record.bookId,
    bookTitle: record.book?.title || "Unknown",
    issueDate: record.issueDate.toISOString(),
    dueDate: record.dueDate.toISOString(),
    status: record.status === "ON_TIME" ? "ON TIME" : record.status,
    daysRemaining: record.daysRemaining,
  };
}

export class CirculationService {
  async getAllRecords() {
    const records = await circulationRepository.findAll();
    return records.map(mapCirculationToFrontend);
  }

  async issueBook(data: Partial<FrontendCirculationRecord> & { issueCode: string }) {
    // 0. Guard: prevent duplicate active issue for same student + book
    const existing = await circulationRepository.findActiveByStudentAndBook(data.studentId!, data.bookId!);
    if (existing) {
      throw new Error(`DUPLICATE_ISSUE: This student already has an active issue for book ID "${data.bookId}". The book must be returned before it can be issued again.`);
    }

    // 1. Issue the book (decrements available, increments issued count)
    await bookRepository.incrementIssued(data.bookId!);

    // 2. Create circulation record
    const record = await circulationRepository.create({
      issueCode: data.issueCode,
      studentId: data.studentId!,
      bookId: data.bookId!,
      dueDate: new Date(data.dueDate!),
      status: "ON_TIME",
      daysRemaining: 15,
    });

    // 3. Log activity
    await dashboardRepository.addActivityLog("BOOK_ISSUED", "Book Issued", `Record ${record.issueCode}`);

    return mapCirculationToFrontend(await circulationRepository.findById(record.id));
  }

  async returnBook(recordId: string) {
    // 1. Get record
    const record = await circulationRepository.findById(recordId);
    if (!record || record.status === "RETURNED") {
      throw new Error("Invalid record or already returned");
    }

    // 2. Update record status
    const updatedRecord = await circulationRepository.update(recordId, {
      status: "RETURNED",
      returnDate: new Date(),
    });

    // 3. Decrement issued count on book
    await bookRepository.decrementIssued(record.bookId);

    // 4. Log activity
    await dashboardRepository.addActivityLog("BOOK_RETURNED", "Book Returned", `Record ${record.issueCode}`);

    return mapCirculationToFrontend(updatedRecord);
  }
}

export const circulationService = new CirculationService();
