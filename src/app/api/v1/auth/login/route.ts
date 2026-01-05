import { isRateLimited } from "@/lib/limiter";
import prisma from "@/lib/prisma";
import { loginSchema } from "@/types/login";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many login attempts. Try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { data, success, error } = loginSchema.safeParse(body);
    if (!success) {
      return NextResponse.json(
        {
          error: z.prettifyError(error),
        },
        { status: 405 }
      );
    }

    const email = data.email.trim().toLowerCase();
    const password = data.password.trim();
    const user = await prisma.admin.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 403 });
    }
    const isPassCorrect = await bcrypt.compare(password, user.password);

    if (!isPassCorrect) {
      return NextResponse.json(
        { error: "Incorrect login Id or password" },
        { status: 403 }
      );
    }
    const token = jwt.sign(
      {
        sub: user.id,
        name: user.name,
        email: user.email,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    const cookieStore = await cookies();
    const ONE_DAY = 60 * 60 * 24;
    const SEVEN_DAYS = ONE_DAY * 7;
    cookieStore.set("app_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SEVEN_DAYS,
      expires: new Date(Date.now() + SEVEN_DAYS * 1000),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Login success...!",
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: err.message || "Invalid credentials" },
      { status: 401 }
    );
  }
}
