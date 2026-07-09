import { useAuth } from "@/core/lib/auth";
import { Menu, Bell } from "lucide-react";

interface TopBarProps {
  onMenuClick?: () => void;
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const { user, logout } = useAuth();

  if (!user) return null;

  // Safe fallback if 'name' is missing from the user payload
  const displayName = (user as any).name || (user as any).email || "User";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 sm:px-6 shadow-sm z-10 shrink-0">
      <div className="flex items-center gap-3">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 text-gray-500 hover:text-gray-700 md:hidden transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h2 className="text-lg font-semibold text-gray-800 md:hidden">SDMS</h2>
      </div>
      
      <div className="flex items-center gap-4 sm:gap-6">
        <button className="text-gray-500 hover:text-gray-700 relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
        </button>

        <div className="hidden sm:flex items-center gap-4 border-l border-gray-200 pl-6">
          <div className="text-right">
            <p className="text-sm font-bold text-gray-800">{displayName}</p>
            <p className="text-xs text-gray-500">{(user as any).email || "No email"}</p>
          </div>
          <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
            {initial}
          </div>
          <button 
            onClick={logout}
            className="text-sm text-red-600 font-medium hover:text-red-800 hover:underline border-l border-gray-200 pl-4"
          >
            Logout
          </button>
        </div>

        {/* Mobile Avatar */}
        <div className="sm:hidden h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
          {initial}
        </div>
      </div>
    </header>
  );
}
