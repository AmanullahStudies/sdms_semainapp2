import { useState, useEffect } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function SalesmanOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(data => {
        if (data.success) setOrders(data.data);
        setLoading(false);
      });
  }, []);

  const getStatusColor = (status: string) => {
    switch(status) {
      case "PENDING_APPROVAL": return "bg-yellow-100 text-yellow-800";
      case "APPROVED": return "bg-green-100 text-green-800";
      case "REJECTED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">My Orders</h1>
        <Link href="/salesman/orders/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-medium shadow-sm text-center sm:text-left">
          + New Order
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        {loading ? (
          <p className="p-6 text-gray-500">Loading your orders...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-100 border-b text-sm font-semibold text-gray-700">
                <tr>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Ref ID</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Customer</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Amount</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Status</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4 font-mono text-sm whitespace-nowrap">{o.invoiceNumber || o.localId}</td>
                    <td className="px-4 sm:px-6 py-4 font-medium whitespace-nowrap">{o.customer.name}</td>
                    <td className="px-4 sm:px-6 py-4 font-bold whitespace-nowrap">Rs. {Number(o.totalAmount).toLocaleString()}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusColor(o.status)}`}>
                        {o.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={5} className="p-6 text-center text-gray-500">You haven't created any orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default withRoleGuard(SalesmanOrders, ["SALESMAN", "MANAGER", "ADMIN"]);
