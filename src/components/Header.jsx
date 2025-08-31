import React from "react";
import { useAuth } from "../context/AuthContext";
import { User, LogOut, Menu } from "lucide-react";

const Header = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 left-0 md:left-64 right-0 h-16 bg-white shadow flex items-center justify-between px-6 z-40">
      {/* Hamburger menu on mobile */}
      <button
        onClick={toggleSidebar}
        className="md:hidden text-gray-600 hover:text-black"
      >
        <Menu size={26} />
      </button>

      <h1 className="text-lg md:text-xl font-semibold">Admin Dashboard</h1>

      <div className="flex items-center gap-4">
        {user && (
          <div className="hidden sm:flex items-center gap-2">
            <User size={20} className="text-gray-600" />
            <span className="text-gray-800 font-medium">{user.name}</span>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
