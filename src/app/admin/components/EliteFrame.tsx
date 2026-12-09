"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAdminShell } from './AdminShellContext';
import {
  ADMIN_NAV_GROUPS,
  isAdminNavPathActive,
  type AdminNavGroup,
  type AdminNavIconKey,
} from '@/lib/admin-navigation';
import {
  LayoutDashboard,
  BarChart3,
  ShoppingBag,
  Users,
  Mail,
  Settings,
  LogOut,
  Ticket,
  FileText,
  Package,
  MessageSquare,
  Truck,
  Megaphone,
  ShoppingCart,
  Newspaper,
  X,
  type LucideIcon,
} from 'lucide-react';

const NAV_ICONS: Record<AdminNavIconKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  orders: ShoppingBag,
  analytics: BarChart3,
  products: Package,
  abandonedCarts: ShoppingCart,
  shipping: Truck,
  invoices: FileText,
  customers: Users,
  leads: MessageSquare,
  blog: Newspaper,
  broadcast: Megaphone,
  coupons: Ticket,
  emails: Mail,
  settings: Settings,
};

interface EliteFrameProps {
  navGroups?: AdminNavGroup[];
}

export function EliteFrame({ navGroups = ADMIN_NAV_GROUPS }: EliteFrameProps) {
  const { isSidebarOpen, setSidebarOpen } = useAdminShell();
  const pathname = usePathname();
  const [adminEmail, setAdminEmail] = useState<string>('admin@wevino.be');

  useEffect(() => {
    import('@/utils/supabase/client')
      .then(({ createClient }) => createClient().auth.getUser())
      .then(({ data }) => {
        if (data?.user?.email) {
          setAdminEmail(data.user.email);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-[#140609]/70 z-[10000] md:hidden backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Unified Desktop Sidebar & Mobile Drawer */}
      <aside
        aria-label="Navigation Administration WeVino"
        className={`
          flex flex-col h-dvh bg-white border-r border-slate-200 z-[10001] md:z-30
          fixed top-0 transition-transform duration-300 ease-in-out
          w-[276px] min-w-[276px]
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          left-0 md:relative md:h-full shadow-[4px_0_24px_rgba(0,0,0,0.03)]
        `}
      >
        {/* Top Brand Header */}
        <div className="shrink-0 px-4 py-4 sm:px-5 sm:py-5 border-b border-slate-100 flex items-center justify-between gap-2">
          <Link
            href="/admin"
            className="flex items-center gap-3 min-w-0"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="bg-[#FAF6F0] w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] flex items-center justify-center shadow-xs shrink-0 overflow-hidden border border-[#E6DDD0]">
              <Image
                src="/images/wevino-logo.jpg"
                alt="Logo WeVino"
                width={44}
                height={44}
                className="w-full h-full object-cover hover:scale-105 transition-transform"
              />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <span className="text-[15px] font-black uppercase tracking-wider text-[#190D10] leading-none mb-1 font-editorial truncate">
                WEVINO
              </span>
              <span className="text-[10px] text-[#5E1724] font-black uppercase tracking-[0.22em] leading-none">
                ADMIN
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu de navigation"
            className="md:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors active:scale-90 shrink-0 cursor-pointer"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable Workflow-Ordered Navigation Groups */}
        <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-3.5 space-y-4 custom-scrollbar">
          {navGroups.map((group) => (
            <div key={group.id} className="space-y-1">
              <div className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 select-none">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isAdminNavPathActive(pathname, item.path);
                  const Icon = NAV_ICONS[item.iconKey] || LayoutDashboard;
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`
                        min-h-[40px] flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-all group
                        ${
                          active
                            ? 'bg-[#190D10] text-white shadow-xs font-bold'
                            : 'text-slate-600 hover:text-[#190D10] hover:bg-[#FAF6F0] font-medium'
                        }
                      `}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          size={17}
                          strokeWidth={active ? 2.25 : 2}
                          className={`shrink-0 transition-colors ${
                            active
                              ? 'text-[#DFC078]'
                              : 'text-slate-400 group-hover:text-[#5E1724]'
                          }`}
                        />
                        <span className="text-[13px] leading-snug truncate">
                          {item.name}
                        </span>
                      </span>
                      {active && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#C8A253] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Admin Profile & Logout */}
        <div className="shrink-0 p-4 border-t border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-full bg-[#5E1724] text-[#DFC078] flex items-center justify-center text-[10px] font-black shrink-0">
              WV
            </div>
            <div className="flex-1 overflow-hidden text-left">
              <p className="text-[10px] font-black text-slate-900 uppercase truncate">
                {adminEmail}
              </p>
              <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                Admin de la cave
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const { createClient } = await import('@/utils/supabase/client');
                const supabase = createClient();
                await supabase.auth.signOut();
                window.location.href = '/admin/login';
              }}
              className="text-slate-400 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-red-50 cursor-pointer shrink-0"
              title="Se déconnecter"
              aria-label="Se déconnecter"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
