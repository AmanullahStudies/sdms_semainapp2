// ─────────────────────────────────────────────────────────────────
// /admin/inventory — Full inventory overview page
// Shows all products with current/reserved/available stock
// Access: ADMIN & MANAGER
// Author: Ahsan (M3 — Inventory & Unit System)
// ─────────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import Link from "next/link";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import { formatStockDisplay } from "@/core/lib/units";
import type { ProductUnitInfo } from "@/core/lib/units";

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  units: ProductUnitInfo[];
  currentStockBase: number;
  reservedStockBase: number;
  availableStockBase: number;
  displayUnit: string;
  displayRatio: number;
}

type StockFilter = "all" | "instock" | "outofstock" | "low";

function InventoryPage() {
  const [items, setItems]       = useState<InventoryItem[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState<StockFilter>("all");
  const [refreshing, setRefreshing] = useState(false);

  const fetchInventory = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/v1/inventory/stock", { headers: getAuthHeader() });
      const data = await res.json();
      if (res.ok) setItems(data.data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchInventory(); }, []);

  const outOfStock = items.filter((i) => i.availableStockBase <= 0).length;
  const lowStock   = items.filter((i) => i.availableStockBase > 0 && i.availableStockBase < 50).length;
  const inStock    = items.length - outOfStock;

  // Filter + search
  const filtered = items.filter((i) => {
    const matchSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === "instock")    return i.availableStockBase > 0;
    if (filter === "outofstock") return i.availableStockBase <= 0;
    if (filter === "low")        return i.availableStockBase > 0 && i.availableStockBase < 50;
    return true;
  });

  const stockStatus = (item: InventoryItem): { label: string; color: string; bg: string } => {
    if (item.availableStockBase <= 0)  return { label: "Out of Stock", color: "#dc2626", bg: "#fef2f2" };
    if (item.availableStockBase < 50)  return { label: "Low Stock",    color: "#d97706", bg: "#fffbeb" };
    return { label: "In Stock",        color: "#16a34a", bg: "#f0fdf4" };
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 m-0">Inventory</h1>
            <p className="text-sm text-gray-500 mt-1">
              Real-time stock levels — sorted by availability
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-stretch sm:items-center">
            <button
              onClick={() => fetchInventory(true)}
              disabled={refreshing}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm hover:bg-gray-50 text-center w-full sm:w-auto"
            >
              {refreshing ? "Refreshing..." : "↻ Refresh"}
            </button>
            <Link
              href="/admin/products/new"
              className="bg-gradient-to-br from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold text-center w-full sm:w-auto"
            >
              + Add Product
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Products", value: items.length, color: "#1d4ed8", bg: "#eff6ff", filterVal: "all" as StockFilter },
            { label: "In Stock",       value: inStock,      color: "#16a34a", bg: "#f0fdf4", filterVal: "instock" as StockFilter },
            { label: "Low Stock",      value: lowStock,     color: "#d97706", bg: "#fffbeb", filterVal: "low" as StockFilter },
            { label: "Out of Stock",   value: outOfStock,   color: "#dc2626", bg: "#fef2f2", filterVal: "outofstock" as StockFilter },
          ].map((s) => (
            <button
              key={s.label}
              onClick={() => setFilter(filter === s.filterVal ? "all" : s.filterVal)}
              className="rounded-xl p-4 sm:p-5 text-left transition-all duration-150 border cursor-pointer"
              style={{
                background: filter === s.filterVal ? s.bg : "#fff",
                border: filter === s.filterVal ? `2px solid ${s.color}` : "1px solid #e5e7eb",
              }}
            >
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "2px" }}>{s.label}</div>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-full sm:max-w-sm px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {filter !== "all" && (
            <button
              onClick={() => setFilter("all")}
              className="ml-2 text-xs text-gray-500 underline hover:text-gray-700"
            >
              Clear filter
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading inventory...</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                No products found.{" "}
                {search && <button onClick={() => setSearch("")} className="text-blue-600 underline">Clear search</button>}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {["Product", "Available", "Total Stock", "Reserved", "Unit System", "Status", "Actions"].map((h) => (
                        <th key={h} className="px-4 sm:px-6 py-3 text-left font-semibold text-gray-500 text-xs uppercase tracking-wider whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item) => {
                      const status = stockStatus(item);
                      return (
                        <tr
                          key={item.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          {/* Product name + SKU */}
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <div className="font-semibold text-gray-900">{item.name}</div>
                            <div className="font-mono text-xs text-gray-400 mt-1">
                              {item.sku}
                            </div>
                          </td>

                          {/* Available (most important — shown first) */}
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <span style={{ fontWeight: 700, color: status.color }}>
                              {item.availableStockBase <= 0
                                ? "Out of Stock"
                                : formatStockDisplay(item.availableStockBase, item.units)}
                            </span>
                          </td>

                          {/* Total stock */}
                          <td className="px-4 sm:px-6 py-4 text-gray-700 whitespace-nowrap">
                            {item.currentStockBase <= 0
                              ? <span className="text-gray-300">—</span>
                              : formatStockDisplay(item.currentStockBase, item.units)}
                          </td>

                          {/* Reserved (human readable) */}
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            {item.reservedStockBase > 0 ? (
                              <span className="text-amber-600 font-medium">
                                {formatStockDisplay(item.reservedStockBase, item.units)}
                              </span>
                            ) : (
                              <span className="text-gray-300">None</span>
                            )}
                          </td>

                          {/* Unit system */}
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <div className="flex gap-1 flex-wrap">
                              {[...item.units].sort((a, b) => a.baseRatio - b.baseRatio).map((u) => (
                                <span
                                  key={u.id}
                                  title={`1 ${u.unitName} = ${u.baseRatio} base units`}
                                  style={{
                                    fontSize: "0.7rem", padding: "1px 7px", borderRadius: "999px",
                                    background: u.unitType === "BASE" ? "#eff6ff" : u.unitType === "SECONDARY" ? "#f5f3ff" : "#fff7ed",
                                    color: u.unitType === "BASE" ? "#1d4ed8" : u.unitType === "SECONDARY" ? "#7c3aed" : "#c2410c",
                                    fontWeight: 600
                                  }}
                                >
                                  {u.unitName}
                                </span>
                              ))}
                            </div>
                          </td>

                          {/* Status badge */}
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "3px 10px", borderRadius: "999px", background: status.bg, color: status.color }}>
                              {status.label}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <Link
                              href={`/admin/products/${item.id}`}
                              className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                            >
                              View / Adjust →
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Back link */}
        <div className="mt-6">
          <Link href="/admin/products" className="text-gray-500 text-sm hover:underline">
            ← Back to Products
          </Link>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(InventoryPage, ["ADMIN", "MANAGER"]);
