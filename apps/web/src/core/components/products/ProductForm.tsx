import { useState } from "react";
import { getAuthHeader } from "@/core/lib/auth";

export default function ProductForm({ initialData = null, onSuccess }: { initialData?: any, onSuccess: () => void }) {
  // If creating new, we need base unit fields. If editing, we just edit product fields.
  const isEditing = !!initialData;

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    sku: initialData?.sku || "",
    description: initialData?.description || "",
    taxPercent: initialData?.taxPercent || 0,
    isActive: initialData?.isActive ?? true,
    // Base unit fields (only used during creation)
    baseUnitName: "Pack", 
    baseUnitSalePrice: 0,
    baseUnitCostPrice: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const url = isEditing ? `/api/products/${initialData.id}` : `/api/products`;
    const method = isEditing ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (!data.success) throw new Error(data.error?.message || "Operation failed");
      
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow border border-gray-100">
      {error && <div className="bg-red-50 text-red-600 p-3 rounded">{error}</div>}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Product Name</label>
          <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">SKU</label>
          <input required type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tax (%)</label>
          <input type="number" step="0.01" value={formData.taxPercent} onChange={e => setFormData({...formData, taxPercent: Number(e.target.value)})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
        </div>

        {isEditing && (
          <div className="flex items-center mt-6">
            <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="h-4 w-4 text-blue-600 rounded border-gray-300" />
            <label className="ml-2 block text-sm text-gray-900">Active Product</label>
          </div>
        )}
      </div>

      {!isEditing && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Base Unit Configuration</h3>
          <p className="text-sm text-gray-500 mb-4">Every product must have a base (smallest) unit. You can add Boxes/Cartons later.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Base Unit Name</label>
              <input required type="text" placeholder="e.g. Pack, Piece" value={formData.baseUnitName} onChange={e => setFormData({...formData, baseUnitName: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Sale Price (PKR)</label>
              <input required type="number" step="0.01" value={formData.baseUnitSalePrice} onChange={e => setFormData({...formData, baseUnitSalePrice: Number(e.target.value)})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Cost Price (PKR)</label>
              <input required type="number" step="0.01" value={formData.baseUnitCostPrice} onChange={e => setFormData({...formData, baseUnitCostPrice: Number(e.target.value)})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
            </div>
          </div>
        </div>
      )}

      <div className="pt-4">
        <button disabled={loading} type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Saving..." : isEditing ? "Update Product" : "Create Product & Unit"}
        </button>
      </div>
    </form>
  );
}
