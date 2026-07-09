import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method !== "PATCH") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const order = await prisma.order.findUnique({ where: { id: id as string } });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const currentYear = new Date().getFullYear();
    const counter = await prisma.invoiceCounter.upsert({
      where: { year: currentYear },
      update: { lastValue: { increment: 1 } },
      create: { year: currentYear, lastValue: 1 },
    });
    
    const paddedValue = String(counter.lastValue).padStart(5, "0");
    const invoiceNumber = `INV-${currentYear}-${paddedValue}`;

    const updatedOrder = await prisma.order.update({
      where: { id: id as string },
      data: { status: "APPROVED", invoiceNumber, invoicedAt: new Date(), approvedAt: new Date() }
    });

    // AUDIT LOG (SAFE MODE)
    const userId = (req as any).user?.id || (req as any).user?.userId;
    if (userId) {
      try {
        await prisma.auditLog.create({
          data: { userId, action: "ORDER_APPROVED", entityType: "Order", entityId: id as string }
        });
      } catch (e) { console.log("Audit log skipped"); }
    }

    return res.status(200).json({ success: true, message: "Order approved successfully!", order: updatedOrder });
  } catch (error: any) {
    console.error("Approval Error:", error);
    return res.status(500).json({ success: false, message: "Failed to approve order." });
  }
}