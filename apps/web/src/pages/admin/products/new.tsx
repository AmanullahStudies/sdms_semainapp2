import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";

type UnitType = "BASE" | "SECONDARY" | "PRIMARY";

interface UnitInput {
  unitName: string;
  unitType: UnitType;
  baseRatio: number;
  salePrice: string;
  costPrice: string;
  isDefault: boolean;
}

// 🔗 Amanullah's updated constants
const UNIT_PRESETS: Record<UnitType, UnitInput> = {
  BASE: { unitName: "Piece", unitType: "BASE", baseRatio: 1, salePrice: "", costPrice: "", isDefault: true },
  SECONDARY: { unitName: "Box", unitType: "SECONDARY", baseRatio: 12, salePrice: "", costPrice: "", isDefault: false },
  PRIMARY: { unitName: "Carton", unitType: "PRIMARY", baseRatio: 144, salePrice: "", costPrice: "", isDefault: false },
};

function NewProductPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [taxPercent, setTaxPercent] = useState("0");
  
  // 🔗 Our Supplier additions
  const [supplierId, setSupplierId] = useState("");
  const [suppliers, setSuppliers] = useState<any[]>([]);

  const [units, setUnits] = useState<UnitInput[]>([UNIT_PRESETS.BASE]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔗 Amanullah's UI toggles
  const hasSecondary = units.some((u) => u.unitType === "SECONDARY");
  const hasPrimary = units.some((u) => u.unitType === "PRIMARY");

  useEffect(() => {
    fetch("/api/v1/suppliers", { headers: getAuthHeader() })
      .then(res => res.json())
      .then(data => {
        if (data.success) setSuppliers(data.data);
      })
      .catch(err => console.error("Failed to fetch suppliers", err));
  }, []);

  const addUnit = (type: UnitType) => {
    if (units.find((u) => u.unitType === type)) return;
    setUnits((prev) => [...prev, { ...UNIT_PRESETS[type] }]);
  };

  const removeUnit = (type: UnitType) => {
    if (type === "BASE") return;
    setUnits((prev) => prev.filter((u) => u.unitType !== type));
  };

  const updateUnit = (type: UnitType, field: keyof UnitInput, value: any) => {
    setUnits((prev) =>
      prev.map((u) => (u.unitType === type ? { ...u, [field]: value } : u))
    );
  };

  const handleSubmit = async () => {
    setError(null);

    if (!name.trim() || !sku.trim() || !supplierId) {
      setError("Name, SKU, and Supplier are required.");
      return;
    }

    const baseUnit = units.find((u) => u.unitType === "BASE");
    if (!baseUnit || !baseUnit.salePrice || !baseUnit.costPrice) {
      setError("BASE unit must have a Sale Price and Cost Price.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        sku: sku.trim(),
        description: description.trim() || null,
        taxPercent: Number(taxPercent),
        supplierId, 
        units: units.map((u) => ({
          unitName: u.unitName,
          unitType: u.unitType,
          baseRatio: u.baseRatio,
          salePrice: Number(u.salePrice),
          costPrice: Number(u.costPrice),
          isDefault: u.isDefault,
        })),
      };

      const res = await fetch("/api/v1/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error?.message || "Failed to create product.");
        return;
      }

      router.push("/admin/products");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Link href="/admin/products" className="text-blue-600 hover:underline text-sm mb-4 sm:mb-6 inline-block">
          &larr; Back to Products
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">Create New Product</h1>

        {error && <div className="bg-red-50 text-red-700 p-4 rounded mb-6 border border-red-200">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* LEFT: Product Details */}
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
            <h2 className="font-bold text-lg mb-4">Basic Info</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Product Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border p-2 rounded" placeholder="e.g. Chilli Milli" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">SKU</label>
                <input type="text" value={sku} onChange={e => setSku(e.target.value)} className="w-full border p-2 rounded" placeholder="e.g. CM-001" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">Select Supplier *</label>
              <select value={supplierId} onChange={e => setSupplierId(e.target.value)} className="w-full border p-2 rounded">
                <option value="">-- Choose Supplier --</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">Tax (%)</label>
              <input type="number" value={taxPercent} onChange={e => setTaxPercent(e.target.value)} className="w-full border p-2 rounded" />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-1">Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full border p-2 rounded h-20" />
            </div>
          </div>

          {/* RIGHT: Units */}
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <h2 className="font-bold text-lg">Units & Pricing</h2>
              <div className="flex flex-wrap gap-2">
                {!hasSecondary && (
                  <button onClick={() => addUnit("SECONDARY")} className="bg-purple-100 text-purple-700 px-3 py-1 rounded text-sm font-bold">+ Box</button>
                )}
                {!hasPrimary && (
                  <button onClick={() => addUnit("PRIMARY")} className="bg-orange-100 text-orange-700 px-3 py-1 rounded text-sm font-bold">+ Carton</button>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {["BASE", "SECONDARY", "PRIMARY"].map((type) => {
                const unit = units.find(u => u.unitType === type);
                if (!unit) return null;
                return (
                  <div key={type} className={`border p-4 rounded-xl relative ${type === 'BASE' ? 'border-blue-200 bg-blue-50' : type === 'SECONDARY' ? 'border-purple-200 bg-purple-50' : 'border-orange-200 bg-orange-50'}`}>
                    {type !== "BASE" && (
                      <button onClick={() => removeUnit(type as UnitType)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold">✖</button>
                    )}
                    <h3 className="font-bold mb-2">{type} UNIT ({unit.unitName})</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
                      <div>
                        <label className="block text-xs text-gray-600">Cost Price</label>
                        <input type="number" value={unit.costPrice} onChange={e => updateUnit(unit.unitType, "costPrice", e.target.value)} className="w-full border p-1 rounded text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600">Sale Price</label>
                        <input type="number" value={unit.salePrice} onChange={e => updateUnit(unit.unitType, "salePrice", e.target.value)} className="w-full border p-1 rounded text-sm" />
                      </div>
                    </div>
                    {type !== "BASE" && (
                      <div className="mt-2">
                        <label className="block text-xs text-gray-600">Ratio (How many BASE units?)</label>
                        <input type="number" value={unit.baseRatio} onChange={e => updateUnit(unit.unitType, "baseRatio", Number(e.target.value))} className="w-full border p-1 rounded text-sm" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <button onClick={handleSubmit} disabled={submitting} className="mt-6 w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow hover:bg-blue-700">
              {submitting ? "Saving..." : "Create Product"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(NewProductPage, ["ADMIN", "MANAGER"]);