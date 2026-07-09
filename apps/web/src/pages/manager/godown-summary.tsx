import { useState } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Head from "next/head";

type SummaryItem = {
  product: { id: string; name: string; sku: string };
  totalBaseQty: number;
  lineTotal: number;
};

function GodownSummary() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startInvoice, setStartInvoice] = useState("");
  const [endInvoice, setEndInvoice] = useState("");
  const [year, setYear] = useState(new Date().getFullYear().toString());
  
  const [summary, setSummary] = useState<SummaryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setHasSearched(true);

    try {
      const params = new URLSearchParams();
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      if (startInvoice) params.append("startInvoice", startInvoice);
      if (endInvoice) params.append("endInvoice", endInvoice);
      if (year) params.append("year", year);

      const res = await fetch(`/api/v1/reports/godown-summary?${params.toString()}`, {
        headers: getAuthHeader(),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to fetch summary.");
      }

      setSummary(data.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalQuantity = summary.reduce((acc, item) => acc + item.totalBaseQty, 0);
  const totalValue = summary.reduce((acc, item) => acc + item.lineTotal, 0);

  return (
    <>
      <Head>
        <title>Godown Summary — SDMS</title>
      </Head>
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">Godown Summary</h1>
            <p className="text-sm sm:text-base text-gray-500 mt-1">
              Consolidated product dispatch requirements across selected invoices.
            </p>
          </div>

          {/* Filters Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Filter Criteria</h2>
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Financial Year</label>
                <select 
                  value={year}
                  onChange={e => setYear(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full bg-white"
                >
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Start Date</label>
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={e => setStartDate(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">End Date</label>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={e => setEndDate(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Start Invoice #</label>
                <input 
                  type="number"
                  min="1"
                  placeholder="e.g. 1"
                  value={startInvoice} 
                  onChange={e => setStartInvoice(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">End Invoice #</label>
                <input 
                  type="number"
                  min="1"
                  placeholder="e.g. 50"
                  value={endInvoice} 
                  onChange={e => setEndInvoice(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
                />
              </div>

              <div className="lg:col-span-5 flex justify-end mt-2">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg text-sm transition-colors disabled:opacity-50"
                >
                  {loading ? "Generating..." : "Generate Summary"}
                </button>
              </div>
            </form>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-8">
              {error}
            </div>
          )}

          {/* Results Section */}
          {hasSearched && !loading && !error && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold text-gray-800 text-lg">Dispatch Breakdown</h3>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Total Products</p>
                  <p className="text-2xl font-black text-blue-600">{summary.length}</p>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                      <th className="px-6 py-4 font-semibold whitespace-nowrap">Product Name</th>
                      <th className="px-6 py-4 font-semibold whitespace-nowrap">SKU</th>
                      <th className="px-6 py-4 font-semibold whitespace-nowrap text-right">Dispatch Qty (Base)</th>
                      <th className="px-6 py-4 font-semibold whitespace-nowrap text-right">Est. Value (Rs)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {summary.length > 0 ? (
                      summary.map((item) => (
                        <tr key={item.product.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="px-6 py-4 font-medium text-gray-900">{item.product.name}</td>
                          <td className="px-6 py-4 text-gray-500 text-sm">{item.product.sku}</td>
                          <td className="px-6 py-4 text-right font-bold text-gray-800">
                            {item.totalBaseQty.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-right text-gray-600">
                            {item.lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                          No dispatch items found for the selected criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  {summary.length > 0 && (
                    <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                      <tr>
                        <td colSpan={2} className="px-6 py-4 text-right font-bold text-gray-700">Totals:</td>
                        <td className="px-6 py-4 text-right font-black text-blue-600 text-lg">
                          {totalQuantity.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-gray-700">
                          {totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default withRoleGuard(GodownSummary, ["ADMIN", "MANAGER"]);
