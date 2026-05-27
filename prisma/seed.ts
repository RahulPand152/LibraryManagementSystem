/**
 * prisma/seed.ts
 * Populates the database with initial data matching
 * the INITIAL_BOOKS, INITIAL_STUDENTS, and INITIAL_CIRCULATION
 * constants from the frontend data.ts file.
 *
 * Run with: npx prisma db seed
 */

import { PrismaClient, BookStatus, StudentStatus, CirculationStatus, ActivityType, AdminRole } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ----------------------------------------------------------
  // 1. CATEGORIES
  // ----------------------------------------------------------
  const categoryNames = [
    "Computer Science",
    "Literature",
    "History",
    "Mathematics",
    "Biotechnology",
  ];

  const categories = await Promise.all(
    categoryNames.map((name) =>
      prisma.category.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    )
  );

  const catMap = Object.fromEntries(categories.map((c) => [c.name, c.id]));
  console.log(`✅ ${categories.length} categories seeded.`);

  // ----------------------------------------------------------
  // 2. DEPARTMENTS
  // ----------------------------------------------------------
  const departmentNames = [
    "Computer Science",
    "Architecture",
    "Biotechnology",
    "Mechanical Eng.",
    "Economics",
    "English Literature",
  ];

  const departments = await Promise.all(
    departmentNames.map((name) =>
      prisma.department.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    )
  );

  const deptMap = Object.fromEntries(departments.map((d) => [d.name, d.id]));
  console.log(`✅ ${departments.length} departments seeded.`);

  // ----------------------------------------------------------
  // 3. ADMIN USER
  // ----------------------------------------------------------
  const hashedPassword = await hash("admin123", 12);
  const admin = await prisma.admin.upsert({
    where: { email: "admin@svslibrary.edu" },
    update: {},
    create: {
      name: "Library Administrator",
      email: "admin@svslibrary.edu",
      password: hashedPassword,
      role: AdminRole.SUPER_ADMIN,
    },
  });
  console.log(`✅ Admin seeded: ${admin.email}`);

  // ----------------------------------------------------------
  // 4. BOOKS
  // ----------------------------------------------------------
  const booksData = [
    {
      id: "BK-0234",
      title: "Introduction to Algorithms",
      author: "Cormen, Leiserson et al.",
      isbn: "978-0-13-468599-1",
      price: 24.99,
      totalQuantity: 5,
      issuedQuantity: 1,
      shelfLocation: "C-04/R-2",
      status: BookStatus.AVAILABLE,
      publisher: "MIT Press",
      edition: "4th Edition",
      categoryName: "Computer Science",
    },
    {
      id: "BK-0235",
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      isbn: "978-0-74-327356-5",
      price: 19.50,
      totalQuantity: 0,
      issuedQuantity: 0,
      shelfLocation: "L-02/R-5",
      status: BookStatus.OUT_OF_STOCK,
      publisher: "Scribner",
      edition: "Reissue Edition",
      categoryName: "Literature",
    },
    {
      id: "BK-0236",
      title: "Sapiens: A Brief History",
      author: "Yuval Noah Harari",
      isbn: "978-0-06-231611-0",
      price: 45.00,
      totalQuantity: 12,
      issuedQuantity: 1,
      shelfLocation: "H-01/R-1",
      status: BookStatus.ISSUED,
      publisher: "Harper",
      edition: "1st Edition",
      categoryName: "History",
    },
    {
      id: "BK-0237",
      title: "Clean Code",
      author: "Robert C. Martin",
      isbn: "978-0-13-235088-4",
      price: 29.99,
      totalQuantity: 8,
      issuedQuantity: 1,
      shelfLocation: "C-04/R-3",
      status: BookStatus.AVAILABLE,
      publisher: "Prentice Hall",
      edition: "1st Edition",
      categoryName: "Computer Science",
    },
    {
      id: "BK-0238",
      title: "The Pragmatic Programmer",
      author: "Andrew Hunt",
      isbn: "978-0-13-595705-9",
      price: 34.50,
      totalQuantity: 4,
      issuedQuantity: 1,
      shelfLocation: "C-04/R-4",
      status: BookStatus.AVAILABLE,
      publisher: "Addison-Wesley",
      edition: "20th Anniversary Edition",
      categoryName: "Computer Science",
    },
  ];

  for (const b of booksData) {
    await prisma.book.upsert({
      where: { id: b.id },
      update: {},
      create: {
        id: b.id,
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        price: b.price,
        totalQuantity: b.totalQuantity,
        issuedQuantity: b.issuedQuantity,
        shelfLocation: b.shelfLocation,
        status: b.status,
        publisher: b.publisher,
        edition: b.edition,
        categoryId: catMap[b.categoryName],
      },
    });
  }
  console.log(`✅ ${booksData.length} books seeded.`);

  // ----------------------------------------------------------
  // 5. STUDENTS
  // ----------------------------------------------------------
  const studentsData = [
    { studentCode: "STU-1087", name: "Ramesh Kumar Sharma", email: "ramesh@uni.edu", initials: "RK", status: StudentStatus.ACTIVE,    departmentName: "Computer Science" },
    { studentCode: "STU-1092", name: "Sarah Miller",        email: "s.miller@uni.edu", initials: "SM", status: StudentStatus.ACTIVE,    departmentName: "Architecture" },
    { studentCode: "STU-1105", name: "Anita Lakshmi",       email: "anita.l@uni.edu",  initials: "AL", status: StudentStatus.SUSPENDED, departmentName: "Biotechnology" },
    { studentCode: "STU-1118", name: "James Donovan",       email: "j.donovan@uni.edu", initials: "JD", status: StudentStatus.ACTIVE,    departmentName: "Mechanical Eng." },
    { studentCode: "STU-1124", name: "Clara Chen",          email: "chen.clara@uni.edu", initials: "CC", status: StudentStatus.GRADUATED, departmentName: "Economics" },
    { studentCode: "STU-1130", name: "Peter Brooks",        email: "p.brooks@uni.edu", initials: "PB", status: StudentStatus.ACTIVE,    departmentName: "English Literature" },
  ];

  const studentIdMap: Record<string, string> = {};
  for (const s of studentsData) {
    const student = await prisma.student.upsert({
      where: { studentCode: s.studentCode },
      update: {},
      create: {
        studentCode: s.studentCode,
        name: s.name,
        email: s.email,
        initials: s.initials,
        status: s.status,
        departmentId: deptMap[s.departmentName],
      },
    });
    studentIdMap[s.studentCode] = student.id;
  }
  console.log(`✅ ${studentsData.length} students seeded.`);

  // ----------------------------------------------------------
  // 6. CIRCULATION RECORDS
  // ----------------------------------------------------------
  const circulationData = [
    { issueCode: "ISS-2026-0042", studentCode: "STU-1087", bookId: "BK-0234", issueDate: new Date("2026-05-21"), dueDate: new Date("2026-06-05"), status: CirculationStatus.ON_TIME,  daysRemaining: 12 },
    { issueCode: "ISS-2026-0038", studentCode: "STU-1105", bookId: "BK-0238", issueDate: new Date("2026-05-10"), dueDate: new Date("2026-05-25"), status: CirculationStatus.OVERDUE,  daysRemaining: -1 },
    { issueCode: "ISS-2026-0045", studentCode: "STU-1118", bookId: "BK-0237", issueDate: new Date("2026-05-22"), dueDate: new Date("2026-06-06"), status: CirculationStatus.ON_TIME,  daysRemaining: 14 },
    { issueCode: "ISS-2026-0048", studentCode: "STU-1092", bookId: "BK-0236", issueDate: new Date("2026-05-24"), dueDate: new Date("2026-06-08"), status: CirculationStatus.ON_TIME,  daysRemaining: 15 },
  ];

  for (const c of circulationData) {
    await prisma.circulationRecord.upsert({
      where: { issueCode: c.issueCode },
      update: {},
      create: {
        issueCode: c.issueCode,
        studentId: studentIdMap[c.studentCode],
        bookId: c.bookId,
        issueDate: c.issueDate,
        dueDate: c.dueDate,
        status: c.status,
        daysRemaining: c.daysRemaining,
      },
    });
  }
  console.log(`✅ ${circulationData.length} circulation records seeded.`);

  // ----------------------------------------------------------
  // 7. ACTIVITY LOGS
  // ----------------------------------------------------------
  await prisma.activityLog.createMany({
    data: [
      { type: ActivityType.BOOK_ISSUED,   title: "Book Issued",       description: "ISBN: 978-3-16-148410-0", adminId: admin.id },
      { type: ActivityType.BOOK_RETURNED, title: "Book Returned",     description: "Student ID: #ST-8821",    adminId: admin.id },
      { type: ActivityType.STUDENT_ADDED, title: "New Student Added", description: "Marcus Aurelius",         adminId: admin.id },
    ],
    skipDuplicates: true,
  });
  console.log("✅ Activity logs seeded.");

  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
