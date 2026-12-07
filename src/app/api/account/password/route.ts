import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { passwordChangeSchema } from "@/lib/validations";

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to change your password." },
        { status: 401 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request data." },
        { status: 400 }
      );
    }

    const validation = passwordChangeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Please check your password information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = validation.data;

    if (Buffer.byteLength(newPassword, "utf8") > 72) {
      return NextResponse.json(
        { message: "New password is too long." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const user = await User.findById(session.user.id).select("+password");

    if (!user) {
      return NextResponse.json(
        { message: "User account not found." },
        { status: 404 }
      );
    }

    if (!user.password) {
      return NextResponse.json(
        {
          message:
            "This account uses Google sign-in and does not have a password to change.",
        },
        { status: 400 }
      );
    }

    const isCurrentPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isCurrentPasswordCorrect) {
      return NextResponse.json(
        { message: "Your current password is incorrect." },
        { status: 400 }
      );
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return NextResponse.json(
        {
          message: "Your new password must be different from your current password.",
        },
        { status: 400 }
      );
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    return NextResponse.json(
      { message: "Password changed successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Password change error:", error);

    return NextResponse.json(
      { message: "Failed to change password." },
      { status: 500 }
    );
  }
}