import { useState, useEffect } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function PaymentLogs() {
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/payments", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          // Since we are bypassing strict tokens, just show all payments for now
          setPayments(data.data);
        }
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">My Payment Logs</h1>
        <Link href="/salesman/payments/new" className="bg-blue-600 text-white px-4 py-2 rounded font-medium shadow-sm hover:bg-blue-700 text-center sm:text-left">
          + Log Payment
        </Link>
      </div>
      
      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Customer</th>
                <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Amount</th>
                <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Method</th>
                <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 sm:px-6 py-4 font-medium whitespace-nowrap">{p.customer?.name || "Unknown"}</td>
                  <td className="px-4 sm:px-6 py-4 font-bold text-gray-800 whitespace-nowrap">Rs. {p.amount}</td>
                  <td className="px-4 sm:px-6 py-4 text-gray-600 whitespace-nowrap">{p.method}</td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      p.status === "VERIFIED" ? "bg-green-100 text-green-800" : 
                      p.status === "REJECTED" ? "bg-red-100 text-red-800" : 
                      "bg-yellow-100 text-yellow-800"
                    }`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500">No payments logged.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(PaymentLogs, ["SALESMAN", "ADMIN", "MANAGER"]);
