"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAdminShell } from './AdminShellContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Clock,
  Users, 
  Mail, 
  Settings, 
  LogOut,
  Ticket,
  FileText,
  Package,
  TrendingUp,
  Shield,
  MessageSquare,
  Truck,
  Zap,
  Megaphone,
  Tag,
  RefreshCw,
  Star,
  Newspaper,
  Video,
  BarChart2
} from 'lucide-react';

export function EliteFrame() {
  const { isSidebarOpen, setSidebarOpen } = useAdminShell();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const items = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin' },
    { name: 'Statistici & Trafic', icon: <BarChart2 size={20} />, path: '/admin/statistici' },
    { name: 'Comenzi', icon: <ShoppingBag size={20} />, path: '/admin/orders' },
    { name: 'Abandonate', icon: <Clock size={17} />, path: '/admin/abandoned', isSubItem: true },
    { name: 'Retururi', icon: <RefreshCw size={20} />, path: '/admin/returns' },
    { name: 'Produse', icon: <Package size={20} />, path: '/admin/products' },
    { name: 'Clienți', icon: <Users size={20} />, path: '/admin/customers' },
    { name: 'Afiliați', icon: <TrendingUp size={20} />, path: '/admin/affiliates' },
    { name: 'Cupoane', icon: <Ticket size={20} />, path: '/admin/coupons' },
    { name: 'Curieri & Livrare', icon: <Truck size={20} />, path: '/admin/shipping' },
    { name: 'Facturi', icon: <FileText size={20} />, path: '/admin/invoices' },
    { name: 'E-mailuri Automate', icon: <Mail size={20} />, path: '/admin/emails' },
    { name: 'Campanii', icon: <Megaphone size={20} />, path: '/admin/marketing/broadcast' },
    { name: 'Promoție', icon: <Tag size={20} />, path: '/admin/marketing/promo' },
    { name: 'Leads & Contact', icon: <MessageSquare size={20} />, path: '/admin/leads' },
    { name: 'Recenzii', icon: <Star size={20} />, path: '/admin/reviews' },
    { name: 'Articole Blog', icon: <Newspaper size={20} />, path: '/admin/blog' },
    { name: 'Video', icon: <Video size={20} />, path: '/admin/videos' },
    { name: 'Setări', icon: <Settings size={20} />, path: '/admin/settings' },
  ];

  if (!mounted) return null;

  return (
    <>
      {/* 🛡️ ELITE COVER */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/95 z-[10000] md:hidden backdrop-blur-md"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 🚀 ELITE PANEL */}
      <div 
        className={`
          flex flex-col h-screen bg-white border-r border-slate-200 z-[10001]
          fixed top-0 transition-all duration-300 ease-in-out
          w-[280px] min-w-[280px]
          ${isSidebarOpen ? 'left-0' : '-left-[280px] md:left-0'}
          md:relative md:h-full shadow-[4px_0_24px_rgba(0,0,0,0.02)]
        `}
      >
        <div className="p-8 border-b border-slate-100">
          <Link href="/admin" className="flex items-center gap-4" onClick={() => setSidebarOpen(false)}>
             <div className="w-16 h-16 flex items-center justify-center shrink-0 overflow-hidden">
                <Image 
                  src="/images/logo_nou.png" 
                  alt="Primera Top Logo" 
                  width={64} 
                  height={64} 
                  className="w-full h-full object-contain hover:scale-105 transition-transform"
                />
             </div>
             <div className="flex flex-col justify-center">
                <span className="text-[15px] font-black uppercase tracking-widest text-slate-900 leading-none mb-1">Primera</span>
                <span className="text-[10px] text-secondary font-black uppercase tracking-[0.2em] leading-none">Admin</span>
             </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1 mt-4 overflow-y-auto scrollbar-hide">
          {items.map((item) => {
            const isSub = (item as any).isSubItem;
            const isOrdersActive = item.path === '/admin/orders' && pathname === '/admin/orders';
            const isAbandonedActive = item.path === '/admin/abandoned' && (pathname === '/admin/abandoned' || pathname.startsWith('/admin/orders/abandoned'));
            const active = isOrdersActive || isAbandonedActive || (item.path !== '/admin/orders' && item.path !== '/admin/abandoned' && pathname === item.path);

            return (
              <Link 
                key={item.name} 
                href={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3.5 rounded-xl transition-all group font-medium
                  ${isSub 
                    ? 'ml-4 pl-3.5 pr-3 py-2 text-xs border-l-2' 
                    : 'px-4 py-3 text-sm'}
                  ${active 
                    ? isSub
                      ? 'border-amber-500 bg-amber-50/80 text-amber-950 font-bold shadow-2xs'
                      : 'bg-[#f4f6f8] text-slate-900 shadow-sm border border-slate-200/50' 
                    : isSub
                      ? 'border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50/60'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}
                `}
              >
                <span className={active ? (isSub ? 'text-amber-600' : 'text-secondary') : 'text-slate-400 group-hover:text-slate-600'}>
                  {item.icon}
                </span>
                <span className={`truncate ${active ? 'font-bold' : ''}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 px-2">
             <div className="w-8 h-8 rounded-full bg-secondary/10 border border-[#4A5D23]/20 flex items-center justify-center text-[#4A5D23] text-[10px] font-black">PT</div>
             <div className="flex-1 overflow-hidden text-left">
                <p className="text-[10px] font-black text-slate-900 uppercase truncate">office@primeratop.ro</p>
                <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Administrator Principal</p>
             </div>
             <button 
               type="button"
               onClick={async () => {
                 const { createClient } = await import('@/utils/supabase/client');
                 const supabase = createClient();
                 await supabase.auth.signOut();
                 window.location.href = '/admin/login';
               }}
               className="text-slate-400 hover:text-red-600 transition-colors p-1 rounded-lg hover:bg-red-50 cursor-pointer" 
               title="Deconectare Admin"
             >
               <LogOut size={16} />
             </button>
          </div>
        </div>
      </div>
    </>
  );
}
