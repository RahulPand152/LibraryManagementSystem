/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book, Student, CirculationRecord, ActivityLog } from "./types";

export const INITIAL_BOOKS: Book[] = [
  {
    id: "BK-0234",
    title: "Introduction to Algorithms",
    author: "Cormen, Leiserson et al.",
    category: "Computer Science",
    isbn: "978-0-13-468599-1",
    price: "NPR 24.99",
    quantity: 5,
    issuedQuantity: 1,
    shelf: "C-04/R-2",
    status: "Available",
    publisher: "MIT Press",
    edition: "4th Edition"
  },
  {
    id: "BK-0235",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "Literature",
    isbn: "978-0-74-327356-5",
    price: "NPR 19.50",
    quantity: 0,
    issuedQuantity: 0,
    shelf: "L-02/R-5",
    status: "Out of Stock",
    publisher: "Scribner",
    edition: "Reissue Edition"
  },
  {
    id: "BK-0236",
    title: "Sapiens: A Brief History",
    author: "Yuval Noah Harari",
    category: "History",
    isbn: "978-0-06-231611-0",
    price: "NPR 45.00",
    quantity: 12,
    issuedQuantity: 1,
    shelf: "H-01/R-1",
    status: "Issued",
    publisher: "Harper",
    edition: "1st Edition"
  },
  {
    id: "BK-0237",
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Computer Science",
    isbn: "978-0-13-235088-4",
    price: "NPR 29.99",
    quantity: 8,
    issuedQuantity: 1,
    shelf: "C-04/R-3",
    status: "Available",
    publisher: "Prentice Hall",
    edition: "1st Edition"
  },
  {
    id: "BK-0238",
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt",
    category: "Computer Science",
    isbn: "978-0-13-595705-9",
    price: "NPR 34.50",
    quantity: 4,
    issuedQuantity: 1,
    shelf: "C-04/R-4",
    status: "Available",
    publisher: "Addison-Wesley",
    edition: "20th Anniversary Edition"
  }
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: "STU-1087",
    name: "Ramesh Kumar Sharma",
    email: "ramesh@uni.edu",
    department: "Computer Science",
    status: "Active",
    initials: "RK"
  },
  {
    id: "STU-1092",
    name: "Sarah Miller",
    email: "s.miller@uni.edu",
    department: "Architecture",
    status: "Active",
    initials: "SM"
  },
  {
    id: "STU-1105",
    name: "Anita Lakshmi",
    email: "anita.l@uni.edu",
    department: "Biotechnology",
    status: "Suspended",
    initials: "AL"
  },
  {
    id: "STU-1118",
    name: "James Donovan",
    email: "j.donovan@uni.edu",
    department: "Mechanical Eng.",
    status: "Active",
    initials: "JD"
  },
  {
    id: "STU-1124",
    name: "Clara Chen",
    email: "chen.clara@uni.edu",
    department: "Economics",
    status: "Graduated",
    initials: "CC"
  },
  {
    id: "STU-1130",
    name: "Peter Brooks",
    email: "p.brooks@uni.edu",
    department: "English Literature",
    status: "Active",
    initials: "PB"
  }
];

export const INITIAL_CIRCULATION: CirculationRecord[] = [
  {
    id: "ISS-2026-0042",
    studentId: "STU-1087",
    studentName: "Ramesh Kumar Sharma",
    bookId: "BK-0234",
    bookTitle: "Introduction to Algorithms",
    issueDate: "2026-05-21",
    dueDate: "2026-06-05",
    status: "ON TIME",
    daysRemaining: 12
  },
  {
    id: "ISS-2026-0038",
    studentId: "STU-1105",
    studentName: "Priya Das",
    bookId: "BK-0238",
    bookTitle: "The Pragmatic Programmer",
    issueDate: "2026-05-10",
    dueDate: "2026-05-25",
    status: "OVERDUE",
    daysRemaining: -1
  },
  {
    id: "ISS-2026-0045",
    studentId: "STU-1118",
    studentName: "James Donovan",
    bookId: "BK-0237",
    bookTitle: "Clean Code",
    issueDate: "2026-05-22",
    dueDate: "2026-06-06",
    status: "ON TIME",
    daysRemaining: 14
  },
  {
    id: "ISS-2026-0048",
    studentId: "STU-1092",
    studentName: "Sarah Miller",
    bookId: "BK-0236",
    bookTitle: "Sapiens: A Brief History",
    issueDate: "2026-05-24",
    dueDate: "2026-06-08",
    status: "ON TIME",
    daysRemaining: 15
  }
];

export const INITIAL_ACTIVITY: ActivityLog[] = [
  {
    id: "LOG-001",
    type: "issue",
    title: "Book Issued",
    description: "ISBN: 978-3-16-148410-0",
    timestamp: "21 May 2026 10:42"
  },
  {
    id: "LOG-002",
    type: "return",
    title: "Book Returned",
    description: "Student ID: #ST-8821",
    timestamp: "21 May 2026 09:15"
  },
  {
    id: "LOG-003",
    type: "student_add",
    title: "New Student Added",
    description: "Marcus Aurelius",
    timestamp: "20 May 2026 16:30"
  }
];

export const CATEGORIES = [
  "All Categories",
  "Computer Science",
  "Literature",
  "History",
  "Mathematics",
  "Biotechnology"
];

export const STATUS_LIST = [
  "All Status",
  "Available",
  "Issued",
  "Out of Stock"
];

export const STUDENT_STATUS_LIST = [
  "All Status",
  "Active",
  "Suspended",
  "Graduated"
];

export const DEPARTMENTS = [
  "All Departments",
  "Computer Science",
  "Architecture",
  "Biotechnology",
  "Mechanical Eng.",
  "Economics",
  "English Literature"
];
