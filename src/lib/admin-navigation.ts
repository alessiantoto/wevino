export type AdminNavIconKey =
  | 'dashboard'
  | 'orders'
  | 'analytics'
  | 'products'
  | 'abandonedCarts'
  | 'shipping'
  | 'invoices'
  | 'customers'
  | 'leads'
  | 'blog'
  | 'broadcast'
  | 'coupons'
  | 'emails'
  | 'settings';

export interface AdminNavItem {
  name: string;
  path: string;
  iconKey: AdminNavIconKey;
}

export interface AdminNavGroup {
  id: string;
  label: string;
  items: AdminNavItem[];
}

/**
 * Single source of truth for WeVino Admin navigation (desktop sidebar + mobile drawer).
 * Ordered by daily wine-cellar workflow frequency.
 */
export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: 'daily',
    label: 'Daily',
    items: [
      { name: 'Dashboard', path: '/admin', iconKey: 'dashboard' },
      { name: 'Orders', path: '/admin/orders', iconKey: 'orders' },
      { name: 'Web Analytics', path: '/admin/analytics', iconKey: 'analytics' },
    ],
  },
  {
    id: 'catalog-logistics',
    label: 'Cellar & Logistics',
    items: [
      { name: 'Products', path: '/admin/products', iconKey: 'products' },
      { name: 'Abandoned Carts', path: '/admin/abandoned-carts', iconKey: 'abandonedCarts' },
      { name: 'Shipping & Banner', path: '/admin/shipping', iconKey: 'shipping' },
      { name: 'Invoices & SEPA', path: '/admin/invoices', iconKey: 'invoices' },
    ],
  },
  {
    id: 'customers-content',
    label: 'Clients & Editorial',
    items: [
      { name: 'Customers', path: '/admin/customers', iconKey: 'customers' },
      { name: 'Leads & HoReCa', path: '/admin/leads', iconKey: 'leads' },
      { name: 'Blog Journal', path: '/admin/blog', iconKey: 'blog' },
    ],
  },
  {
    id: 'marketing',
    label: 'Marketing',
    items: [
      { name: 'Campaigns & Subscribers', path: '/admin/marketing/broadcast', iconKey: 'broadcast' },
      { name: 'Coupons', path: '/admin/coupons', iconKey: 'coupons' },
      { name: 'Automated Emails', path: '/admin/emails', iconKey: 'emails' },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      { name: 'Store Settings', path: '/admin/settings', iconKey: 'settings' },
    ],
  },
];

export function isAdminNavPathActive(pathname: string, itemPath: string): boolean {
  if (!pathname) return false;
  if (itemPath === '/admin') {
    return pathname === '/admin';
  }
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

export function findActiveAdminNav(
  pathname: string
): { group: AdminNavGroup; item: AdminNavItem } | null {
  for (const group of ADMIN_NAV_GROUPS) {
    for (const item of group.items) {
      if (isAdminNavPathActive(pathname, item.path)) {
        return { group, item };
      }
    }
  }
  return null;
}
