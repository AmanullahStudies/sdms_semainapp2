import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function NewPayment() {
  const router = useRouter();
  const defaultCustomerId = router.query.customerId as string;

  const [customers, setCustomers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    customerId: defaultCustomerId || "",
    amount: "",
    method: "CASH",
    note: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/customers", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(d => { if(d.success) setCustomers(d.data.filter((c:any) => c.isActive)); });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerId || !formData.amount) return alert("Fill required fields");

    setLoading(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        alert("Payment logged successfully!");
        router.push("/salesman/payments");
      } else {
        alert(data.error?.message || "Failed");
      }
    } catch (err) {
      alert("Error logging payment");
    } finally {
      setLoading(false);
    }
  };

  const selectedCustomer = customers.find(c => c.id === formData.customerId);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
      <Link href="/salesman/customers" className="text-blue-600 hover:text-blue-800 mb-6 inline-block">
        &larr; Back to Customers
      </Link>
      
      <div className="bg-white rounded-lg shadow border border-gray-100 p-4 sm:p-8 max-w-2xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">Log Collection</h1>
        
        {selectedCustomer && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded text-sm text-blue-800">
            Current Outstanding Balance: <span className="font-bold text-lg text-red-600 ml-2 block sm:inline mt-1 sm:mt-0">Rs. {selectedCustomer.balance.outstanding.toLocaleString()}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Customer</label>
            <select required value={formData.customerId} onChange={e => setFormData({...formData, customerId: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded focus:border-blue-500">
              <option value="">-- Select Customer --</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.area || "No Area"})</option>)}
            </select>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Amount Collected (PKR)</label>
              <input required type="number" min="1" step="1" placeholder="0" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Payment Method</label>
              <select required value={formData.method} onChange={e => setFormData({...formData, method: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded focus:border-blue-500">
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CHEQUE">Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Notes (Optional)</label>
            <input type="text" value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} placeholder="e.g. Cheque #123456" className="w-full px-4 py-2 border border-gray-300 rounded focus:border-blue-500" />
          </div>

          <button disabled={loading} type="submit" className="w-full bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 font-bold disabled:opacity-50">
            {loading ? "Logging..." : "Log Payment"}
          </button>
        </form>
      </div>
    </div>
  );
}
export default withRoleGuard(NewPayment, ["SALESMAN", "MANAGER", "ADMIN"]);
