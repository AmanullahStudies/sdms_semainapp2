// ─────────────────────────────────────────────────────────────────
// /admin/products — Product list page with real API data
// Access: ADMIN & MANAGER
// Author: Ahsan (M3 — Product & Inventory Module)
// ─────────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import Link from "next/link";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import { formatStockDisplay } from "@/core/lib/units";
import type { ProductUnitInfo } from "@/core/lib/units";

interface Product {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  isActive: boolean;
  taxPercent: number;
  units: ProductUnitInfo[];
  currentStockBase: number;
}

function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/products", { headers: getAuthHeader() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to load");
      setProducts(data.data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Deactivate "${name}"? This will hide it from all lists.`)) return;
    const res = await fetch(`/api/v1/products/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      alert("Failed to deactivate product.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Products</h1>
            <p className="text-sm text-gray-500 mt-1">Manage products, units and stock</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              href="/admin/inventory"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm font-medium w-full sm:w-auto text-center"
            >
              📦 Stock Levels
            </Link>
            <Link
              href="/admin/products/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium w-full sm:w-auto text-center"
            >
              + Add Product
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-full sm:max-w-sm px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        {/* States */}
        {loading && (
          <div className="text-center py-12 text-gray-500">Loading products...</div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Product</th>
                    <th className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">SKU</th>
                    <th className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Units</th>
                    <th className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Current Stock</th>
                    <th className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Tax %</th>
                    <th className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Status</th>
                    <th className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 sm:px-6 py-10 text-center text-gray-400">
                        No products found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">{product.name}</div>
                          {product.description && (
                            <div className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{product.description}</div>
                          )}
                        </td>
                        <td className="px-4 sm:px-6 py-4 font-mono text-gray-600 whitespace-nowrap">{product.sku}</td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-1 flex-wrap">
                            {product.units.map((u) => (
                              <span
                                key={u.id}
                                className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  u.unitType === "BASE"
                                    ? "bg-blue-100 text-blue-700"
                                    : u.unitType === "SECONDARY"
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-orange-100 text-orange-700"
                                }`}
                              >
                                {u.unitName} (×{u.baseRatio})
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span className={`font-semibold ${product.currentStockBase <= 0 ? "text-red-600" : "text-green-700"}`}>
                            {product.currentStockBase <= 0
                              ? "Out of Stock"
                              : formatStockDisplay(product.currentStockBase, product.units)}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-gray-600 whitespace-nowrap">{product.taxPercent}%</td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                          }`}>
                            {product.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <Link
                              href={`/admin/products/${product.id}`}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Edit
                            </Link>
                            <button
                              onClick={() => handleDeactivate(product.id, product.name)}
                              className="text-red-500 hover:text-red-700 font-medium"
                            >
                              Deactivate
                            </button>
                          </div>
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

export default withRoleGuard(AdminProductsPage, ["ADMIN", "MANAGER"]);
