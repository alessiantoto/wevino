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
    label: 'Quotidien',
    items: [
      { name: 'Tableau de bord', path: '/admin', iconKey: 'dashboard' },
      { name: 'Commandes', path: '/admin/orders', iconKey: 'orders' },
      { name: 'Analytique Web', path: '/admin/analytics', iconKey: 'analytics' },
    ],
  },
  {
    id: 'catalog-logistics',
    label: 'Cave & Logistique',
    items: [
      { name: 'Produits & Cuvées', path: '/admin/products', iconKey: 'products' },
      { name: 'Paniers abandonnés', path: '/admin/abandoned-carts', iconKey: 'abandonedCarts' },
      { name: 'Livraison & Bannière', path: '/admin/shipping', iconKey: 'shipping' },
      { name: 'Factures & SEPA', path: '/admin/invoices', iconKey: 'invoices' },
    ],
  },
  {
    id: 'customers-content',
    label: 'Clients & Éditorial',
    items: [
      { name: 'Clients', path: '/admin/customers', iconKey: 'customers' },
      { name: 'Prospects & HoReCa', path: '/admin/leads', iconKey: 'leads' },
      { name: 'Journal & Blog', path: '/admin/blog', iconKey: 'blog' },
    ],
  },
  {
    id: 'marketing',
    label: 'Marketing',
    items: [
      { name: 'Campagnes & Abonnés', path: '/admin/marketing/broadcast', iconKey: 'broadcast' },
      { name: 'Codes promo', path: '/admin/coupons', iconKey: 'coupons' },
      { name: 'E-mails automatisés', path: '/admin/emails', iconKey: 'emails' },
    ],
  },
  {
    id: 'system',
    label: 'Système',
    items: [
      { name: 'Paramètres boutique', path: '/admin/settings', iconKey: 'settings' },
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
