import { useState, useEffect } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function ManagerOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    setLoading(true);
    fetch("/api/orders", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(data => { if(data.success) setOrders(data.data); setLoading(false); });
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleAction = async (id: string, action: "approve" | "reject") => {
    if(!confirm(`Are you sure you want to ${action} this order?`)) return;
    try {
      const res = await fetch(`/api/orders/${id}/${action}`, { method: "PATCH", headers: getAuthHeader() });
      const data = await res.json();
      if(data.success) fetchOrders();
      else alert(data.error?.message || "Action failed");
    } catch(err) { alert("Action failed"); }
  };

  const pendingOrders = orders.filter(o => o.status === "PENDING_APPROVAL");

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Manager Order Approvals</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
          <p className="text-gray-600 text-sm">Pending Orders</p>
          <p className="text-3xl font-bold text-yellow-600">{pendingOrders.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <p className="text-gray-600 text-sm">Total Orders (All Time)</p>
          <p className="text-3xl font-bold">{orders.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        {loading ? <p className="p-6">Loading orders...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Ref ID</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Customer</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Amount</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Items</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Status</th>
                  <th className="px-4 sm:px-6 py-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} className="border-b hover:bg-gray-50">
                    {/* FIX: Ref ID show karne ke liye hum ID ka pehla hissa dikha rahe hain */}
                    <td className="px-4 sm:px-6 py-4 font-mono text-sm whitespace-nowrap">{o.localId || o.id.slice(0, 8)}</td>
                    <td className="px-4 sm:px-6 py-4 font-bold whitespace-nowrap">{o.customer?.name || "N/A"}</td>
                    <td className="px-4 sm:px-6 py-4 font-bold text-blue-600 whitespace-nowrap">Rs. {Number(o.totalAmount).toLocaleString()}</td>
                    {/* FIX: o._count.items ki jagah o.items.length use kiya */}
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{(o.items?.length || 0)} Items</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        o.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 
                        o.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {o.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex justify-end gap-2 flex-wrap sm:flex-nowrap">
                        <Link href={`/salesman/orders/${o.id}`} className="bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm hover:bg-blue-200 font-medium my-auto whitespace-nowrap">
                          View Bill
                        </Link>
                        
                        {o.status === "PENDING_APPROVAL" ? (
                          <>
                            <button onClick={() => handleAction(o.id, "approve")} className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 whitespace-nowrap">Approve</button>
                            <button onClick={() => handleAction(o.id, "reject")} className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200 whitespace-nowrap">Reject</button>
                          </>
                        ) : (
                          <span className="text-xs text-gray-400 my-auto ml-2 whitespace-nowrap">Locked</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-500">No orders found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default withRoleGuard(ManagerOrders, ["MANAGER", "ADMIN"]);