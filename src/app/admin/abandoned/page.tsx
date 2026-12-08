import { redirect } from 'next/navigation';

export default function LegacyAbandonedRedirectPage() {
  redirect('/admin/abandoned-carts');
}
