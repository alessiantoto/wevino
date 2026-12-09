"use client";

import { Menu, X } from 'lucide-react';
import { useAdminShell } from './AdminShellContext';

export function AdminMenuButton() {
  const { isSidebarOpen, toggleSidebar } = useAdminShell();

  return (
    <button
      type="button"
      onClick={toggleSidebar}
      className={`md:hidden flex items-center justify-center w-10 h-10 bg-[#5E1724] hover:bg-[#3D0E17] rounded-xl text-white shadow-xs transition-all active:scale-90 mr-2 cursor-pointer ${
        isSidebarOpen ? 'z-[10005]' : 'z-10'
      }`}
      aria-label="Ouvrir ou fermer le menu"
    >
      {isSidebarOpen ? <X size={20} strokeWidth={2.5} /> : <Menu size={20} strokeWidth={2.5} />}
    </button>
  );
}
