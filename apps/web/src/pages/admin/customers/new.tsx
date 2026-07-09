// ─────────────────────────────────────────────────────────────────
// /admin/customers/new — Create new customer
// Access: ADMIN & MANAGER
// Author: Ahsan (M3 — Product & Inventory Module)
// ─────────────────────────────────────────────────────────────────

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";

function NewCustomerPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [creditLimit, setCreditLimit] = useState("0");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    if (!name.trim() || !phone.trim()) {
      setError("Name and phone are required.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), address, area, creditLimit: Number(creditLimit) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message || "Failed to create customer.");
        return;
      }
      router.push("/admin/customers");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-xl mx-auto">
        <Link href="/admin/customers" className="text-blue-600 hover:text-blue-800 text-sm mb-4 sm:mb-6 inline-block">
          ← Back to Customers
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Add New Customer</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>
        )}

        <div className="bg-white rounded-xl shadow p-4 sm:p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ahmed General Store"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="03XX-XXXXXXX"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)}
              placeholder="Shop address..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Area / Route</label>
            <input value={area} onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Gulberg, Model Town..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Credit Limit (Rs.)</label>
            <input type="number" value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleSubmit} disabled={submitting}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium">
              {submitting ? "Creating..." : "Create Customer"}
            </button>
            <Link href="/admin/customers"
              className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm">
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(NewCustomerPage, ["ADMIN", "MANAGER"]);
