import { redirect } from 'next/navigation';

export default function StatisticiRedirectPage() {
  redirect('/admin/analytics');
}
