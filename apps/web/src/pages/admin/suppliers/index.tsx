import { useState, useEffect } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";

function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchSuppliers = () => {
    fetch("/api/v1/suppliers", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(data => { if (data.success) setSuppliers(data.data); });
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/v1/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify({ name, contact })
      });
      const data = await res.json();
      if (data.success) {
        setName(""); setContact("");
        fetchSuppliers();
      } else {
        alert("Error: " + (data.error?.message || "Failed to add"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Suppliers</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ADD SUPPLIER FORM */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200 h-fit">
          <h2 className="font-bold mb-4">Add New Supplier</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Supplier Name *</label>
              <input required value={name} onChange={e => setName(e.target.value)} className="w-full border p-2 rounded bg-white text-gray-900" placeholder="e.g. Cash Register" />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Contact Info</label>
              <input value={contact} onChange={e => setContact(e.target.value)} className="w-full border p-2 rounded bg-white text-gray-900" placeholder="Phone or Address" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
              {loading ? "Adding..." : "Add Supplier"}
            </button>
          </form>
        </div>

        {/* SUPPLIERS LIST */}
        <div className="md:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-sm font-medium text-gray-500 whitespace-nowrap">Name</th>
                  <th className="px-4 sm:px-6 py-3 text-sm font-medium text-gray-500 whitespace-nowrap">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {suppliers.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{s.name}</td>
                    <td className="px-4 sm:px-6 py-4 text-gray-500 whitespace-nowrap">{s.contact || "N/A"}</td>
                  </tr>
                ))}
                {suppliers.length === 0 && (
                  <tr><td colSpan={2} className="px-4 sm:px-6 py-8 text-center text-gray-500">No suppliers found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(SuppliersPage, ["ADMIN", "MANAGER"]);