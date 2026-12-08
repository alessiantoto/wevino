import { redirect } from 'next/navigation';

export default function MarketingRootRedirectPage() {
  redirect('/admin/marketing/broadcast');
}
