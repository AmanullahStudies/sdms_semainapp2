import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function SampleBill() {
  const router = useRouter();
  const { id } = router.query;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/orders/${id}`, { headers: getAuthHeader() })
      .then(r => r.json())
      .then(d => {
        if(d.success) setOrder(d.data);
        else alert(d.error?.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="p-6">Loading receipt...</div>;
  if (!order) return <div className="p-6 text-red-500">Order not found.</div>;

  const handlePrint = () => {
    window.print();
  };

  // Calculations for display
  let lineDiscountSum = 0;
  order.items.forEach((item: any) => {
    const gross = Number(item.unitPrice) * item.quantity;
    const itemDisc = gross * (Number(item.discountPct || 0) / 100);
    lineDiscountSum += itemDisc;
  });

  const totalDiscount = Number(order.discountAmount || 0);
  const overallDiscount = Math.max(0, totalDiscount - lineDiscountSum);

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8 pb-20 flex flex-col items-center">
      <div className="w-full max-w-4xl flex justify-between items-center mb-6 print:hidden">
        <button onClick={() => router.back()} className="text-blue-600 hover:text-blue-800 font-medium text-sm">
          &larr; Back
        </button>
        <button onClick={handlePrint} className="bg-gray-800 text-white px-6 py-2 rounded shadow hover:bg-gray-900 transition-colors text-sm font-semibold flex items-center gap-2">
          🖨️ Print Invoice
        </button>
      </div>

      {/* The Printable Receipt Card */}
      <div className="bg-white w-full max-w-4xl p-6 sm:p-10 shadow-xl border border-gray-200 print:shadow-none print:border-none print:p-0 rounded-lg">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-6 mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-gray-900 uppercase">SDMS</h1>
            <p className="text-xs text-gray-500 tracking-wider font-semibold">SALES & DISTRIBUTION MANAGEMENT SYSTEM</p>
          </div>
          <div className="text-left sm:text-right">
            <span className={`inline-block px-3 py-1 rounded text-xs font-bold uppercase tracking-wider ${
              order.status === "APPROVED" ? "bg-green-100 text-green-800" :
              order.status === "PENDING_APPROVAL" ? "bg-yellow-100 text-yellow-800" :
              "bg-gray-100 text-gray-800"
            }`}>
              {order.status === "DRAFT_LOCAL" ? "Offline Draft" : 
               order.status === "PENDING_APPROVAL" ? "Estimate / Memo" : "Official Invoice"}
            </span>
            {order.invoiceNumber && (
              <h2 className="text-lg font-bold text-gray-900 mt-1 font-mono">{order.invoiceNumber}</h2>
            )}
          </div>
        </div>

        {/* Meta Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm mb-8 text-gray-700 border-b pb-6">
          <div>
            <p className="text-xs uppercase font-bold text-gray-400 mb-1">Customer Billing Info</p>
            <p className="font-bold text-gray-900 text-base">{order.customer.name}</p>
            <p className="mt-1">📞 {order.customer.phone}</p>
            <p>📍 {order.customer.area || "No Area Listed"}</p>
            {order.customer.address && <p>{order.customer.address}</p>}
          </div>
          <div className="sm:text-right">
            <p className="text-xs uppercase font-bold text-gray-400 mb-1">Invoice Info</p>
            <p><span className="font-semibold text-gray-900">Reference ID:</span> <span className="font-mono">{order.localId || order.id.slice(0, 8)}</span></p>
            <p><span className="font-semibold text-gray-900">Date:</span> {new Date(order.createdAt).toLocaleDateString()}</p>
            <p><span className="font-semibold text-gray-900">Salesman:</span> {order.salesman.name}</p>
            {order.approver && (
              <p><span className="font-semibold text-gray-900">Approved By:</span> {order.approver.name}</p>
            )}
          </div>
        </div>

        {/* Item Table */}
        <div className="overflow-x-auto mb-8 border rounded-lg">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b text-xs font-bold text-gray-500 uppercase tracking-wider">
                <th className="p-3">Item Description</th>
                <th className="p-3 text-center">Cartons</th>
                <th className="p-3 text-center">Loose (Pcs)</th>
                <th className="p-3 text-center">Carton Size</th>
                <th className="p-3 text-right">Rate (Rs.)</th>
                <th className="p-3 text-right">Discount (%)</th>
                <th className="p-3 text-right">Total (Rs.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {order.items.map((item: any) => {
                const primaryUnit = item.product.units?.find((u: any) => u.unitType === "PRIMARY");
                const cartonSize = primaryUnit ? primaryUnit.baseRatio : 0;
                
                const cartons = cartonSize > 0 ? Math.floor(item.quantity / cartonSize) : 0;
                const loose = cartonSize > 0 ? item.quantity % cartonSize : item.quantity;

                return (
                  <tr key={item.id} className="hover:bg-gray-50/50">
                    <td className="p-3">
                      <p className="font-bold text-gray-900">{item.product.name}</p>
                      <p className="text-xs text-gray-400 font-mono">SKU: {item.product.sku}</p>
                    </td>
                    <td className="p-3 text-center font-mono">
                      {cartons > 0 ? cartons : "-"}
                    </td>
                    <td className="p-3 text-center font-mono">
                      {loose > 0 ? loose : "-"}
                    </td>
                    <td className="p-3 text-center font-mono text-gray-500">
                      {cartonSize > 0 ? `×${cartonSize}` : "N/A"}
                    </td>
                    <td className="p-3 text-right font-mono">
                      Rs. {Number(item.unitPrice).toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-mono text-gray-600">
                      {Number(item.discountPct) > 0 ? `${Number(item.discountPct)}%` : "-"}
                    </td>
                    <td className="p-3 text-right font-bold text-gray-900 font-mono">
                      Rs. {Number(item.lineTotal).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          <div>
            {order.note && (
              <div className="bg-gray-50 rounded-lg p-4 border text-sm">
                <p className="font-bold text-gray-700 mb-1">Invoice Notes:</p>
                <p className="text-gray-600">{order.note}</p>
              </div>
            )}
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6 space-y-3 font-mono border text-sm w-full md:max-w-md ml-auto">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal:</span>
              <span>Rs. {Number(order.subtotal).toLocaleString()}</span>
            </div>
            {lineDiscountSum > 0 && (
              <div className="flex justify-between text-gray-500">
                <span>Line Discounts:</span>
                <span>- Rs. {lineDiscountSum.toLocaleString()}</span>
              </div>
            )}
            {overallDiscount > 0 && (
              <div className="flex justify-between text-red-600 border-b pb-2">
                <span>Overall Discount:</span>
                <span>- Rs. {overallDiscount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600 border-b pb-2">
              <span>Tax (GST):</span>
              <span>Rs. {Number(order.taxAmount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-gray-900 text-lg font-black pt-2">
              <span>TOTAL AMOUNT:</span>
              <span className="text-blue-600">Rs. {Number(order.totalAmount).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-gray-400 border-t border-gray-200 pt-6">
          <p>This is a computer generated document. No signature is required.</p>
          <p>Thank you for doing business with us!</p>
        </div>

      </div>
    </div>
  );
}

export default withRoleGuard(SampleBill, ["ADMIN", "MANAGER", "SALESMAN"]);
