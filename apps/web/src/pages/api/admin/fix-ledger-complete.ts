import type { NextApiResponse, NextApiRequest } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Just resetting the status fixes the dynamic balance!
    await prisma.$executeRawUnsafe(`UPDATE "Payment" SET "status" = 'PENDING_VERIFICATION';`);
    res.status(200).json({ success: true, message: "Queue Reset! Check the Salesman portal, the math is fixed." });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}
