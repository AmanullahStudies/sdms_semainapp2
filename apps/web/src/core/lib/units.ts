import { Key, ReactNode } from "react";

// Unit conversion rules: 1 Carton = 24 Boxes, 1 Box = 12 Pieces
export const CONVERSION_MAP = {
  PIECE: 1,
  BOX: 12,
  CARTON: 288,
} as const;

export type UnitType = keyof typeof CONVERSION_MAP;

export interface ProductUnitInfo {
  isDefault: boolean;
  costPrice: number;
  salePrice: number;
  id: string;
  unitType: string;
  unitName: string;
  baseRatio: number;
  unit?: UnitType;
  quantity?: number;
  baseQuantity?: number;
}

// Convert any unit to base unit (PIECES)
export function convertToBase(quantity: number, unit: UnitType): number {
  const factor = CONVERSION_MAP[unit];
  if (!factor) throw new Error(`Unknown unit: ${unit}`);
  return quantity * factor;
}

// Convert base unit (PIECES) to any unit
export function convertFromBase(baseQuantity: number, targetUnit: UnitType): number {
  const factor = CONVERSION_MAP[targetUnit];
  if (!factor) throw new Error(`Unknown unit: ${targetUnit}`);
  return baseQuantity / factor;
}

// Format stock display using the product's own unit definitions
// e.g. if product has Carton(144), Box(12), Pack(1) and baseQuantity=155:
//   → "1 Carton, 0 Boxes, 11 Packs"
export function formatStockDisplay(baseQuantity: number, units: ProductUnitInfo[]): string {
  if (baseQuantity <= 0) return "0";

  // If no units provided, fall back to raw number
  if (!units || units.length === 0) {
    return `${baseQuantity} unit${baseQuantity !== 1 ? "s" : ""}`;
  }

  // Sort units largest → smallest by baseRatio
  const sorted = [...units].sort((a, b) => b.baseRatio - a.baseRatio);

  let remaining = Math.abs(Math.round(baseQuantity));
  const parts: string[] = [];

  for (const unit of sorted) {
    if (!unit.baseRatio || unit.baseRatio <= 0) continue;
    const count = Math.floor(remaining / unit.baseRatio);
    if (count > 0) {
      parts.push(`${count} ${unit.unitName}${count > 1 ? "s" : ""}`);
      remaining = remaining % unit.baseRatio;
    }
  }

  // If there's a remainder and the smallest unit wasn't caught
  if (remaining > 0 && parts.length === 0) {
    const smallest = sorted[sorted.length - 1];
    parts.push(`${remaining} ${smallest?.unitName ?? "unit"}${remaining !== 1 ? "s" : ""}`);
  }

  return parts.length > 0 ? parts.join(", ") : "0";
}

// Get available units for dropdown
export function getAvailableUnits(): UnitType[] {
  return ["PIECE", "BOX", "CARTON"];
}

// Calculate base quantity from mixed units
export function calculateBaseQuantity(
  cartons: number,
  boxes: number,
  pieces: number
): number {
  return (
    cartons * CONVERSION_MAP.CARTON +
    boxes * CONVERSION_MAP.BOX +
    pieces
  );
}

// Validate units array before creating a product
export function validateUnits(
  units: Array<{ unitType: string; baseRatio: number }>
): { valid: boolean; error?: string } {
  const baseUnits = units.filter((u) => u.unitType === "BASE");
  if (baseUnits.length === 0) {
    return { valid: false, error: "Every product must have a BASE unit." };
  }
  if (baseUnits.length > 1) {
    return { valid: false, error: "A product can only have one BASE unit." };
  }
  if (baseUnits[0].baseRatio !== 1) {
    return { valid: false, error: "BASE unit must have baseRatio = 1." };
  }
  const types = units.map((u) => u.unitType);
  if (new Set(types).size !== types.length) {
    return { valid: false, error: "Duplicate unit types found." };
  }
  return { valid: true };
}

// Get base unit from list
export function getBaseUnit(units: ProductUnitInfo[]): ProductUnitInfo | undefined {
  return units.find((u) => u.unitType === "BASE");
}

// Get default unit (shown first in cart)
export function getDefaultUnit(units: ProductUnitInfo[]): ProductUnitInfo | undefined {
  return units.find((u) => u.isDefault) ?? getBaseUnit(units);
}

// Calculate available stock = current - reserved
export function calcAvailableStock(
  currentBaseStock: number,
  reservedBaseQty: number
): number {
  return Math.max(0, currentBaseStock - reservedBaseQty);
}

// Calculate line total with discount and tax
export function calcLineTotal(
  unitPrice: number,
  quantity: number,
  discountPct = 0,
  taxPct = 0
): number {
  const subtotal = unitPrice * quantity;
  const afterDiscount = subtotal * (1 - discountPct / 100);
  const afterTax = afterDiscount * (1 + taxPct / 100);
  return Math.round(afterTax * 100) / 100;
}