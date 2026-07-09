import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";
import { calculateLineItem, calculateOrderTotals } from "@/core/lib/invoice";

interface CartItem {
  productId: string;
  productName: string;
  sku: string;
  cartons: number | "";
  loose: number | "";
  cartonSize: number;
  unitPrice: number | "";
  discountPct: number | "";      // percentage discount
  discountAmount: number | "";   // Rs. discount
  lastDiscountEdit: "pct" | "amount";
  productUnitId: string;
}

function NewOrder() {
  const router = useRouter();
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Invoice Header State
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [note, setNote] = useState("");
  
  // Invoice-Level Discount Live Sync State
  const [overallDiscount, setOverallDiscount] = useState<number | "">("");
  const [overallDiscountPct, setOverallDiscountPct] = useState<number | "">("");
  const [lastOverallDiscountEdit, setLastOverallDiscountEdit] = useState<"pct" | "amount">("pct");

  // Invoice-Level Tax State
  const [overallTaxRate, setOverallTaxRate] = useState<number | "">("");
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/customers", { headers: getAuthHeader() }).then(r => r.json()),
      fetch("/api/products", { headers: getAuthHeader() }).then(r => r.json())
    ]).then(([custData, prodData]) => {
      if (custData.success) setCustomers(custData.data);
      if (prodData.success) setProducts(prodData.data);
      setLoading(false);
      // Initialize with one empty line item
      handleAddLine();
    });
  }, []);

  const handleAddLine = () => {
    setCart(prev => [
      ...prev,
      {
        productId: "",
        productName: "",
        sku: "",
        cartons: "",
        loose: "",
        cartonSize: 0,
        unitPrice: "",
        discountPct: "",
        discountAmount: "",
        lastDiscountEdit: "pct",
        productUnitId: ""
      }
    ]);
  };

  const handleRemoveLine = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleRowProductChange = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const baseUnit = product.units?.find((u: any) => u.unitType === "BASE") || product.units?.[0];
    const primaryUnit = product.units?.find((u: any) => u.unitType === "PRIMARY");
    const cartonSize = primaryUnit ? primaryUnit.baseRatio : 0;

    setCart(prev => {
      const updated = [...prev];
      updated[index] = {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        cartons: "",
        loose: "",
        cartonSize,
        unitPrice: baseUnit ? Number(baseUnit.salePrice) : 0,
        discountPct: "",
        discountAmount: "",
        lastDiscountEdit: "pct",
        productUnitId: baseUnit ? baseUnit.id : ""
      };
      return updated;
    });
  };

  const handleRowValueChange = (index: number, key: keyof CartItem, value: any) => {
    setCart(prev => {
      const updated = [...prev];
      const item = { ...updated[index], [key]: value };

      // Calculate gross total for the line item
      const cartonCount = Number(item.cartons || 0);
      const looseCount = Number(item.loose || 0);
      const totalQty = (cartonCount * item.cartonSize) + looseCount;
      const lineGross = totalQty * Number(item.unitPrice || 0);

      // Perform bidirectional live synchronization of line-level discounts
      if (key === "discountPct") {
        item.lastDiscountEdit = "pct";
        item.discountAmount = value === "" ? "" : Math.round((lineGross * (Number(value) / 100)) * 100) / 100;
      } else if (key === "discountAmount") {
        item.lastDiscountEdit = "amount";
        item.discountPct = value === "" ? "" : (lineGross > 0 ? Math.round((Number(value) / lineGross * 100) * 100) / 100 : 0);
      } else if (key === "cartons" || key === "loose" || key === "unitPrice") {
        // If the line gross changed, update the linked discount field
        if (item.lastDiscountEdit === "amount" && item.discountAmount !== "") {
          item.discountPct = lineGross > 0 ? Math.round((Number(item.discountAmount) / lineGross * 100) * 100) / 100 : 0;
        } else if (item.discountPct !== "") {
          item.discountAmount = Math.round((lineGross * (Number(item.discountPct) / 100)) * 100) / 100;
        }
      }

      updated[index] = item;
      return updated;
    });
  };

  // 1. Calculate Line Totals and Invoice Subtotal (sum of line totals after line-level discounts)
  let subtotal = 0;
  const calculatedItems = cart
    .filter(item => item.productId)
    .map(item => {
      const cartonCount = Number(item.cartons || 0);
      const looseCount = Number(item.loose || 0);
      const totalQty = (cartonCount * item.cartonSize) + looseCount;
      const lineGross = totalQty * Number(item.unitPrice || 0);

      const lineDiscount = Number(item.discountAmount || 0);
      const lineTotal = Math.max(0, Math.round((lineGross - lineDiscount) * 100) / 100);

      subtotal += lineTotal;

      return {
        baseQty: totalQty,
        lineTotal,
        discountAmount: lineDiscount,
        taxAmount: 0,
        subtotalBeforeTax: lineTotal
      };
    });

  // 2. Live sync invoice-level discounts when subtotal changes
  useEffect(() => {
    if (lastOverallDiscountEdit === "pct" && overallDiscountPct !== "") {
      setOverallDiscount(Math.round((subtotal * (Number(overallDiscountPct) / 100)) * 100) / 100);
    } else if (lastOverallDiscountEdit === "amount" && overallDiscount !== "") {
      setOverallDiscountPct(subtotal > 0 ? Math.round((Number(overallDiscount) / subtotal * 100) * 100) / 100 : 0);
    }
  }, [subtotal]);

  // Handler for invoice-level discount percentage changes
  const handleOverallDiscountPctChange = (value: number | "") => {
    setOverallDiscountPct(value);
    setLastOverallDiscountEdit("pct");
    if (value === "") {
      setOverallDiscount("");
    } else {
      setOverallDiscount(Math.round((subtotal * (Number(value) / 100)) * 100) / 100);
    }
  };

  // Handler for invoice-level discount Rs. changes
  const handleOverallDiscountAmountChange = (value: number | "") => {
    setOverallDiscount(value);
    setLastOverallDiscountEdit("amount");
    if (value === "") {
      setOverallDiscountPct("");
    } else {
      setOverallDiscountPct(subtotal > 0 ? Math.round((Number(value) / subtotal * 100) * 100) / 100 : 0);
    }
  };

  // 3. Final calculations for overall summary
  const totals = calculateOrderTotals(calculatedItems, {
    overallDiscount: Number(overallDiscount || 0),
    overallTaxRate: Number(overallTaxRate || 0)
  });

  const handleSubmit = async () => {
    if (!selectedCustomerId) return alert("Please select a customer.");
    
    const validItems = cart.filter(item => {
      const qty = (Number(item.cartons || 0) * item.cartonSize) + Number(item.loose || 0);
      return item.productId && qty > 0;
    });

    if (validItems.length === 0) {
      return alert("Please add at least one product with a valid quantity.");
    }

    setSubmitting(true);

    const payload = {
      customerId: selectedCustomerId,
      note,
      discountAmount: Number(overallDiscount || 0),
      taxRate: Number(overallTaxRate || 0),
      items: validItems.map(item => {
        const qty = (Number(item.cartons || 0) * item.cartonSize) + Number(item.loose || 0);
        return {
          productId: item.productId,
          productUnitId: item.productUnitId,
          quantity: qty,
          unitPrice: Number(item.unitPrice || 0),
          discountPct: Number(item.discountPct || 0)
        };
      })
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { ...getAuthHeader(), "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok || data.success) {
        alert("Order submitted successfully!");
        router.push("/salesman/orders");
      } else {
        alert(data.error || data.message || "Failed to submit.");
        setSubmitting(false);
      }
    } catch (err) {
      alert("Network error.");
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6">Loading invoice page...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <Link href="/salesman/orders" className="text-blue-600 hover:underline text-sm font-medium">&larr; Back to Orders</Link>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-1 uppercase tracking-tight">Create Invoice</h1>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        
        {/* Invoice Info Header */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">Customer / Shop Name</label>
            <select
              value={selectedCustomerId}
              onChange={e => setSelectedCustomerId(e.target.value)}
              className="w-full border-gray-300 rounded-md p-2 bg-gray-50 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="">-- Choose Customer --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.area || "No Area"})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Tax Rate / GST (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              placeholder="0%"
              value={overallTaxRate}
              onChange={e => {
                const val = e.target.value;
                setOverallTaxRate(val === "" ? "" : Number(val));
              }}
              className="w-full border border-gray-300 rounded-md p-2 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none text-sm font-mono"
            />
          </div>
        </div>

        {/* Tabular Line Items */}
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full min-w-[1000px] text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b text-xs font-bold text-gray-600 uppercase tracking-wider">
                <th className="p-3 w-[25%]">Product Details</th>
                <th className="p-3 text-center w-[10%]">Cartons</th>
                <th className="p-3 text-center w-[10%]">Loose (Pieces)</th>
                <th className="p-3 text-center w-[8%]">Carton Size</th>
                <th className="p-3 text-right w-[11%]">Rate (Rs.)</th>
                <th className="p-3 text-right w-[10%]">Discount (%)</th>
                <th className="p-3 text-right w-[10%]">Discount (Rs.)</th>
                <th className="p-3 text-right w-[12%]">Line Total</th>
                <th className="p-3 text-center w-[4%]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {cart.map((item, index) => {
                const cartonCount = Number(item.cartons || 0);
                const looseCount = Number(item.loose || 0);
                const totalQty = (cartonCount * item.cartonSize) + looseCount;
                const lineGross = totalQty * Number(item.unitPrice || 0);
                
                const lineCalc = calculateLineItem({
                  quantity: totalQty,
                  unitPrice: Number(item.unitPrice || 0),
                  discountPct: Number(item.discountPct || 0),
                  taxPct: 0,
                  baseRatio: 1
                });

                return (
                  <tr key={index} className="hover:bg-gray-50/50">
                    <td className="p-3">
                      <select
                        value={item.productId}
                        onChange={e => handleRowProductChange(index, e.target.value)}
                        className="w-full border-gray-300 rounded p-1.5 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      >
                        <option value="">-- Select Product --</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        disabled={!item.productId || item.cartonSize === 0}
                        value={item.cartons}
                        onChange={e => {
                          const val = e.target.value;
                          handleRowValueChange(index, "cartons", val === "" ? "" : Number(val));
                        }}
                        className="w-full border border-gray-300 rounded p-1.5 text-center text-sm disabled:opacity-50 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        disabled={!item.productId}
                        value={item.loose}
                        onChange={e => {
                          const val = e.target.value;
                          handleRowValueChange(index, "loose", val === "" ? "" : Number(val));
                        }}
                        className="w-full border border-gray-300 rounded p-1.5 text-center text-sm disabled:opacity-50 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-3 text-center text-gray-500 font-mono">
                      {item.productId && item.cartonSize > 0 ? `×${item.cartonSize}` : "N/A"}
                    </td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        min="0"
                        disabled={!item.productId}
                        value={item.unitPrice}
                        onChange={e => {
                          const val = e.target.value;
                          handleRowValueChange(index, "unitPrice", val === "" ? "" : Number(val));
                        }}
                        className="w-full border border-gray-300 rounded p-1.5 text-right text-sm disabled:opacity-50 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none font-mono"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="0%"
                        disabled={!item.productId}
                        value={item.discountPct}
                        onChange={e => {
                          const val = e.target.value;
                          handleRowValueChange(index, "discountPct", val === "" ? "" : Number(val));
                        }}
                        className="w-full border border-gray-300 rounded p-1.5 text-right text-sm disabled:opacity-50 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none font-mono font-bold"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        min="0"
                        placeholder="Rs. 0"
                        disabled={!item.productId || lineGross === 0}
                        value={item.discountAmount}
                        onChange={e => {
                          const val = e.target.value;
                          handleRowValueChange(index, "discountAmount", val === "" ? "" : Number(val));
                        }}
                        className="w-full border border-gray-300 rounded p-1.5 text-right text-sm disabled:opacity-50 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none font-mono font-bold"
                      />
                    </td>
                    <td className="p-3 text-right font-bold font-mono text-gray-900">
                      Rs. {item.productId ? lineCalc.lineTotal.toLocaleString() : "0.00"}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleRemoveLine(index)}
                        className="text-red-500 hover:text-red-700 text-lg transition-colors p-1"
                        title="Delete line"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <button
          onClick={handleAddLine}
          className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition-colors text-sm font-semibold flex items-center gap-2"
        >
          ➕ Add Line
        </button>

        {/* Invoice Footer Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Invoice Notes (Optional)</label>
            <textarea
              placeholder="Enter special instructions or notes..."
              value={note}
              onChange={e => setNote(e.target.value)}
              className="w-full border-gray-300 rounded-md p-3 bg-gray-50 text-sm focus:ring-blue-500 focus:border-blue-500"
              rows={4}
            ></textarea>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 space-y-4 border">
            <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wider mb-2 border-b pb-2">Invoice Summary</h3>
            
            <div className="flex justify-between text-gray-600 text-sm font-mono">
              <span>Subtotal:</span>
              <span>Rs. {subtotal.toLocaleString()}</span>
            </div>

            {/* Overall Invoice Discount Inputs (Live Sync) */}
            <div className="grid grid-cols-2 gap-4 border-b pb-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Invoice Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0%"
                  disabled={subtotal === 0}
                  value={overallDiscountPct}
                  onChange={e => {
                    const val = e.target.value;
                    handleOverallDiscountPctChange(val === "" ? "" : Number(val));
                  }}
                  className="w-full border border-gray-300 rounded p-2 bg-white text-sm font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none shadow-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Invoice Discount (Rs.)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Rs. 0.00"
                  disabled={subtotal === 0}
                  value={overallDiscount}
                  onChange={e => {
                    const val = e.target.value;
                    handleOverallDiscountAmountChange(val === "" ? "" : Number(val));
                  }}
                  className="w-full border border-gray-300 rounded p-2 bg-white text-sm font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none shadow-sm"
                />
              </div>
            </div>

            <div className="flex justify-between text-gray-600 text-sm font-mono">
              <span>GST Tax ({totals.taxAmount > 0 && overallTaxRate ? `${overallTaxRate}%` : "0%"}):</span>
              <span>Rs. {totals.taxAmount.toLocaleString()}</span>
            </div>

            <div className="flex justify-between text-gray-900 text-lg font-black pt-2 border-t font-mono">
              <span>GRAND TOTAL:</span>
              <span className="text-blue-600">Rs. {totals.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t pt-4">
          <Link href="/salesman/orders" className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded text-sm font-semibold transition-colors">
            Cancel
          </Link>
          <button
            onClick={handleSubmit}
            disabled={submitting || !selectedCustomerId}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded text-sm font-bold shadow disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "Submitting..." : "Submit Invoice ->"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default withRoleGuard(NewOrder, ["ADMIN", "MANAGER", "SALESMAN"]);