const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

async function main() {
  const prisma = new PrismaClient();
  try {
    const DEMO_PASSWORD = 'Test@1234';
    const users = [
      { name: 'System Admin', email: 'admin@sdms.com', role: 'ADMIN' },
      { name: 'Operations Manager', email: 'manager@sdms.com', role: 'MANAGER' },
      { name: 'Field Salesman', email: 'salesman@sdms.com', role: 'SALESMAN' },
    ];

    const existing = await prisma.user.findMany({ select: { email: true } });
    const existingEmails = new Set(existing.map(({ email }) => email.toLowerCase()));
    const missing = users.filter(({ email }) => !existingEmails.has(email.toLowerCase()));

    if (missing.length === 0) {
      console.log(JSON.stringify({ created: [], skipped: users.length }));
      return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const created = [];

    for (const user of missing) {
      const createdUser = await prisma.user.create({
        data: {
          name: user.name,
          email: user.email.toLowerCase(),
          role: user.role,
          passwordHash,
          isActive: true,
        },
        select: { email: true, role: true },
      });
      created.push(createdUser);
    }

    console.log(JSON.stringify({ created, skipped: users.length - created.length }));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
