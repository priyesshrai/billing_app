import { MealPreference, MealType } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  // const superAdminEmail: string = "rishi@admin.com";
  // const superAdminPassword: string = "Rishi123@";

  // const existing = await prisma.admin.findUnique({
  //   where: { email: superAdminEmail },
  // });

  // if (existing) {
  //   console.log("Superadmin already exists. Skipping seed.");
  //   return;
  // }

  // console.log("Creating SUPERADMIN user...");

  // const hashedPassword = await bcrypt.hash(superAdminPassword, 10);

  // const admin = await prisma.admin.create({
  //   data: {
  //       name:"Rishi Khatri",
  //       email:superAdminEmail,
  //       password:hashedPassword
  //   },
  // });

  // console.log("SUPERADMIN created successfully:");
  // console.log("Email:", superAdminEmail);
  // console.log("Password:", superAdminPassword);
  // console.log("Account ID:", admin.id);

  const customers = await Promise.all([
    prisma.customer.upsert({
      where: {
        phone: "9569719493",
      },
      update: {},
      create: {
        adminId: "89dd30d2-97eb-471e-95d3-915bbe567b9f",
        name: "Priyesh rai",
        phone: "9569719493",
        location: "Mahmoorganj",
        mealPreference: MealPreference.DINNER_ONLY,
      },
    }),
    prisma.customer.upsert({
      where: {
        phone: "9000000002",
      },
      update: {},
      create: {
        adminId: "89dd30d2-97eb-471e-95d3-915bbe567b9f",
        name: "Amit Verma",
        phone: "9000000002",
        location: "Mahmoorganj",
        mealPreference: MealPreference.BOTH,
      },
    }),
  ]);

  for (const customer of customers) {
    await prisma.customerRate.createMany({
      data: [
        {
          customerId: customer.id,
          mealType: MealType.LUNCH,
          rate: 70,
        },
        {
          customerId: customer.id,
          mealType: MealType.DINNER,
          rate: 80,
        },
      ],
      skipDuplicates: true,
    });
  }
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  await prisma.mealEntry.createMany({
    data: [
      {
        customerId: customers[0].id,
        mealType: MealType.DINNER,
        date: yesterday,
        rate: 80,
      },
      {
        customerId: customers[1].id,
        mealType: MealType.LUNCH,
        date: yesterday,
        rate: 70,
      },
      {
        customerId: customers[1].id,
        mealType: MealType.DINNER,
        date: today,
        rate: 75,
      },
    ],
  });

  console.log("✅ Seeding completed");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error("Seed Error:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
