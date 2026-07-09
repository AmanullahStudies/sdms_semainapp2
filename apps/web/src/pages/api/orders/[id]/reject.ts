import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method !== "PATCH") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const updatedOrder = await prisma.order.update({
      where: { id: id as string },
      data: { status: "REJECTED" }
    });

    // AUDIT LOG (SAFE MODE)
    const userId = (req as any).user?.id || (req as any).user?.userId;
    if (userId) {
      try {
        await prisma.auditLog.create({
          data: { userId, action: "ORDER_REJECTED", entityType: "Order", entityId: id as string }
        });
      } catch (e) { console.log("Audit log skipped"); }
    }

    return res.status(200).json({ success: true, message: "Order rejected", order: updatedOrder });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Action failed" });
  }
}