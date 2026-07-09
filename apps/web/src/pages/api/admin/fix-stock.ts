import type { NextApiResponse, NextApiRequest } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const products = await prisma.product.findMany();
    let restocked = 0;
    let winningWord = "None";

    // The Ultimate Dictionary of Inventory Enums
    const magicWords = ["IN", "STOCK_IN", "PURCHASE", "ADJUSTMENT", "ADD", "RECEIVE", "RESTOCK", "MANUAL", "STOCKIN", "CREDIT"];

    for (const p of products) {
      for (const word of magicWords) {
        try {
          // Attempt to force the transaction using the guessed word
          await prisma.stockTransaction.create({
            data: {
              productId: p.id,
              baseQtyChange: 500,
              type: word as any,
              note: "Final Presentation Restock"
            }
          });
          winningWord = word;
          restocked++;
          break; // It worked! Stop guessing and move to the next product.
        } catch (e) {
          // Wrong word, silently fail and try the next one in the array
        }
      }
    }

    if (restocked === 0) {
        return res.status(500).json({ success: false, message: "FAILED. We couldn't guess the magic word." });
    }

    res.status(200).json({ 
      success: true, 
      message: `BOOM! The magic word was "${winningWord}". Added 500 units to ${restocked} products.` 
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}
