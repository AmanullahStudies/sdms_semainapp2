/**
 * Invoice calculation helpers for the Orders & Invoice Workflow.
 *
 * Invoice NUMBER generation has been moved into the approval transaction
 * (orders/[id]/approve.ts) — it uses the InvoiceCounter table atomically.
 *
 * These helpers handle the math for line items and order totals.
 */

export interface OrderItemInput {
  quantity: number;
  unitPrice: number; // salePrice from ProductUnit
  discountPct: number; // e.g. 5 means 5%
  taxPct: number; // e.g. 17 means 17%
  baseRatio: number; // from ProductUnit.baseRatio
}

export interface LineItemCalculation {
  baseQty: number;
  lineTotal: number; // final line total including discount and tax
  discountAmount: number;
  taxAmount: number;
  subtotalBeforeTax: number;
}

/**
 * Calculate a single order item's totals.
 *
 * Formula from PROJECT.md:
 *   lineTotal = (unitPrice × quantity) × (1 - discountPct/100) × (1 + taxPct/100)
 */
export function calculateLineItem(item: OrderItemInput): LineItemCalculation {
  const baseQty = item.quantity * item.baseRatio;
  const gross = Number(item.unitPrice) * item.quantity;
  const discountAmount = gross * (Number(item.discountPct) / 100);
  const afterDiscount = gross - discountAmount;
  const taxAmount = afterDiscount * (Number(item.taxPct) / 100);
  const lineTotal = afterDiscount + taxAmount;

  return {
    baseQty,
    lineTotal: Math.round(lineTotal * 100) / 100,
    discountAmount: Math.round(discountAmount * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    subtotalBeforeTax: Math.round(afterDiscount * 100) / 100,
  };
}

export interface OrderTotals {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
}

export interface OrderTotalsOptions {
  overallDiscount?: number; // flat discount amount
  overallTaxRate?: number;  // overall tax rate percentage (e.g. 18 for 18% GST)
}

/**
 * Calculate order-level totals from an array of line item calculations.
 */
export function calculateOrderTotals(
  lineItems: LineItemCalculation[],
  options?: OrderTotalsOptions
): OrderTotals {
  const subtotal = lineItems.reduce((sum, li) => sum + li.subtotalBeforeTax, 0);
  
  const overallDiscount = Number(options?.overallDiscount || 0);
  const overallTaxRate = Number(options?.overallTaxRate || 0);

  const lineDiscountTotal = lineItems.reduce((sum, li) => sum + li.discountAmount, 0);
  const totalDiscountAmount = lineDiscountTotal + overallDiscount;

  const netSubtotal = Math.max(0, subtotal - overallDiscount);

  let taxAmount = 0;
  if (overallTaxRate > 0) {
    taxAmount = netSubtotal * (overallTaxRate / 100);
  } else {
    taxAmount = lineItems.reduce((sum, li) => sum + li.taxAmount, 0);
  }

  const totalAmount = netSubtotal + taxAmount;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    discountAmount: Math.round(totalDiscountAmount * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
  };
}

/**
 * Generate a random local ID for offline-created orders.
 * Format: MOB-XXXXXX (6 random digits)
 */
export function generateLocalId(): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `MOB-${random}`;
}