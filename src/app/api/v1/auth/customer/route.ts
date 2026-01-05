import { isRateLimited } from "@/lib/limiter";
import prisma from "@/lib/prisma";
import { verifyUser } from "@/lib/verifyUser";
import { userSchema } from "@/types/login";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

//creating customer.
export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many login attempts. Try again later." },
        { status: 429 }
      );
    }
    const token = req.cookies.get("app_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const validUser = verifyUser(token);
    if (!validUser || !validUser.sub) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { data, success, error } = userSchema.safeParse(body);

    if (!success) {
      return NextResponse.json(
        {
          error: z.prettifyError(error),
        },
        { status: 400 }
      );
    }

    const existingCustomer = await prisma.customer.findFirst({
      where: {
        adminId: validUser.sub,
        phone: data.phone.trim(),
      },
    });

    if (existingCustomer) {
      return NextResponse.json(
        { error: "Customer already exists with this phone number" },
        { status: 409 }
      );
    }
    await prisma.customer.create({
      data: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        location: data.location.trim(),
        adminId: validUser.sub,
      },
    });
    return NextResponse.json(
      {
        message: "Customer created successfully",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 401 }
    );
  }
}

//deleting customer
export async function DELETE(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many login attempts. Try again later." },
        { status: 429 }
      );
    }
    const token = req.cookies.get("app_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const validUser = verifyUser(token);
    if (!validUser || !validUser.sub) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const customerId = searchParams.get("user_id")?.trim() || "";

    if (!customerId) {
      return NextResponse.json(
        { error: "Customer id is required" },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        adminId: validUser.sub,
        isActive: true,
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    await prisma.customer.update({
      where: { id: customerId },
      data: { isActive: false },
    });

    return NextResponse.json(
      { message: "Customer removed successfully" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Customer delete error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 401 }
    );
  }
}
