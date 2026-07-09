import { withRoleGuard, useAuth } from "@/core/lib/auth";
import Link from "next/link";
import { FilePlus, ClipboardList, CreditCard, Users } from "lucide-react";

function SalesmanDashboard() {
  const { user } = useAuth();
  
  // Safe fallback if 'name' is missing from the user payload
  const displayName = (user as any)?.name || (user as any)?.email || "Salesman";

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-8 bg-blue-600 text-white rounded-2xl p-6 sm:p-8 shadow-md bg-gradient-to-r from-[#022448] to-blue-800">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">Welcome back, {displayName}!</h1>
        <p className="text-blue-100 max-w-lg">Ready for another productive day in the field? Access your most common tasks below.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link href="/salesman/orders/new" className="flex flex-col items-center justify-center p-6 bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md hover:border-blue-200 transition-all group">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <FilePlus className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-800 text-center">New Order</span>
        </Link>
        
        <Link href="/salesman/payments/new" className="flex flex-col items-center justify-center p-6 bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md hover:border-blue-200 transition-all group">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-green-600 group-hover:text-white transition-colors">
            <CreditCard className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-800 text-center">Record Payment</span>
        </Link>

        <Link href="/salesman/orders" className="flex flex-col items-center justify-center p-6 bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md hover:border-blue-200 transition-all group">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <ClipboardList className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-800 text-center">My Orders</span>
        </Link>

        <Link href="/salesman/customers" className="flex flex-col items-center justify-center p-6 bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md hover:border-blue-200 transition-all group">
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-600 group-hover:text-white transition-colors">
            <Users className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-800 text-center">Customers</span>
        </Link>
      </div>
      
    </div>
  );
}

export default withRoleGuard(SalesmanDashboard, ["SALESMAN", "MANAGER", "ADMIN"]);
