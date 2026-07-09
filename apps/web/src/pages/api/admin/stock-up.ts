import type { NextApiResponse, NextApiRequest } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const products = await prisma.product.findMany();
    let count = 0;

    for (const p of products) {
      await prisma.stockTransaction.create({
        data: {
          productId: p.id,
          baseQtyChange: 500,
          type: "ADJUSTMENT",
          note: "Initial warehouse delivery for presentation"
        }
      });
      count++;
    }

    res.status(200).json({ 
      success: true, 
      message: `BOOM! Successfully delivered 500 units to ${count} products (including your new Jam!).` 
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}
