import React from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  PlusSquare,
  FileText,
  MessageSquare,
  Image,
  X,
} from "lucide-react";

const Sidebar = ({ isOpen, toggleSidebar }) => {
  return (
    <div
      className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white shadow-lg flex flex-col transform transition-transform duration-300 z-50
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700">
        <h2 className="text-xl font-bold">Blogs Admin</h2>
        <button
          className="md:hidden text-gray-400 hover:text-white"
          onClick={toggleSidebar}
        >
          <X size={24} />
        </button>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-3">
        <Link
          to="/"
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700"
        >
          <LayoutDashboard size={20} /> Dashboard
        </Link>
        <Link
          to="/blogs/new"
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700"
        >
          <PlusSquare size={20} /> Add New Blog
        </Link>
        <Link
          to="/blogs"
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700"
        >
          <FileText size={20} /> Blogs
        </Link>
        <Link
          to="/testimonials"
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700"
        >
          <MessageSquare size={20} /> Testimonials
        </Link>
        <Link
          to="/gallery"
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700"
        >
          <Image size={20} /> Gallery
        </Link>
      </nav>
    </div>
  );
};

export default Sidebar;
