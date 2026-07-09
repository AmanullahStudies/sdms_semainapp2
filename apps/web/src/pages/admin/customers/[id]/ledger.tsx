import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function CustomerLedger() {
  const router = useRouter();
  const { id } = router.query;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/customers/${id}/ledger`, { headers: getAuthHeader() })
      .then(r => r.json())
      .then(d => {
        if(d.success) setData(d.data);
        else alert(d.error?.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="p-6">Loading ledger...</div>;
  if (!data) return <div className="p-6 text-red-500">Failed to load ledger data.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <button onClick={() => router.back()} className="text-blue-600 hover:text-blue-800 mb-6 inline-block font-medium">
        &larr; Back
      </button>
      
      <div className="bg-white rounded-lg shadow p-6 mb-8 border border-gray-100 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{data.customer.name}</h1>
          <p className="text-gray-500">{data.customer.phone} • Area: {data.customer.area || "N/A"}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-500 uppercase">Outstanding Balance</p>
          <p className={`text-3xl font-black ${data.currentBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
            Rs. {data.currentBalance.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Ref</th>
              <th className="px-6 py-4 text-right text-red-600">Debit (+)</th>
              <th className="px-6 py-4 text-right text-green-600">Credit (-)</th>
              <th className="px-6 py-4 text-right font-bold">Balance</th>
            </tr>
          </thead>
          <tbody>
            {data.ledger.map((t: any) => (
              <tr key={t.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(t.date).toLocaleDateString()} <br/>
                  <span className="text-xs text-gray-400">{new Date(t.date).toLocaleTimeString()}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${t.type === 'INVOICE' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                    {t.type}
                  </span>
                </td>
                <td className="px-6 py-4 font-mono text-sm">{t.ref}</td>
                <td className="px-6 py-4 text-right font-semibold text-red-600">{t.debit > 0 ? `Rs. ${t.debit.toLocaleString()}` : "-"}</td>
                <td className="px-6 py-4 text-right font-semibold text-green-600">{t.credit > 0 ? `Rs. ${t.credit.toLocaleString()}` : "-"}</td>
                <td className="px-6 py-4 text-right font-bold text-gray-800">Rs. {t.balance.toLocaleString()}</td>
              </tr>
            ))}
            {data.ledger.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-500">No transactions recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default withRoleGuard(CustomerLedger, ["ADMIN", "MANAGER", "SALESMAN"]);
