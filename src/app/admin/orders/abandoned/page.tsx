import { redirect } from 'next/navigation';

export default function LegacyOrdersAbandonedRedirectPage() {
  redirect('/admin/abandoned-carts');
}
