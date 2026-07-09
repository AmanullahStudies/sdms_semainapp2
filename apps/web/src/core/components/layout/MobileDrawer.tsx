import Link from "next/link";
import { useAuth } from "@/core/lib/auth";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { LogOut, ChevronDown, X } from "lucide-react";
import { useNavLinks } from "@/core/lib/navigation";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const links = useNavLinks();

  // Close on escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!user) return null;

  const toggleSubmenu = (label: string) => {
    setOpenSubmenu((prev) => (prev === label ? null : label));
  };

  const isActive = (path: string) => {
    if (!path || path === "#") return false;
    const cleanPath = path.split("?")[0];
    if (router.pathname === cleanPath) return true;
    if (cleanPath !== "/admin" && cleanPath !== "/manager" && cleanPath !== "/salesman") {
      return router.pathname.startsWith(cleanPath + "/");
    }
    return false;
  };

  const handleLinkClick = () => {
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden transition-opacity duration-250 ease-out"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-[280px] bg-gray-900 text-white flex flex-col shadow-2xl z-50 md:hidden transition-transform duration-250 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white">SDMS</h2>
            <p className="text-xs text-gray-400 mt-1 uppercase font-semibold tracking-wider">{user.role} PORTAL</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            if (link.children) {
              const isOpenMenu = openSubmenu === link.label;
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
                      className={`w-4 h-4 transition-transform duration-200 ${isOpenMenu ? "rotate-180" : ""}`}
                    />
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-200 ${
                      isOpenMenu ? "max-h-48 mt-1" : "max-h-0"
                    }`}
                  >
                    <div className="ml-4 pl-4 border-l border-gray-700 space-y-1">
                      {link.children.map((child) => (
                        <Link
                          key={child.label}
                          href={child.path}
                          onClick={handleLinkClick}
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

            return (
              <Link
                key={link.label + (link.path || "")}
                href={link.path || "#"}
                onClick={handleLinkClick}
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

        <div className="p-4 border-t border-gray-800">
          <button
            onClick={() => {
              onClose();
              logout();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-300 hover:bg-red-900/30 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </>
  );
}
