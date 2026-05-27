import { studentRepository } from "../repositories/student.repository";
import { dashboardRepository } from "../repositories/dashboard.repository";
import { prisma } from "@/lib/prisma";
import { Student } from "@/types";

function mapStudentToFrontend(prismaStudent: any): Student {
  return {
    id: prismaStudent.id,
    name: prismaStudent.name,
    email: prismaStudent.email,
    department: prismaStudent.department?.name || "Unknown",
    status: prismaStudent.status === "ACTIVE" ? "Active" : prismaStudent.status === "SUSPENDED" ? "Suspended" : "Graduated",
    initials: prismaStudent.initials,
  };
}

export class StudentService {
  async getAllStudents() {
    const students = await studentRepository.findAll();
    return students.map(mapStudentToFrontend);
  }

  async getStudentById(id: string) {
    const student = await studentRepository.findById(id);
    return student ? mapStudentToFrontend(student) : null;
  }

  private async getDepartmentId(departmentName: string) {
    let dept = await prisma.department.findUnique({ where: { name: departmentName } });
    if (!dept) {
      dept = await prisma.department.create({ data: { name: departmentName } });
    }
    return dept.id;
  }

  async createStudent(data: Partial<Student>) {
    const departmentId = await this.getDepartmentId(data.department || "Unknown");
    
    const count = await prisma.student.count();
    const studentCode = `STU-${String(count + 1).padStart(4, '0')}`;

    const student = await studentRepository.create({
      studentCode,
      name: data.name!,
      email: data.email!,
      initials: data.initials || data.name!.substring(0, 2).toUpperCase(),
      departmentId,
      status: data.status === "Active" ? "ACTIVE" : data.status === "Suspended" ? "SUSPENDED" : "GRADUATED",
    });
    
    await dashboardRepository.addActivityLog("STUDENT_ADDED", "New Student Added", `Added ${student.name}`);
    return mapStudentToFrontend(student);
  }

  async updateStudent(id: string, data: Partial<Student>) {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email;
    if (data.initials) updateData.initials = data.initials;
    if (data.status) updateData.status = data.status === "Active" ? "ACTIVE" : data.status === "Suspended" ? "SUSPENDED" : "GRADUATED";
    if (data.department) {
      updateData.departmentId = await this.getDepartmentId(data.department);
    }

    const student = await studentRepository.update(id, updateData);
    await dashboardRepository.addActivityLog("STUDENT_UPDATED", "Student Updated", `Updated ${student.name}`);
    return mapStudentToFrontend(student);
  }

  async deleteStudent(id: string) {
    return studentRepository.softDelete(id);
  }
}

export const studentService = new StudentService();
