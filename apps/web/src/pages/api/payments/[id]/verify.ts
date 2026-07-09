import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method !== "PATCH") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const payment = await prisma.payment.findUnique({ where: { id: id as string } });
    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });

    if (payment.status === "VERIFIED") {
      return res.status(200).json({ success: true, message: "Already verified" });
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: id as string },
      data: { status: "VERIFIED", verifiedAt: new Date() }
    });

    // AUDIT LOG (SAFE MODE)
    const userId = (req as any).user?.id || (req as any).user?.userId;
    if (userId) {
      try {
        await prisma.auditLog.create({
          data: { userId, action: "PAYMENT_VERIFIED", entityType: "Payment", entityId: id as string }
        });
      } catch (e) { console.log("Audit log skipped"); }
    }

    return res.status(200).json({ success: true, payment: updatedPayment });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Verification failed" });
  }
}