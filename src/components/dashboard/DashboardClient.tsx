'use client';

import { useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import type { Session } from 'next-auth';
import {
  BarChart3, ShoppingCart, Package, FileText, LogOut, Briefcase, ExternalLink, User,
  Ticket, Tag, Percent, Sparkles,
} from 'lucide-react';

import DashboardOverview from '@/components/dashboard/DashboardOverview';
import ServicesManagement from '@/components/dashboard/ServicesManagement';
import OrdersManagement from '@/components/dashboard/OrdersManagement';
import ProductsManagement from '@/components/dashboard/ProductsManagement';
import BlogsManagement from '@/components/dashboard/BlogsManagement';
import ProjectManagement from '@/components/dashboard/ProjectManagement';
import CouponsManagement from '@/components/dashboard/CouponsManagement';
import CategoryManagement from '@/components/dashboard/CategoryManagement';
import SaleManagement from '@/components/dashboard/SaleManagement';
import type { DashboardData } from '@/lib/actions/dashboard';
import { Button } from '@/components/ui/button';
import { isFullAdmin } from '@/lib/roles';

const sections = [
  { icon: BarChart3, label: 'Overview', key: 'dashboard', adminOnly: true },
  { icon: ShoppingCart, label: 'Orders', key: 'orders' },
  { icon: Package, label: 'Products', key: 'products', adminOnly: true },
  { icon: Tag, label: 'Categories', key: 'categories', adminOnly: true },
  { icon: Percent, label: 'Sales', key: 'sales', adminOnly: true },
  { icon: Ticket, label: 'Coupons', key: 'coupons', adminOnly: true },
  { icon: FileText, label: 'Blogs', key: 'blogs' },
  { icon: Briefcase, label: 'Projects', key: 'projects' },
  { icon: Sparkles, label: 'Services', key: 'services', adminOnly: true },
];

interface DashboardClientProps {
  user: Session['user'];
  initialDashboardData: DashboardData | null;
}

export default function DashboardClient({ user, initialDashboardData }: DashboardClientProps) {
  const searchParams = useSearchParams();
  const [dashboardData, setDashboardData] = useState(initialDashboardData);
  const [isPending, startTransition] = useTransition();
  const fullAdmin = isFullAdmin(user.role);
  const visibleSections = sections.filter((section) => fullAdmin || !section.adminOnly);
  const activeSection = visibleSections.find((section) => section.key === searchParams.get('tab'))
    ?? visibleSections[0];

  function refreshDashboardData() {
    startTransition(async () => {
      const response = await fetch('/api/dashboard');
      if (response.ok) setDashboardData(await response.json());
    });
  }

  return (
    <div className="min-h-screen bg-muted text-foreground">
      <div className="catalog-container grid gap-6 py-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:py-10">
        <aside className="min-w-0 self-start rounded-xl border bg-card p-4 lg:sticky lg:top-6">
          <div className="px-2 pb-4">
            <p className="text-base font-semibold">Axion Admin</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>

          <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto pb-2 lg:flex-col">
            {visibleSections.map(({ icon: Icon, key, label }) => (
              <Link
                key={key}
                href={key === 'dashboard' ? '/dashboard' : `/dashboard?tab=${key}`}
                aria-current={activeSection.key === key ? 'page' : undefined}
                className="flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-[var(--color-logo)]/10 aria-[current=page]:text-[var(--color-brand-hover)]"
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap gap-1 border-t pt-3">
            <Button asChild variant="ghost">
              <Link href="/profile/edit"><User aria-hidden /> Profile</Link>
            </Button>
            <Button variant="ghost" onClick={() => {
              localStorage.removeItem('userData');
              void signOut({ callbackUrl: '/' });
            }}>
              <LogOut aria-hidden /> Sign out
            </Button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="mb-6 flex items-center justify-between gap-4 border-b pb-4">
            <h1 className="text-2xl font-semibold tracking-tight">{activeSection.label}</h1>
            <Button variant="outline" asChild>
              <Link href="/"><ExternalLink aria-hidden /> Storefront</Link>
            </Button>
          </header>

          {activeSection.key === 'dashboard' && dashboardData && (
            <DashboardOverview
              dashboardData={dashboardData}
              loadingData={isPending}
              onRefresh={refreshDashboardData}
            />
          )}
          {activeSection.key === 'dashboard' && !dashboardData && (
            <div className="rounded-xl border bg-card p-6">
              <p className="mb-4 text-sm text-muted-foreground">Dashboard metrics are unavailable.</p>
              <Button variant="outline" onClick={refreshDashboardData} disabled={isPending}>Retry</Button>
            </div>
          )}
          {activeSection.key === 'orders' && <OrdersManagement />}
          {activeSection.key === 'products' && <ProductsManagement />}
          {activeSection.key === 'categories' && <CategoryManagement />}
          {activeSection.key === 'sales' && <SaleManagement />}
          {activeSection.key === 'coupons' && <CouponsManagement />}
          {activeSection.key === 'blogs' && <BlogsManagement />}
          {activeSection.key === 'projects' && <ProjectManagement />}
          {activeSection.key === 'services' && <ServicesManagement />}
        </div>
      </div>
    </div>
  );
}
