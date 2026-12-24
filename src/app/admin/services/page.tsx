import { redirect } from 'next/navigation';

export default function ServicesAdminPage() {
  redirect('/dashboard?tab=services');
}
