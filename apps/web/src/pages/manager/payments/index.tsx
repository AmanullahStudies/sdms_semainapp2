import { useState, useEffect } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";

function ManagerPayments() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = () => {
    setLoading(true);
    fetch("/api/payments", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(data => { if(data.success) setPayments(data.data); setLoading(false); });
  };

  useEffect(() => { fetchPayments(); }, []);

  const handleAction = async (id: string, action: "verify" | "reject") => {
    if(!confirm(`Are you sure you want to ${action} this payment?`)) return;
    try {
      const res = await fetch(`/api/payments/${id}/${action}`, { method: "PATCH", headers: getAuthHeader() });
      const data = await res.json();
      if(data.success) fetchPayments();
      else alert(data.error?.message);
    } catch(err) { alert("Action failed"); }
  };

  const pending = payments.filter(p => p.status === "PENDING_VERIFICATION");
  const totalPendingAmount = pending.reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Payment Verifications</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
          <p className="text-gray-600 text-sm">Pending Verification Amount</p>
          <p className="text-3xl font-bold text-yellow-600">Rs. {totalPendingAmount.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <p className="text-gray-600 text-sm">Total Pending Logs</p>
          <p className="text-3xl font-bold">{pending.length} Payments</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        {loading ? <p className="p-6">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Customer</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Amount</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Logged By</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Status</th>
                  <th className="px-4 sm:px-6 py-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <p className="font-bold">{p.customer.name}</p>
                      <p className="text-xs text-gray-500">{p.method} {p.note && `- ${p.note}`}</p>
                    </td>
                    <td className="px-4 sm:px-6 py-4 font-bold text-green-600 whitespace-nowrap">Rs. {Number(p.amount).toLocaleString()}</td>
                    <td className="px-4 sm:px-6 py-4 text-sm whitespace-nowrap">{p.loggedBy.name}<br/><span className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</span></td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${p.status === 'VERIFIED' ? 'bg-green-100 text-green-800' : p.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {p.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right whitespace-nowrap">
                      {p.status === "PENDING_VERIFICATION" ? (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleAction(p.id, "verify")} className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">Verify</button>
                          <button onClick={() => handleAction(p.id, "reject")} className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200">Reject</button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Actioned by {p.verifiedBy?.name}</span>
                      )}
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && <tr><td colSpan={5} className="p-6 text-center">No payments found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
export default withRoleGuard(ManagerPayments, ["MANAGER", "ADMIN"]);
