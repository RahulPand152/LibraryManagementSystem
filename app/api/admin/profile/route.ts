import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, oldPassword, newPassword } = body;

    if (!oldPassword) {
      return NextResponse.json({ message: "Current password is required." }, { status: 400 });
    }

    const admin = await prisma.admin.findUnique({
      where: { id: (session.user as any).id },
    });

    if (!admin) {
      return NextResponse.json({ message: "Admin not found." }, { status: 404 });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(oldPassword, admin.password);
    if (!isPasswordValid) {
      return NextResponse.json({ message: "Incorrect current password." }, { status: 400 });
    }

    // Prepare update data
    const updateData: any = {
      name: name || admin.name,
      email: email || admin.email,
    };

    // Hash new password if provided
    if (newPassword && newPassword.length >= 6) {
      updateData.password = await bcrypt.hash(newPassword, 12);
    } else if (newPassword && newPassword.length < 6) {
      return NextResponse.json({ message: "New password must be at least 6 characters long." }, { status: 400 });
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: updateData,
    });

    return NextResponse.json({ message: "Profile updated successfully." });

  } catch (error: any) {
    console.error("Profile update error:", error);
    return NextResponse.json({ message: "Internal server error." }, { status: 500 });
  }
}
