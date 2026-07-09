import Link from "next/link";
import { useRouter } from "next/router";
import { Home, Users, Plus, ClipboardList, CreditCard } from "lucide-react";
import { useAuth } from "@/core/lib/auth";

export default function BottomTabBar() {
  const router = useRouter();
  const { user } = useAuth();

  if (!user || user.role !== "SALESMAN") return null;

  const isActive = (path: string) => router.pathname.startsWith(path);

  return (
    <>
      <div className="h-[56px] w-full md:hidden" /> {/* Spacer */}
      <nav className="fixed bottom-0 left-0 w-full h-[56px] bg-white border-t border-gray-200 z-40 md:hidden pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around h-full px-2">
          
          <Link href="/salesman/dashboard" className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${isActive("/salesman/dashboard") ? "text-[#022448]" : "text-gray-400"}`}>
            <Home className={`w-5 h-5 ${isActive("/salesman/dashboard") ? "fill-current" : ""}`} />
            <span className="text-[10px] font-bold">Home</span>
          </Link>

          <Link href="/salesman/customers" className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${isActive("/salesman/customers") ? "text-[#022448]" : "text-gray-400"}`}>
            <Users className={`w-5 h-5 ${isActive("/salesman/customers") ? "fill-current" : ""}`} />
            <span className="text-[10px] font-bold">Customers</span>
          </Link>

          {/* FAB (Floating Action Button) for New Order */}
          <div className="relative -top-4 w-16 h-full flex justify-center">
            <Link 
              href="/salesman/orders/new" 
              className="absolute flex items-center justify-center w-12 h-12 bg-[#022448] rounded-full text-white shadow-lg hover:bg-[#1e3a5f] transition-colors"
            >
              <Plus className="w-6 h-6" />
            </Link>
          </div>

          <Link href="/salesman/orders" className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${isActive("/salesman/orders") && router.pathname !== "/salesman/orders/new" ? "text-[#022448]" : "text-gray-400"}`}>
            <ClipboardList className={`w-5 h-5 ${isActive("/salesman/orders") && router.pathname !== "/salesman/orders/new" ? "fill-current" : ""}`} />
            <span className="text-[10px] font-bold">Orders</span>
          </Link>

          <Link href="/salesman/payments" className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${isActive("/salesman/payments") ? "text-[#022448]" : "text-gray-400"}`}>
            <CreditCard className={`w-5 h-5 ${isActive("/salesman/payments") ? "fill-current" : ""}`} />
            <span className="text-[10px] font-bold">Payments</span>
          </Link>

        </div>
      </nav>
    </>
  );
}
