import Link from "next/link";
import { useAuth } from "@/core/lib/auth";
import { useRouter } from "next/router";
import { useState } from "react";
import { LogOut, ChevronDown } from "lucide-react";
import { useNavLinks } from "@/core/lib/navigation";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const links = useNavLinks();

  if (!user) return null;

  const toggleSubmenu = (label: string) => {
    setOpenSubmenu((prev) => (prev === label ? null : label));
  };

  const isActive = (path: string) => {
    if (!path || path === "#") return false;
    // Strip query params for comparison
    const cleanPath = path.split("?")[0];
    if (router.pathname === cleanPath) return true;
    // Prefix match for nested routes, but not for root-level like /admin
    if (cleanPath !== "/admin" && cleanPath !== "/manager" && cleanPath !== "/salesman") {
      return router.pathname.startsWith(cleanPath + "/");
    }
    return false;
  };

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-full shadow-xl hidden md:flex">
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-2xl font-black tracking-tight text-white">SDMS</h2>
        <p className="text-xs text-gray-400 mt-1 uppercase font-semibold tracking-wider">{user.role} PORTAL</p>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          // Submenu item
          if (link.children) {
            const isOpen = openSubmenu === link.label;
            const isChildActive = link.children.some((child) => isActive(child.path));
            return (
              <div key={link.label}>
                <button
                  onClick={() => toggleSubmenu(link.label)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isChildActive
                      ? "bg-blue-600/20 text-blue-300"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {link.icon}
                    {link.label}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${
                    isOpen ? "max-h-48 mt-1" : "max-h-0"
                  }`}
                >
                  <div className="ml-4 pl-4 border-l border-gray-700 space-y-1">
                    {link.children.map((child) => (
                      <Link
                        key={child.label}
                        href={child.path}
                        className={`block px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          isActive(child.path)
                            ? "bg-blue-600 text-white shadow-md"
                            : "text-gray-400 hover:bg-gray-800 hover:text-white"
                        }`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          }

          // Regular nav item
          return (
            <Link
              key={link.label + (link.path || "")}
              href={link.path || "#"}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.path || "")
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              {link.icon}
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout — always at bottom, separated by border */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-300 hover:bg-red-900/30 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}