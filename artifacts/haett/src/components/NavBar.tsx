import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { LogOut } from "lucide-react";

interface NavBarProps {
  userName?: string;
  isAdmin?: boolean;
}

export default function NavBar({ userName, isAdmin }: NavBarProps) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("haett_token");
    queryClient.setQueryData(getGetMeQueryKey(), null);
    queryClient.clear();
    setLocation("/partner");
  };

  return (
    <header className="w-full px-6 py-4 flex items-center justify-between border-b border-white/8 bg-[#0A0A0F]/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="font-display font-bold text-xl tracking-tight text-[#FF6B35]">
        HAETT
        {isAdmin && (
          <span className="ml-2 text-xs font-sans font-semibold text-[#9CA3AF] tracking-wider uppercase">
            Admin
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {userName && (
          <span className="text-sm text-[#9CA3AF] hidden sm:block">
            {userName}
          </span>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-medium text-[#9CA3AF] hover:text-[#F5F5F7] transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
