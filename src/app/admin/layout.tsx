import "../globals.css";
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { NextIntlClientProvider } from 'next-intl';
import { AdminMenuButton } from './components/AdminMenuButton';
import { EliteFrame } from './components/EliteFrame';
import { AdminShellProvider } from './components/AdminShellContext';
import { isAdminAuthorized } from '@/app/actions/admin-auth';
import { ADMIN_NAV_GROUPS, findActiveAdminNav } from '@/lib/admin-navigation';
import { Metadata } from 'next';
import { Inter, Lora, Oswald } from "next/font/google";
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WeVino | Console Admin",
  description: "Centre de gestion de la cave WeVino",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';
  const isLoginPage = pathname === '/admin/login' || pathname.startsWith('/admin/login/');
  const isAuthorized = await isAdminAuthorized();

  if (!isAuthorized && !isLoginPage) {
    redirect('/admin/login');
  }

  if (isAuthorized && isLoginPage) {
    redirect('/admin');
  }

  const activeNav = findActiveAdminNav(pathname);
  const isEmailsArea = pathname.startsWith('/admin/emails');

  let messages;
  try {
    messages = (await import(`../../../messages/fr.json`)).default;
  } catch {
    messages = {};
  }

  return (
    <html
      lang="fr"
      className={`${inter.variable} ${oswald.variable} ${lora.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className={
          isLoginPage
            ? "min-h-full bg-[#FAF6F0] text-[#190D10] font-sans selection:bg-[#C8A253]/30 overflow-y-auto"
            : "h-full bg-[#f4f6f8] text-slate-900 font-sans selection:bg-[#5E1724]/20 overflow-hidden"
        }
      >
        <NextIntlClientProvider messages={messages} locale="fr">
          <AdminShellProvider>
            {isLoginPage ? (
              <div className="min-h-screen">{children}</div>
            ) : (
              <div className="flex h-dvh w-full overflow-hidden relative">
                <EliteFrame navGroups={ADMIN_NAV_GROUPS} />

                <main className="flex flex-col flex-1 min-w-0 h-full overflow-hidden relative">
                  <header className="h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md flex items-center justify-between gap-3 px-3.5 sm:px-6 shrink-0 z-10">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AdminMenuButton />
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-widest text-[#190D10] truncate leading-tight">
                          {activeNav ? activeNav.item.name : 'Console Admin'}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 truncate leading-tight mt-0.5">
                          {activeNav ? `${activeNav.group.label} · WeVino` : 'Gestion WeVino'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isEmailsArea && (
                        <Link
                          href={pathname === '/admin/emails/history' ? '/admin/emails' : '/admin/emails/history'}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-[#FAF6F0] text-[11px] font-bold text-[#5E1724] transition-colors"
                        >
                          {pathname === '/admin/emails/history' ? 'Modèles & Règles' : 'Historique E-mails'}
                        </Link>
                      )}
                      <Link
                        href="/fr"
                        target="_blank"
                        className="hidden sm:inline-flex px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-[#FAF6F0] text-[11px] font-bold text-slate-700 transition-colors"
                      >
                        Boutique ↗
                      </Link>
                    </div>
                  </header>

                  <div className="flex-1 overflow-y-auto overflow-x-clip p-4 sm:p-6 lg:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] custom-scrollbar bg-[#f4f6f8] relative">
                    <div className="max-w-7xl mx-auto">{children}</div>
                  </div>
                </main>
              </div>
            )}
          </AdminShellProvider>
        </NextIntlClientProvider>
        <Toaster
          position="bottom-right"
          containerClassName="!bottom-[calc(1rem+env(safe-area-inset-bottom,0px))]"
        />
      </body>
    </html>
  );
}
