"use client";

import { Menu, X } from 'lucide-react';
import { useAdminShell } from './AdminShellContext';

export function AdminMenuButton() {
  const { isSidebarOpen, toggleSidebar } = useAdminShell();

  return (
    <button 
      onClick={toggleSidebar}
      className={`md:hidden flex items-center justify-center w-10 h-10 bg-secondary rounded-lg text-black transition-all active:scale-90 mr-3 cursor-pointer ${
        isSidebarOpen ? 'z-[10005]' : 'z-10'
      }`}
      aria-label="Toggle Menu"
    >
      {isSidebarOpen ? <X size={20} strokeWidth={3} /> : <Menu size={20} strokeWidth={3} />}
    </button>
  );
}
