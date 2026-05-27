/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  isbn: string;
  price: string;
  quantity: number;
  issuedQuantity: number;
  shelf: string;
  status: "Available" | "Issued" | "Out of Stock";
  publisher?: string;
  edition?: string;
  coverImage?: string; // base64 data URL or remote URL
}

export interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  status: "Active" | "Suspended" | "Graduated";
  initials: string;
}

export interface CirculationRecord {
  id: string;
  issueCode?: string;
  studentId: string;
  studentName: string;
  bookId: string;
  bookTitle: string;
  issueDate: string;
  dueDate: string;
  status: "ON TIME" | "OVERDUE" | "RETURNED";
  daysRemaining: number;
}

export interface ActivityLog {
  id: string;
  type: "issue" | "return" | "student_add" | "book_add";
  title: string;
  description: string;
  timestamp: string;
}

export type ViewType = "dashboard" | "books" | "users" | "circulation";
