import { useAuth } from "@/core/lib/auth";
import {
  LayoutDashboard,
  UserCog,
  Package,
  Users,
  BarChart3,
  ClipboardList,
  Settings,
  Warehouse,
  FileText,
  FilePlus,
  ShoppingCart,
  CreditCard,
  Truck,
  Home,
  Bell,
  Eye,
} from "lucide-react";
import React from "react";

export interface NavItem {
  label: string;
  path?: string;
  icon: React.ReactNode;
  children?: { label: string; path: string }[];
}

export function useNavLinks(): NavItem[] {
  const { user } = useAuth();

  if (!user) return [];

  switch (user.role) {
    case "ADMIN":
      return [
        { label: "Dashboard", path: "/admin/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
        { label: "User Management", path: "/admin/users", icon: <UserCog className="w-4 h-4" /> },
        { label: "Products & Stock", path: "/admin/products", icon: <Package className="w-4 h-4" /> },
        { label: "Suppliers", path: "/admin/suppliers", icon: <Truck className="w-4 h-4" /> },
        { label: "Customers", path: "/admin/customers", icon: <Users className="w-4 h-4" /> },
        {
          label: "Reports",
          icon: <BarChart3 className="w-4 h-4" />,
          children: [
            { label: "Daily Sales Report", path: "/manager/reports/sales" },
            { label: "Outstanding Balances", path: "/manager/reports/outstanding" },
          ],
        },
        { label: "Audit Logs", path: "/admin/inventory", icon: <ClipboardList className="w-4 h-4" /> },
        { label: "Settings", path: "/admin/settings", icon: <Settings className="w-4 h-4" /> },
        { label: "Manager View", path: "/manager/orders", icon: <Eye className="w-4 h-4" /> },
      ];
    case "MANAGER":
      return [
        { label: "Dashboard", path: "/manager/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
        { label: "Godown Summary", path: "/manager/godown-summary", icon: <Warehouse className="w-4 h-4" /> },
        { label: "Invoices", path: "/manager/invoices", icon: <FileText className="w-4 h-4" /> },
        { label: "New Invoice / Sale", path: "/salesman/orders/new", icon: <FilePlus className="w-4 h-4" /> },
        {
          label: "Orders",
          icon: <ShoppingCart className="w-4 h-4" />,
          children: [
            { label: "Pending Approvals", path: "/manager/orders?status=PENDING_APPROVAL" },
            { label: "All Orders", path: "/manager/orders" },
            { label: "Approved Invoices", path: "/manager/invoices" },
          ],
        },
        { label: "Payment Verification", path: "/manager/payments", icon: <CreditCard className="w-4 h-4" /> },
        { label: "Purchase from Supplier", path: "/manager/purchase", icon: <Truck className="w-4 h-4" /> },
        {
          label: "Reports",
          icon: <BarChart3 className="w-4 h-4" />,
          children: [
            { label: "Daily Sales Report", path: "/manager/reports/sales" },
            { label: "Outstanding Balances", path: "/manager/reports/outstanding" },
          ],
        },
        { label: "Products", path: "/admin/products", icon: <Package className="w-4 h-4" /> },
        { label: "Suppliers", path: "/admin/suppliers", icon: <Truck className="w-4 h-4" /> },
      ];
    case "SALESMAN":
      return [
        { label: "Dashboard", path: "/salesman/dashboard", icon: <Home className="w-4 h-4" /> },
        { label: "New Invoice / Sale", path: "/salesman/orders/new", icon: <FilePlus className="w-4 h-4" /> },
        { label: "My Orders", path: "/salesman/orders", icon: <ClipboardList className="w-4 h-4" /> },
        { label: "Record Payment", path: "/salesman/payments/new", icon: <CreditCard className="w-4 h-4" /> },
        { label: "Customers", path: "/salesman/customers", icon: <Users className="w-4 h-4" /> },
        { label: "My Payment Logs", path: "/salesman/payments", icon: <CreditCard className="w-4 h-4" /> },
        { label: "Notifications", path: "#", icon: <Bell className="w-4 h-4" /> },
      ];
    default:
      return [];
  }
}
