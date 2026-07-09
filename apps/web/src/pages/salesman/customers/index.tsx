import { useState, useEffect } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function SalesmanCustomers() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await fetch("/api/customers", { headers: getAuthHeader() });
        const data = await res.json();
        // Salesmen only need to see Active customers
        if (data.success) setCustomers(data.data.filter((c: any) => c.isActive));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Select Customer</h1>
      
      {loading ? (
        <p className="text-gray-500">Loading routes...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {customers.map((c) => (
            <div key={c.id} className="bg-white p-4 sm:p-6 rounded-lg shadow border border-gray-100 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">{c.name}</h2>
                <p className="text-sm text-gray-500 mt-1">{c.area || "No Area Set"}</p>
                <div className="mt-4 bg-gray-50 p-3 rounded text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">{c.phone}</span>
                  </div>
                  <div className="flex justify-between text-red-600 font-semibold">
                    <span>Owed:</span>
                    <span>Rs. {c.balance.outstanding.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-col sm:flex-row gap-2">
                <Link href={`/salesman/orders/new?customerId=${c.id}`} className="flex-1 bg-blue-600 text-white text-center py-2 rounded hover:bg-blue-700 font-medium text-sm sm:text-base">
                  Create Order
                </Link>
                <Link href={`/salesman/payments/new?customerId=${c.id}`} className="flex-1 bg-green-600 text-white text-center py-2 rounded hover:bg-green-700 font-medium text-sm sm:text-base">
                  Log Payment
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default withRoleGuard(SalesmanCustomers, ["SALESMAN"]);
