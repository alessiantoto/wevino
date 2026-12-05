import { 
  LayoutDashboard, 
  ShoppingBag, 
  Clock,
  Users, 
  Settings, 
  Package, 
  LogOut,
  Megaphone,
  Zap,
  Search,
  Plus,
  Ticket,
  FileText,
  Shield,
  Truck,
  Mail
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import { NextIntlClientProvider } from 'next-intl';
import { RefreshButton } from './components/RefreshButton';
import { AdminMenuButton } from './components/AdminMenuButton';
import { EliteFrame } from './components/EliteFrame';
import { AdminShellProvider } from './components/AdminShellContext';
import { isAdminAuthorized } from '@/app/actions/admin-auth';
import { Metadata } from 'next';
import { Inter, Oswald } from "next/font/google";
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Primera Top | Admin Console",
  description: "Primera Top Management Center",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 🛡️ ELITE PROTECTION: Verify admin session via SSR
  const isAuthorized = await isAdminAuthorized();
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';
  const isLoginPage = pathname === '/admin/login' || pathname.startsWith('/admin/login');

  if (!isAuthorized && !isLoginPage) {
    redirect(`/admin/login`);
  }

  if (isAuthorized && isLoginPage) {
    redirect(`/admin`);
  }

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin' },
    { name: 'Comenzi', icon: <ShoppingBag size={20} />, path: '/admin/orders' },
    { name: 'Abandonate', icon: <Clock size={20} />, path: '/admin/abandoned' },
    { name: 'Facturi', icon: <FileText size={20} />, path: '/admin/invoices' },
    { name: 'Campanii', icon: <Megaphone size={20} />, path: '/admin/marketing/broadcast' },
    { name: 'Email-uri Automate', icon: <Mail size={20} />, path: '/admin/emails' },
    { name: 'Clienți Elite', icon: <Users size={20} />, path: '/admin/customers' },
    { name: 'Cupoane', icon: <Ticket size={20} />, path: '/admin/coupons' },
    { name: 'Setări', icon: <Settings size={20} />, path: '/admin/settings' },
    { name: 'Curieri & Livrare', icon: <Truck size={20} />, path: '/admin/shipping' },
  ];

  // Receiving messages for admin (fixed to RO for the console)
  let messages;
  try {
    messages = (await import(`../../../messages/ro.json`)).default;
  } catch (e) {
    messages = {};
  }

  return (
    <html lang="ro" className={`${inter.variable} ${oswald.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="h-full bg-[#f4f6f8] text-slate-900 font-sans selection:bg-secondary/30 overflow-hidden">
        <NextIntlClientProvider messages={messages} locale="ro">
          <AdminShellProvider>
            {isLoginPage ? (
              <div className="min-h-screen">
                {children}
              </div>
            ) : (
              <div className="flex h-screen w-full overflow-hidden relative">
                {/* 🚀 ELITE FRAME (NEW SIDEBAR) */}
                <EliteFrame />

                {/* 🎬 MAIN VIEWPORT */}
                <main className="flex flex-col flex-1 min-w-0 h-full overflow-hidden relative">
                  {/* TOP COMMAND BAR */}
                  <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-xl flex items-center justify-between px-6 shrink-0 z-30">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <AdminMenuButton />
                      <span className="text-[12px] font-black uppercase tracking-widest text-slate-900 ml-2 hidden md:inline">Console</span>
                    </div>
                    
                    {/* Top right actions removed */}
                  </header>

                  {/* SCROLLABLE CONTENT AREA */}
                  <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 custom-scrollbar bg-[#f4f6f8]">
                    <div className="max-w-7xl mx-auto">
                      {children}
                    </div>
                  </div>
                </main>
              </div>
            )}
          </AdminShellProvider>
        </NextIntlClientProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
