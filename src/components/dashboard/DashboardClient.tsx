'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Loading from '@/loading';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import type { Session } from 'next-auth';
import {
  BarChart3, ShoppingCart, Package, FileText, LogOut, Briefcase, ExternalLink, User,
  Ticket, Tag, Percent, Sparkles,
} from 'lucide-react';

import type { DashboardData } from '@/lib/actions/dashboard';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { isFullAdmin } from '@/lib/roles';

// Keep wide tables inside their own scrollers instead of sizing the whole tab to the table.
const dashboardScrollArea = 'min-h-0 min-w-0 [&>[data-radix-scroll-area-viewport]>div]:block! [&>[data-slot=scroll-area-scrollbar]]:hidden';

const TabLoading = () => <Loading sizeFactor={0.4} label="Loading section" />;
const DashboardOverview = dynamic(() => import('./DashboardOverview'), { loading: TabLoading });
const ServicesManagement = dynamic(() => import('./ServicesManagement'), { loading: TabLoading });
const OrdersManagement = dynamic(() => import('./OrdersManagement'), { loading: TabLoading });
const ProductsManagement = dynamic(() => import('./ProductsManagement'), { loading: TabLoading });
const BlogsManagement = dynamic(() => import('./BlogsManagement'), { loading: TabLoading });
const ProjectManagement = dynamic(() => import('./ProjectManagement'), { loading: TabLoading });
const CouponsManagement = dynamic(() => import('./CouponsManagement'), { loading: TabLoading });
const CategoryManagement = dynamic(() => import('./CategoryManagement'), { loading: TabLoading });
const SaleManagement = dynamic(() => import('./SaleManagement'), { loading: TabLoading });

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
}

export default function DashboardClient({ user }: DashboardClientProps) {
  const searchParams = useSearchParams();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isPending, setPending] = useState(true);
  const [revision, setRevision] = useState(0);
  const fullAdmin = isFullAdmin(user.role);
  const visibleSections = sections.filter((section) => fullAdmin || !section.adminOnly);
  const activeSection = visibleSections.find((section) => section.key === searchParams.get('tab'))
    ?? visibleSections[0];

  function refreshDashboardData() {
    setRevision((current) => current + 1);
  }

  useEffect(() => {
    if (activeSection.key !== 'dashboard') return;
    const controller = new AbortController();
    setPending(true);
    fetch('/api/dashboard', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Metrics unavailable');
        const data = await response.json();
        if (!controller.signal.aborted) setDashboardData(data);
      })
      .catch(() => { if (!controller.signal.aborted) setDashboardData(null); })
      .finally(() => { if (!controller.signal.aborted) setPending(false); });
    return () => controller.abort();
  }, [activeSection.key, revision]);

  return (
    <div className="min-h-screen bg-muted text-foreground">
      <div className="catalog-container grid gap-6 py-6 lg:h-dvh lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-8 lg:py-0">
        <aside className="flex min-w-0 flex-col self-start rounded-xl border bg-card p-4 lg:mt-10 lg:max-h-[calc(100dvh-4rem)]">
          <div className="px-2 pb-4">
            <p className="text-base font-semibold">Axion Admin</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>

          <ScrollArea className={dashboardScrollArea}>
            <nav aria-label="Admin sections" className="flex gap-1 pb-2 lg:flex-col">
              {visibleSections.map(({ icon: Icon, key, label }) => (
                <Link
                  key={key}
                  href={key === 'dashboard' ? '/dashboard' : `/dashboard?tab=${key}`}
                  prefetch={false}
                  onNavigate={(event) => {
                    event.preventDefault();
                    if (activeSection.key !== key) {
                      window.history.pushState(null, '', key === 'dashboard' ? '/dashboard' : `/dashboard?tab=${key}`);
                    }
                  }}
                  aria-current={activeSection.key === key ? 'page' : undefined}
                  className="flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-[var(--color-logo)]/10 aria-[current=page]:text-[var(--color-brand-hover)]"
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </Link>
              ))}
            </nav>
            <ScrollBar orientation="horizontal" className="hidden" />
          </ScrollArea>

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

        <ScrollArea key={activeSection.key} className={dashboardScrollArea}>
          <div className="lg:py-10">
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
            {activeSection.key === 'dashboard' && !dashboardData && isPending && <Loading sizeFactor={0.4} label="Loading metrics" />}
            {activeSection.key === 'dashboard' && !dashboardData && !isPending && (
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
        </ScrollArea>
      </div>
    </div>
  );
}
