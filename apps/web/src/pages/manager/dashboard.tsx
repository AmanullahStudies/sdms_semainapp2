import { useState, useEffect } from "react";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import Link from "next/link";

function ManagerDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(data => {
        if (data.success) setStats(data.data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-6 text-gray-500">Loading dashboard...</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">Manager Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-500 mt-1">Real-time metrics for your distribution network.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Stat Card 1 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Company Outstanding</h3>
          <p className={`text-3xl font-black ${stats?.totalOutstanding > 0 ? 'text-red-600' : 'text-green-600'}`}>
            Rs. {stats?.totalOutstanding?.toLocaleString() || 0}
          </p>
        </div>

        {/* Stat Card 2 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Pending Orders</h3>
          <p className="text-3xl font-black text-yellow-600">{stats?.pendingOrders || 0}</p>
        </div>

        {/* Stat Card 3 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Today's Orders</h3>
          <p className="text-3xl font-black text-blue-600">{stats?.todaysOrders || 0}</p>
        </div>

        {/* Stat Card 4 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Active Salesmen</h3>
          <p className="text-3xl font-black text-gray-800">{stats?.activeSalesmen || 0}</p>
        </div>
      </div>

      {/* Quick Links Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/manager/orders?status=PENDING_APPROVAL" className="flex items-center justify-center py-4 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-gray-300 font-medium transition-all">
            Review Approvals
          </Link>
          <Link href="/manager/payments" className="flex items-center justify-center py-4 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-gray-300 font-medium transition-all">
            Verify Payments
          </Link>
          <Link href="/manager/invoices" className="flex items-center justify-center py-4 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-gray-300 font-medium transition-all">
            View Invoices
          </Link>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(ManagerDashboard, ["MANAGER", "ADMIN"]);
