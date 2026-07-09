import type { NextApiResponse, NextApiRequest } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await prisma.$executeRawUnsafe(`UPDATE "Payment" SET "status" = 'PENDING_VERIFICATION' WHERE "status" = 'VERIFIED';`);
    res.status(200).json({ success: true, message: "Ledger corrected! All verified payments are pending again. Reject the duplicates!" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}
