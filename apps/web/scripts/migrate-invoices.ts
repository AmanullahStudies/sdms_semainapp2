import { PrismaClient } from "@prisma/client";
import * as fs from "fs";

if (fs.existsSync(".env.local")) {
  const envConfig = fs.readFileSync(".env.local", "utf-8");
  envConfig.split("\n").forEach((line) => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
        let val = match[2].trim();
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
        process.env[match[1]] = val;
    }
  });
}

const prisma = new PrismaClient();

async function main() {
  const orders = await prisma.order.findMany({
    where: {
      invoiceNumber: { not: null },
      status: { in: ["APPROVED", "RETURNED"] },
    },
    orderBy: {
      approvedAt: "asc",
    },
  });

  console.log(`Found ${orders.length} approved/returned orders with invoices.`);

  if (orders.length === 0) {
    console.log("No invoices found. Nothing to migrate.");
    return;
  }

  // Print a few to see what they look like
  console.log("Sample existing invoice numbers:");
  orders.slice(0, 5).forEach((o) => {
    console.log(`- ${o.invoiceNumber} (Approved at: ${o.approvedAt})`);
  });

  // Since the user asked to just migrate them anyway if they are real,
  // I will just migrate them chronologically.
  // First, group by year.
  const ordersByYear = new Map<number, typeof orders>();
  
  for (const order of orders) {
    const year = order.approvedAt ? order.approvedAt.getFullYear() : (order.invoicedAt ? order.invoicedAt.getFullYear() : new Date().getFullYear());
    if (!ordersByYear.has(year)) {
      ordersByYear.set(year, []);
    }
    ordersByYear.get(year)!.push(order);
  }

  // Perform migration
  for (const [year, yearlyOrders] of ordersByYear.entries()) {
    console.log(`Migrating ${yearlyOrders.length} orders for year ${year}...`);
    
    // Reset counter for the year
    await prisma.invoiceCounter.upsert({
      where: { year },
      update: { lastValue: 0 },
      create: { year, lastValue: 0 },
    });

    let counter = 0;
    for (const order of yearlyOrders) {
      counter++;
      const paddedValue = String(counter).padStart(5, '0');
      const newInvoiceNumber = `INV-${year}-${paddedValue}`;
      
      await prisma.order.update({
        where: { id: order.id },
        data: { invoiceNumber: newInvoiceNumber }
      });
      console.log(`Updated Order ${order.id}: ${order.invoiceNumber} -> ${newInvoiceNumber}`);
    }

    // Update the counter to match the last value
    await prisma.invoiceCounter.update({
      where: { year },
      data: { lastValue: counter },
    });
    
    console.log(`Year ${year} migration complete. Last counter value: ${counter}`);
  }

  console.log("Migration finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
