import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { Role } from "@prisma/client";

const DEMO_PASSWORD = "Test@1234";

const DEMO_USERS = [
  {
    name: "System Admin",
    email: "admin@sdms.com",
    role: Role.ADMIN,
  },
  {
    name: "Operations Manager",
    email: "manager@sdms.com",
    role: Role.MANAGER,
  },
  {
    name: "Field Salesman",
    email: "salesman@sdms.com",
    role: Role.SALESMAN,
  },
] as const;

export async function ensureDefaultUsers() {
  const existingUsers = await prisma.user.findMany({
    select: { email: true },
  });

  const existingEmails = new Set(existingUsers.map(({ email }) => email.toLowerCase()));
  const missingUsers = DEMO_USERS.filter(({ email }) => !existingEmails.has(email.toLowerCase()));

  if (missingUsers.length === 0) {
    return [];
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const createdUsers = [] as Array<{ email: string; role: Role }>;
  for (const user of missingUsers) {
    const createdUser = await prisma.user.create({
      data: {
        name: user.name,
        email: user.email.toLowerCase(),
        role: user.role,
        passwordHash,
        isActive: true,
      },
      select: {
        email: true,
        role: true,
      },
    });

    createdUsers.push(createdUser);
  }

  return createdUsers;
}
