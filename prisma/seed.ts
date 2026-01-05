import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const superAdminEmail: string = "rishi@admin.com";
  const superAdminPassword: string = "Rishi123@";

  const existing = await prisma.admin.findUnique({
    where: { email: superAdminEmail },
  });

  if (existing) {
    console.log("Superadmin already exists. Skipping seed.");
    return;
  }

  console.log("Creating SUPERADMIN user...");

  const hashedPassword = await bcrypt.hash(superAdminPassword, 10);

  const admin = await prisma.admin.create({
    data: {
        name:"Rishi Khatri",
        email:superAdminEmail,
        password:hashedPassword
    },
  });

  console.log("SUPERADMIN created successfully:");
  console.log("Email:", superAdminEmail);
  console.log("Password:", superAdminPassword);
  console.log("Account ID:", admin.id);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error("Seed Error:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
