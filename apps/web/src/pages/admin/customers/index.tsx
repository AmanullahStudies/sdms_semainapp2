// ─────────────────────────────────────────────────────────────────
// /admin/customers — Customer list page
// Access: ADMIN & MANAGER (write), SALESMAN (read)
// Author: Ahsan (M3 — Product & Inventory Module)
// ─────────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import Link from "next/link";
import { withRoleGuard, getAuthHeader, useAuth } from "@/core/lib/auth";

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  area: string | null;
  creditLimit: number;
  isActive: boolean;
}

function CustomersPage() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const isReadOnly = user?.role === "SALESMAN";

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/v1/customers", { headers: getAuthHeader() });
        const data = await res.json();
        if (res.ok) setCustomers(data.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.area ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Customers</h1>
            <p className="text-sm text-gray-500 mt-1">{customers.length} active customers</p>
          </div>
          {!isReadOnly && (
            <Link
              href="/admin/customers/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm transition-colors w-full sm:w-auto text-center"
            >
              + Add Customer
            </Link>
          )}
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by name, phone or area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-full sm:max-w-sm px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm"
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400 font-medium">Loading customers...</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 sm:px-6 py-4 text-left font-bold text-gray-700 uppercase tracking-wider text-xs whitespace-nowrap">Name</th>
                    <th className="px-4 sm:px-6 py-4 text-left font-bold text-gray-700 uppercase tracking-wider text-xs whitespace-nowrap">Phone</th>
                    <th className="px-4 sm:px-6 py-4 text-left font-bold text-gray-700 uppercase tracking-wider text-xs whitespace-nowrap">Area</th>
                    <th className="px-4 sm:px-6 py-4 text-left font-bold text-gray-700 uppercase tracking-wider text-xs whitespace-nowrap">Credit Limit</th>
                    <th className="px-4 sm:px-6 py-4 text-left font-bold text-gray-700 uppercase tracking-wider text-xs whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-400 flex flex-col items-center">
                        <svg className="w-10 h-10 mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        No customers found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 sm:px-6 py-4 font-semibold text-gray-900 whitespace-nowrap">{c.name}</td>
                        <td className="px-4 sm:px-6 py-4 text-gray-600 whitespace-nowrap">{c.phone}</td>
                        <td className="px-4 sm:px-6 py-4 text-gray-500 whitespace-nowrap">{c.area ?? "—"}</td>
                        <td className="px-4 sm:px-6 py-4 font-medium text-gray-700 whitespace-nowrap">Rs. {c.creditLimit.toLocaleString()}</td>
                        <td className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 whitespace-nowrap">
                          <Link
                            href={`/admin/customers/${c.id}`}
                            className="text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                          >
                            {isReadOnly ? "View" : "Edit"}
                          </Link>
                          <Link
                            href={`/admin/customers/${c.id}/ledger`}
                            className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-md text-xs font-bold hover:bg-green-100 transition-colors shadow-sm text-center"
                          >
                            View Ledger
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default withRoleGuard(CustomersPage, ["ADMIN", "MANAGER", "SALESMAN"]);