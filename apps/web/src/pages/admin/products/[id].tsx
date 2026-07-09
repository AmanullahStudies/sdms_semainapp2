import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";

type UnitType = "BASE" | "SECONDARY" | "PRIMARY";

interface ProductUnit {
  id: string;
  unitName: string;
  unitType: UnitType;
  baseRatio: number;
  salePrice: number;
  costPrice: number;
  isDefault: boolean;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  taxPercent: number;
  supplierId: string | null;
  units: ProductUnit[];
  isActive: boolean;
}

function EditProductPage() {
  const router = useRouter();
  const { id } = router.query;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  // Edit fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [taxPercent, setTaxPercent] = useState("0");
  const [supplierId, setSupplierId] = useState("");
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  // Units
  const [units, setUnits] = useState<ProductUnit[]>([]);
  
  // Inventory Modal (Amanullah's feature)
  const [showStockModal, setShowStockModal] = useState(false);
  const [stockUnitId, setStockUnitId] = useState("");
  const [stockType, setStockType] = useState<"ADD" | "REMOVE">("ADD");
  const [stockQty, setStockQty] = useState(1);
  const [adjusting, setAdjusting] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchProduct();
    fetchSuppliers();
  }, [id]);

  const fetchSuppliers = async () => {
    try {
      const res = await fetch("/api/v1/suppliers", { headers: getAuthHeader() });
      const data = await res.json();
      if (data.success) setSuppliers(data.data);
    } catch (err) {
      console.error("Failed to fetch suppliers", err);
    }
  };

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/v1/products/${id}`, { headers: getAuthHeader() });
      const data = await res.json();
      if (data.success) {
        const p = data.data;
        setProduct(p);
        setName(p.name);
        setDescription(p.description || "");
        setTaxPercent(p.taxPercent?.toString() || "0");
        setSupplierId(p.supplierId || "");
        setUnits(p.units || []);
      } else {
        setPageError(data.error?.message || "Failed to load product");
      }
    } catch (err) {
      setPageError("Network error loading product");
    } finally {
      setLoading(false);
    }
  };

  const updateUnit = (idx: number, field: keyof ProductUnit, val: any) => {
    setUnits((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const handleSaveDetails = async () => {
    setSaving(true);
    try {
      const payload = {
        name,
        description: description || null,
        taxPercent: Number(taxPercent),
        supplierId: supplierId || null,
        units: units.map((u) => ({
          id: u.id,
          salePrice: Number(u.salePrice),
          costPrice: Number(u.costPrice),
        })),
      };

      const res = await fetch(`/api/v1/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        alert("Product updated successfully!");
        fetchProduct();
      } else {
        alert(data.error?.message || "Failed to update product");
      }
    } catch (err) {
      alert("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleStockAdjust = async () => {
    if (!stockUnitId || stockQty <= 0) return alert("Select unit and valid quantity");
    setAdjusting(true);
    try {
      const payload = {
        unitId: stockUnitId,
        adjustmentType: stockType,
        quantity: stockQty,
        reference: "Manual Adjustment from Admin",
      };
      const res = await fetch(`/api/v1/products/${id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        alert("Stock adjusted successfully!");
        setShowStockModal(false);
        fetchProduct(); 
      } else {
        alert(data.error?.message || "Failed to adjust stock");
      }
    } catch (err) {
      alert("Network error adjusting stock.");
    } finally {
      setAdjusting(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading product details...</div>;
  if (pageError || !product) return <div className="p-10 text-red-500">{pageError || "Product not found"}</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <Link href="/admin/products" className="text-blue-600 hover:underline text-sm">
            &larr; Back to Products
          </Link>
          <button 
            onClick={() => setShowStockModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-green-700 w-full sm:w-auto text-center"
          >
            Adjust Stock
          </button>
        </div>

        <h1 className="text-2xl font-bold mb-2">Edit Product: {product.sku}</h1>
        <p className="text-gray-500 text-sm mb-6">Update product details, pricing, and supplier.</p>

        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">SKU (Read Only)</label>
              <input type="text" value={product.sku} disabled className="w-full border p-2 rounded bg-gray-100 text-gray-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Select Supplier</label>
              <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="w-full border p-2 rounded">
                <option value="">-- Choose Supplier --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tax (%)</label>
              <input type="number" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} className="w-full border p-2 rounded" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded h-20" />
          </div>
        </div>

        <h2 className="text-xl font-bold mt-8 mb-4">Units & Pricing</h2>
        <div className="space-y-4">
          {units.map((u, i) => (
            <div key={u.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-4 items-start sm:items-center">
              <div>
                <p className="font-bold text-gray-800">{u.unitType} <span className="text-sm font-normal text-gray-500">({u.unitName})</span></p>
                <p className="text-xs text-gray-400 mt-1">Ratio: {u.baseRatio}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Cost Price</label>
                <input type="number" value={u.costPrice} onChange={(e) => updateUnit(i, "costPrice", e.target.value)} className="w-full border p-1 rounded" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Sale Price</label>
                <input type="number" value={u.salePrice} onChange={(e) => updateUnit(i, "salePrice", e.target.value)} className="w-full border p-1 rounded" />
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleSaveDetails} disabled={saving} className="mt-8 w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow-md hover:bg-blue-700">
          {saving ? "Saving Changes..." : "Save Product Details"}
        </button>

        {/* INVENTORY MODAL */}
        {showStockModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full">
              <h3 className="text-lg font-bold mb-4">Adjust Stock</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-1">Select Unit</label>
                  <select value={stockUnitId} onChange={(e) => setStockUnitId(e.target.value)} className="w-full border p-2 rounded">
                    <option value="">-- Choose Unit --</option>
                    {units.map(u => <option key={u.id} value={u.id}>{u.unitName} ({u.unitType})</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setStockType("ADD")} className={`p-2 rounded font-bold border ${stockType === "ADD" ? "bg-green-100 text-green-700 border-green-500" : "bg-gray-50 text-gray-500 border-gray-200"}`}>+ Add Stock</button>
                  <button onClick={() => setStockType("REMOVE")} className={`p-2 rounded font-bold border ${stockType === "REMOVE" ? "bg-red-100 text-red-700 border-red-500" : "bg-gray-50 text-gray-500 border-gray-200"}`}>- Remove Stock</button>
                </div>
                <div>
                  <label className="block text-sm mb-1">Quantity</label>
                  <input type="number" min="1" value={stockQty} onChange={(e) => setStockQty(Number(e.target.value))} className="w-full border p-2 rounded" />
                </div>
                <div className="flex space-x-2 pt-2">
                  <button onClick={handleStockAdjust} disabled={adjusting} className="flex-1 bg-blue-600 text-white py-2 rounded font-bold">{adjusting ? "Wait..." : "Confirm"}</button>
                  <button onClick={() => setShowStockModal(false)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded font-bold">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default withRoleGuard(EditProductPage, ["ADMIN", "MANAGER"]);