import { MealPreference, MealType } from "@/app/generated/prisma/enums";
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

    const { data, success, error } = userSchema.safeParse(body.customer);
    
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

    await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.create({
        data: {
          name: data.name.trim(),
          phone: data.phone.trim(),
          location: data.location?.trim(),
          mealPreference: data.mealType as MealPreference,
          adminId: validUser.sub,
        },
      });

      const ratesToCreate = [];

      if (data.mealType !== "DINNER_ONLY") {
        ratesToCreate.push({
          customerId: customer.id,
          mealType: "LUNCH" as MealType,
          rate: data.rate,
        });
      }

      if (data.mealType !== "LUNCH_ONLY") {
        ratesToCreate.push({
          customerId: customer.id,
          mealType: "DINNER" as MealType,
          rate: data.rate,
        });
      }

      if (ratesToCreate.length > 0) {
        await tx.customerRate.createMany({
          data: ratesToCreate,
        });
      }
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

//getting all customer
export async function GET(req: NextRequest) {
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
    const page = Math.max(Number(searchParams.get("page")) || 1, 1);
    const limit = Math.min(
      Math.max(Number(searchParams.get("limit")) || 10, 1),
      50
    );
    const state = (searchParams.get("state") || "active").toLowerCase();
    const mealType = searchParams.get("meal") || "BOTH";
    const skip = (page - 1) * limit;
    const isActive = state === "inactive" ? false : true;

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where: {
          adminId: validUser.sub,
          isActive,
          mealPreference: mealType as MealPreference,
        },
        include: {
          rates: true,
          bills: {
            orderBy: { generatedAt: "desc" },
            take: 3,
          },
          meals: {
            orderBy: { date: "desc" },
            take: 3,
            select: {
              id: true,
              mealType: true,
              date: true,
              rate: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),

      prisma.customer.count({
        where: {
          adminId: validUser.sub,
          isActive,
        },
      }),
    ]);

    const pageCount = Math.ceil(total / limit);

    return NextResponse.json(
      {
        data: customers,
        pagination: {
          page,
          limit,
          total,
          totalPages: pageCount,
          hasMore: page < pageCount,
          nextPage: page < pageCount ? page + 1 : null,
          prevPage: page > 1 ? page - 1 : null,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Customer fetching error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 401 }
    );
  }
}
