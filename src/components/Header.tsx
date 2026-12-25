'use client';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Search,
  Handbag,
  UserRound,
  Clock,
  Star,
  Trash2,
  Menu,
  LogOut,
  Edit,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useActiveSales } from '@/contexts/ActiveSalesContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { getImageUrl } from '@/lib/utils';
import { PROJECT_APPLICATIONS, projectApplicationPath } from '@/lib/projectApplications';
import { services as defaultServices, type ServiceItem } from '@/lib/services';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ProductsMenu from './ProductsMenu';
import ProjectsMenu from './ProjectsMenu';
import ServicesMenu from './ServicesMenu';

const Header = () => {
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();
  const [hovered, setHovered] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<'products' | 'projects' | 'services' | null>(null);
  const [expandedProductCategory, setExpandedProductCategory] = useState<string | null>(null);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const { user } = useAuth();
  const { cartItems, getTotalPrice, getTotalItems, removeFromCart } = useCart();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const isOrderAdmin = user?.isOrderAdmin ?? false;
  const verifiedAdmin = user?.isAdmin ?? false;
  // Add state for desktop dropdowns
  const [cartOpen, setCartOpen] = useState(false);
  const [desktopProfileOpen, setDesktopProfileOpen] = useState(false);
  const [categories, setCategories] = useState<{ _id: string; name: string; slug: string; subcategories?: string[] }[]>([]);
  const [allServices, setAllServices] = useState<ServiceItem[]>(defaultServices);
  const { sales } = useActiveSales();
  const hasActiveSale = sales.length > 0;

  // Fetch navigation data collectively on mount
  useEffect(() => {
    const fetchNavData = async () => {
      try {
        const [categoryResponse, serviceResponse] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/services'),
        ]);
        const categoryData = await categoryResponse.json();
        const serviceData = await serviceResponse.json();
        if (categoryData.success) setCategories(categoryData.data || []);
        if (serviceData.success && Array.isArray(serviceData.data) && serviceData.data.length > 0) {
          setAllServices(serviceData.data);
        }
      } catch (error) {
        console.error('Failed to fetch navigation data:', error);
      }
    };
    void fetchNavData();
  }, []);

  useEffect(() => {
    // Close ALL dropdowns and modals when route changes
    setProfileOpen(false);
    setMobileCartOpen(false);
    setMobileSection(null);
    setExpandedProductCategory(null);
    setSearchOpen(false);
    setCartOpen(false);
    setDesktopProfileOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: 'Projects', href: '/projects' },
    { name: 'Services', href: '/services' },
    { name: 'About', href: '/about' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact' },
    { name: 'Sale', href: '/sale', className: 'text-[var(--color-sale-label)] font-semibold' },
  ];

  const adminLinks = [{ name: 'Dashboard', href: '/dashboard' }, ...navLinks];

  const popularProducts = [
    { name: 'LED Panel Light 60W', category: 'LED Lights' },
    { name: 'Smart WiFi Bulb', category: 'Smart Lighting' },
    { name: 'Industrial High Bay', category: 'Industrial' },
  ];

  const mobileSections = {
    products: {
      title: 'Products',
      href: '/products',
      collapsible: true,
      entries: categories.map((category) => ({
        name: category.name,
        href: `/category/${encodeURIComponent(category.slug)}`,
        subentries: (category.subcategories ?? []).map((subcategory) => ({
          name: subcategory,
          href: `/category/${encodeURIComponent(category.slug)}?${new URLSearchParams({
            subcategory: subcategory.toLowerCase().replace(/\s+/g, '-'),
          })}`,
        })),
      })),
    },
    projects: {
      title: 'Projects',
      href: '/projects',
      collapsible: false,
      entries: PROJECT_APPLICATIONS.map((application) => ({
        name: application,
        href: projectApplicationPath(application),
        subentries: [],
      })),
    },
    services: {
      title: 'Services',
      href: '/services',
      collapsible: false,
      entries: allServices.map((service) => ({
        name: service.name,
        href: `/services/${service.slug}`,
        subentries: [],
      })),
    },
  };

  const activeMobileSection = mobileSection ? mobileSections[mobileSection] : null;

  const backToMobileMenu = () => {
    setMobileSection(null);
    setExpandedProductCategory(null);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    backToMobileMenu();
  };

  const pillTarget = hovered ?? pathname;

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <header className="relative w-full border-b bg-white">
        <div className="mx-auto h-16 max-w-[85rem] px-4 sm:px-6" />
      </header>
    );
  }

  return (
    <header className="relative w-full bg-white border-b">
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="h-10 w-auto flex items-center justify-center">
          <Link href={'/'}>
            <Image
              src="/Logo.svg"
              alt="Axion Lights Logo"
              width={80}
              height={40}
              className="object-contain object-left"
              loading="eager"
              priority
            />
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden h-full md:block" aria-label="Primary">
          <ul className="flex h-full items-center gap-6">
            {(verifiedAdmin || isOrderAdmin ? adminLinks : navLinks).map((link) => {
              const isTarget =
                pillTarget === link.href ||
                (link.href === '/services' && Boolean(pathname?.startsWith('/services/')));

              if (link.name === 'Products') {
                return <ProductsMenu key={link.name} categories={categories} active={isTarget} />;
              }
              if (link.name === 'Projects') {
                return <ProjectsMenu key={link.name} active={isTarget || Boolean(pathname?.startsWith('/projects/'))} />;
              }
              if (link.name === 'Services') {
                return <ServicesMenu key={link.name} active={isTarget} services={allServices} />;
              }

              return (
                <li
                  key={link.name}
                  className="relative"
                  onMouseEnter={() => setHovered(link.href)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <Link
                    href={link.href}
                    className={`relative px-1 py-2 block transition-colors ${
                      link.name === 'Sale' 
                        ? ('className' in link ? link.className : '')
                        : isTarget
                        ? 'text-[var(--color-logo)] font-semibold'
                        : 'text-slate-700 hover:text-[var(--color-logo)]'
                    }`}
                  >
                    {link.name}
                    {link.name=='Sale' && hasActiveSale && (
                      <Image
                        src="/sales.png"
                        alt="Sale"
                        width={36}
                        height={24}
                        className="absolute top-1 -left-4 object-contain transform -rotate-13"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile Navigation */}
        <nav className="md:hidden" aria-label="Mobile">
          <Sheet
            open={mobileMenuOpen}
            onOpenChange={(open) => {
              setMobileMenuOpen(open);
              if (!open) backToMobileMenu();
            }}
          >
            <SheetTrigger asChild>
              <button type="button" aria-label="Open navigation menu" className="p-2 sm:p-3 rounded-md transition-all duration-300 hover:bg-slate-100">
                <Menu className="w-6 h-6 sm:w-5 sm:h-5 text-slate-700" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-0 overflow-hidden sm:w-80 supports-[height:100dvh]:h-dvh">
              <SheetHeader className="shrink-0 border-b bg-white pb-6">
                <SheetTitle className="flex items-center gap-3 text-slate-900 text-lg font-semibold">
                  <div className="p-2  rounded-full">
                    <Image
                      src="/Logo.svg"
                      alt="Axion Lights Logo"
                      width={50}
                      height={50}
                      className=""
                    />
                  </div>
                  Axion Lighting
                </SheetTitle>
              </SheetHeader>

              <ScrollArea
                data-lenis-prevent
                className="min-h-0 flex-1 pt-6 [&_[data-slot=scroll-area-scrollbar]]:hidden [&_[data-slot=scroll-area-viewport]]:overscroll-contain"
              >
                {/* Mobile Navigation Links */}
                <div className="space-y-3 px-2">
                  {(verifiedAdmin || isOrderAdmin ? adminLinks : navLinks).map((link) => {
                    const linkClass = cn(
                      'relative block px-4 py-3 rounded-xl transition-all duration-200 hover:bg-slate-100 hover:translate-x-1',
                      {
                        'bg-slate-100 font-semibold': pathname === link.href,
                      },
                      link.name === 'Sale'
                        ? 'className' in link
                          ? link.className
                          : 'text-slate-800'
                        : 'text-slate-800',
                    );

                    if (link.name === 'Products' || link.name === 'Projects' || link.name === 'Services') {
                      return (
                        <button
                          key={link.name}
                          type="button"
                          aria-label={`Browse ${link.name.toLowerCase()}`}
                          onClick={() =>
                            setMobileSection(
                              link.name === 'Products'
                                ? 'products'
                                : link.name === 'Projects'
                                  ? 'projects'
                                  : 'services',
                            )
                          }
                          className={cn(
                            linkClass,
                            'flex w-full items-center justify-between text-left',
                          )}
                        >
                          {link.name}
                          <ChevronRight
                            size={18}
                            className="shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    }

                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={closeMobileMenu}
                        className={linkClass}
                      >
                        {link.name}
                        {link.name=='Sale' && hasActiveSale && (
                          <Image
                            src="/sales.png"
                            alt="Sale"
                            width={20}
                            height={20}
                            className="absolute top-2 right-2 object-contain transform rotate-12"
                          />
                        )}
                      </Link>
                    );
                  })}
                </div>

                {/* Mobile Actions */}
                <div className="mt-8 pt-6 border-t space-y-3 px-2">
                  <button
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-800 hover:bg-slate-100 transition-all duration-200 hover:translate-x-1"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      router.push('/search');
                    }}
                  >
                    <div className="p-1 bg-[var(--color-logo)]/10 rounded-lg">
                      <Search size={18} />
                    </div>
                    Search Products
                  </button>

                  {!(verifiedAdmin || isOrderAdmin) && (
                    <>
                      <button
                        onClick={() => setMobileCartOpen(!mobileCartOpen)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-800 hover:bg-slate-100 transition-all duration-200 hover:translate-x-1"
                      >
                        <div className="p-1 bg-[var(--color-logo)]/10 rounded-lg relative">
                          <Handbag size={18} />
                          {getTotalItems() > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                              {getTotalItems()}
                            </span>
                          )}
                        </div>
                        Shopping Cart
                      </button>

                      {/* Mobile Cart Dropdown */}
                      {mobileCartOpen && (
                        <div className="mt-2 p-3  rounded-lg border w-full max-w-full overflow-hidden">
                          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                            {cartItems.length === 0 ? (
                              <p className="text-center py-4 text-gray-500">Your cart is empty</p>
                            ) : (
                              cartItems.map((item, index) => (
                                <div
                                  key={`${item._id}-${item.color}-${item.size}-${index}`}
                                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--color-focus-accent)]/10 w-full overflow-hidden"
                                >
                                  <Image
                                    src={getImageUrl(item.image)}
                                    alt={item.name}
                                    width={40}
                                    height={40}
                                    className="rounded object-cover"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <h4
                                      className="font-medium text-sm truncate text-[var(--color-main-text)]"
                                    >
                                      {item.name}
                                    </h4>
                                    <p className="text-xs text-[var(--color-logo)]">
                                      Rs. {item.price.toLocaleString()} x {item.quantity}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => removeFromCart(item._id)}
                                    className="p-1 hover:bg-red-100 rounded"
                                  >
                                    <Trash2 size={14} className="text-red-500" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>

                          {cartItems.length > 0 && (
                            <>
                              <div className="border-t pt-3 mt-3">
                                <div className="flex justify-between items-center mb-3">
                                  <span className="font-semibold text-[var(--color-main-text)]">
                                    Total:
                                  </span>
                                  <span className="font-bold text-lg text-[var(--color-logo)]">
                                    Rs. {getTotalPrice().toLocaleString()}
                                  </span>
                                </div>
                                <button
                                  onClick={() => {
                                    if (!user) {
                                      setMobileMenuOpen(false);
                                      router.push('/login');
                                      return;
                                    }
                                    setMobileMenuOpen(false);
                                    router.push('/order/generate');
                                  }}
                                  className="w-full py-2 px-4 rounded-lg text-center transition-colors duration-200 bg-[var(--color-logo)] text-primary-foreground hover:bg-[var(--color-brand-hover)]"
                                >
                                  Pay Now
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {user ? (
                    <>
                      <DropdownMenu open={profileOpen} onOpenChange={setProfileOpen}>
                        <DropdownMenuTrigger asChild>
                          <button
                            className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-slate-800
        hover:bg-slate-100"
                          >
                            <div className="flex items-center gap-3">
                              <Avatar className="size-9">
                                <AvatarImage
                                  src={user?.image || ''}
                                  alt={user?.name || 'user picture'}
                                />
                                <AvatarFallback className="uppercase bg-muted-foreground text-muted">
                                  {user?.name
                                    ?.split(' ')
                                    .map((name) => name[0])
                                    .join('')}
                                </AvatarFallback>
                              </Avatar>
                              My Profile
                            </div>

                            {/* Chevron icon */}
                            {profileOpen ? (
                              <ChevronUp size={18} className="text-slate-600" />
                            ) : (
                              <ChevronDown size={18} className="text-slate-600" />
                            )}
                          </button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          align="start"
                          className="w-64 p-2 bg-white rounded-xl shadow-lg"
                          sideOffset={8}
                        >
                          <div className="px-3 py-2">
                            <p className="text-sm font-medium">Welcome {user?.name || 'User'}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          </div>

                          <DropdownMenuSeparator />

                          {/* Profile Links */}
                          <DropdownMenuItem asChild>
                            <Link
                              href={verifiedAdmin ? '/profile/edit' : '/profile'}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center gap-2 w-full transition-none px-2 py-2 rounded-md"
                            >
                              <UserRound size={16} />
                              Profile
                            </Link>
                          </DropdownMenuItem>

                          <DropdownMenuItem asChild>
                            <Link
                              href="/profile/edit"
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center gap-2 w-full px-2 py-2 rounded-md"
                            >
                              <Edit size={16} />
                              Edit Profile
                            </Link>
                          </DropdownMenuItem>

                          {!(verifiedAdmin || isOrderAdmin) && (
                            <>
                              <DropdownMenuItem asChild>
                                <Link
                                  href="/profile/orders"
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="flex items-center gap-2 w-full px-2 py-2 rounded-md"
                                >
                                  <Clock size={16} />
                                  Orders
                                </Link>
                              </DropdownMenuItem>

                              <DropdownMenuItem asChild>
                                <Link
                                  href="/profile/wishlist"
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="flex items-center gap-2 w-full px-2 py-2 rounded-md"
                                >
                                  <Star size={16} />
                                  Wishlist
                                </Link>
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <button
                        onClick={async () => {
                          try {
                            // Use the signOut function from auth context
                            const { signOut } = await import('next-auth/react');
                            await signOut({ redirect: false });

                            // Clear all localStorage data
                            localStorage.clear();
                            sessionStorage.clear();

                            // Redirect to home page
                            window.location.href = '/';
                          } catch (error) {
                            console.error('Logout error:', error);
                            // Fallback: clear storage and redirect
                            localStorage.clear();
                            sessionStorage.clear();
                            window.location.href = '/';
                          }
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-800 hover:bg-slate-100 transition-all duration-200 hover:translate-x-1"
                      >
                        <div className="p-1 bg-[var(--color-logo)]/10 rounded-lg">
                          <LogOut size={18} />
                        </div>
                        Logout
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-800 hover:bg-slate-100 transition-all duration-200 hover:translate-x-1"
                    >
                      <div className="p-1 bg-[var(--color-logo)]/10 rounded-lg">
                        <UserRound size={18} />
                      </div>
                      Sign In
                    </Link>
                  )}
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t px-4 mb-6">
                  <p className="text-slate-500 text-sm text-center">Axion Lights</p>
                </div>
              </ScrollArea>

              {/* Mobile submenu — slides over the whole sidebar */}
              {activeMobileSection && (
                <div className="absolute inset-0 flex flex-col bg-white motion-safe:animate-in motion-safe:slide-in-from-left motion-safe:duration-300">
                  <div className="relative flex shrink-0 items-center justify-center border-b border-slate-200 px-3 py-4">
                    <button
                      type="button"
                      aria-label="Back to main menu"
                      onClick={backToMobileMenu}
                      className="absolute left-3 flex size-9 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {activeMobileSection.title}
                    </h2>
                  </div>

                  <ScrollArea
                    data-lenis-prevent
                    className="min-h-0 flex-1 [&_[data-slot=scroll-area-scrollbar]]:hidden [&_[data-slot=scroll-area-viewport]]:overscroll-contain"
                  >
                    <nav aria-label={`${activeMobileSection.title} menu`} className="px-5 py-1">
                      {activeMobileSection.entries.map((entry, index) => {
                        const expanded = expandedProductCategory === entry.href;
                        const panelId = `mobile-section-${index}`;

                        if (activeMobileSection.collapsible) {
                          return (
                            <div key={entry.href} className="border-b border-slate-200">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedProductCategory(expanded ? null : entry.href)
                                }
                                aria-expanded={expanded}
                                aria-controls={panelId}
                                className="flex w-full items-center justify-between gap-2 py-4 text-left"
                              >
                                <span className="text-base font-semibold text-slate-900">
                                  {entry.name}
                                </span>
                                {expanded ? (
                                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-300 text-slate-700">
                                    <Minus size={14} aria-hidden="true" />
                                  </span>
                                ) : (
                                  <Plus
                                    size={20}
                                    className="shrink-0 text-slate-700"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>

                              <div id={panelId} hidden={!expanded} className="pb-3">
                                <ul className="space-y-0.5">
                                  {entry.subentries.map((subentry) => (
                                    <li key={subentry.href}>
                                      <Link
                                        href={subentry.href}
                                        onClick={closeMobileMenu}
                                        className="block py-1.5 text-sm text-slate-600 transition-colors hover:text-[var(--color-logo)]"
                                      >
                                        {subentry.name}
                                      </Link>
                                    </li>
                                  ))}
                                  <li>
                                    <Link
                                      href={entry.href}
                                      onClick={closeMobileMenu}
                                      className="block py-1.5 text-sm font-medium text-slate-900 transition-colors hover:text-[var(--color-logo)]"
                                    >
                                      Browse All {entry.name}
                                    </Link>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div key={entry.href} className="border-b border-slate-200">
                            <Link
                              href={entry.href}
                              onClick={closeMobileMenu}
                              className="flex items-center justify-between gap-2 py-4"
                            >
                              <span className="text-base font-semibold text-slate-900">
                                {entry.name}
                              </span>
                              <ChevronRight
                                size={18}
                                className="shrink-0 text-slate-500"
                                aria-hidden="true"
                              />
                            </Link>
                          </div>
                        );
                      })}

                      <Link
                        href={activeMobileSection.href}
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between py-4 text-base font-semibold text-slate-900 transition-colors hover:text-[var(--color-logo)]"
                      >
                        Browse {activeMobileSection.title}
                      </Link>
                    </nav>
                  </ScrollArea>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </nav>

        {/* Icons */}
        <div className="hidden md:flex items-center gap-2">
          {/* Search Dialog */}
          <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
            <DialogTrigger asChild>
              <button type="button" aria-label="Search products" className="group relative p-2 rounded-md transition-all duration-300 hover:bg-slate-100">
                <Search
                  size={20}
                  className="text-slate-700 group-hover:text-[var(--color-focus-accent)] transition-colors duration-300"
                />
              </button>
            </DialogTrigger>
            <DialogContent className="gap-5 rounded-xl bg-slate-50 sm:w-[calc(100%-3rem)] sm:max-w-[52rem] sm:p-8">
              <DialogHeader>
                <DialogTitle className="text-xl text-[var(--color-main-text)]">Search Products</DialogTitle>
              </DialogHeader>
              <form
                className="relative"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = searchQuery.trim();
                  if (q) {
                    router.push(`/search?q=${encodeURIComponent(q)}`);
                    setSearchOpen(false);
                  }
                }}
              >
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search for products..."
                  aria-label="Search products"
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white/80 pl-10 pr-28 text-base focus-visible:border-[var(--color-focus-accent)]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-2 text-sm rounded-md bg-[var(--color-logo)] text-white hover:bg-[var(--color-logo)]/90"
                >
                  Search
                </button>
              </form>
              <ScrollArea className="h-[min(60dvh,32rem)] border-t border-slate-200 pt-5 pr-3">
                <div className="space-y-6">
                  <div>
                    <h3 className="flex items-center gap-2 font-medium mb-3 text-[var(--color-main-text)]">
                      <Star size={16} className="text-[var(--color-logo)]" />
                      Browse by Category
                    </h3>
                    <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3">
                      {categories
                        .filter(category => category.subcategories && category.subcategories.length > 0)
                        .filter(category => category.name.toLowerCase() !== 'fancy' && !category.name.toLowerCase().includes('fancy'))
                        .map((category) => (
                        <div key={category._id} className="space-y-2">
                          <button
                            className="w-full text-left p-2 rounded-lg hover:bg-[var(--color-focus-accent)]/10 font-semibold text-[var(--color-logo)]"
                            onClick={() => {
                              router.push(`/category/${category.slug}`);
                              setSearchOpen(false);
                            }}
                          >
                            {category.name}
                          </button>
                          {category.subcategories && category.subcategories.length > 0 && (
                            <div className="pl-3 space-y-1">
                              {category.subcategories.slice(0, 4).map((subcategory: string, idx: number) => (
                                <button
                                  key={idx}
                                  className="w-full text-left text-sm p-1.5 rounded hover:bg-[var(--color-focus-accent)]/5 text-slate-600 hover:text-[var(--color-logo)]"
                                  onClick={() => {
                                    router.push(`/category/${category.slug}?subcategory=${subcategory.toLowerCase().replace(/\s+/g, '-')}`);
                                    setSearchOpen(false);
                                  }}
                                >
                                  {subcategory}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="flex items-center gap-2 font-medium mb-3 text-[var(--color-main-text)]">
                      <Star size={16} className="text-[var(--color-logo)]" />
                      Popular Products
                    </h3>
                    <div className="space-y-2">
                      {popularProducts.map((product, index) => (
                        <button
                          key={index}
                          className="w-full text-left p-3 rounded-lg hover:bg-[var(--color-focus-accent)]/10"
                          onClick={() => {
                            router.push(`/search?q=${encodeURIComponent(product.name)}`);
                            setSearchOpen(false);
                          }}
                        >
                          <div className="font-medium text-[var(--color-main-text)]">{product.name}</div>
                          <div className="text-sm text-[var(--color-focus-accent)]">{product.category}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>

          {/* Cart Dropdown - Hidden for admin and order admin */}
          {!(verifiedAdmin || isOrderAdmin) && (
            <DropdownMenu open={cartOpen} onOpenChange={setCartOpen}>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Shopping cart" className="group relative p-2 rounded-md transition-all duration-300 hover:bg-slate-100">
                  <Handbag
                    size={20}
                    className="text-slate-700 group-hover:text-[var(--color-logo)] transition-colors duration-300"
                  />
                  {getTotalItems() > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold bg-white text-black">
                      {getTotalItems()}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-80 p-3 bg-white shadow-xl border border-gray-200 rounded-lg" align="end" sideOffset={8}>
                <DropdownMenuLabel className="text-[var(--color-main-text)] font-semibold text-base pb-2">Shopping Cart</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-200 mb-3" />

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {cartItems.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">Your cart is empty</p>
                  ) : (
                    cartItems.map((item, index) => (
                      <div
                        key={`${item._id}-${item.color}-${item.size}-${index}`}
                        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                      >
                        <Image
                          src={getImageUrl(item.image)}
                          alt={item.name}
                          width={40}
                          height={40}
                          className="rounded object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-sm text-[var(--color-main-text)] line-clamp-1">
                            {item.name}
                          </h4>
                          <p className="text-xs text-[var(--color-logo)] font-medium">
                            Rs. {item.price.toLocaleString()} x {item.quantity}
                          </p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="p-1.5 hover:bg-red-100 rounded-md transition-colors duration-200"
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {cartItems.length > 0 && (
                  <>
                    <DropdownMenuSeparator className="bg-gray-200 my-3" />
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-[var(--color-main-text)]">
                          Total:
                        </span>
                        <span className="font-bold text-lg text-[var(--color-logo)]">
                          Rs. {getTotalPrice().toLocaleString()}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          if (!user) {
                            router.push('/login');
                            return;
                          }
                          router.push('/order/generate');
                        }}
                        className="w-full py-2.5 px-4 rounded-lg text-center transition-all duration-200 font-medium bg-[var(--color-logo)] hover:bg-[var(--color-brand-hover)] text-white"
                      >
                        Pay Now
                      </button>
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Profile Icon */}
          <ProfileDropdown
            userData={user}
            isOrderAdmin={isOrderAdmin}
            desktopProfileOpen={desktopProfileOpen}
            setDesktopProfileOpen={setDesktopProfileOpen}
          />
        </div>
      </div>
    </header>
  );
};

interface HeaderUser {
  name?: string | null;
  email?: string | null;
  isAdmin?: boolean;
  isOrderAdmin?: boolean;
  image?: string | null;
}

interface ProfileDropdownProps {
  userData: HeaderUser | null;
  isOrderAdmin: boolean;
  desktopProfileOpen: boolean;
  setDesktopProfileOpen: (open: boolean) => void;
}

const ProfileDropdown = ({
  userData,
  isOrderAdmin,
  desktopProfileOpen,
  setDesktopProfileOpen,
}: ProfileDropdownProps) => {
  if (!userData) {
    return (
      <Link href="/login" aria-label="Sign in" className="group relative p-2 rounded-md transition-all duration-300 hover:bg-slate-100">
        <UserRound
          size={20}
          className="text-slate-700 group-hover:text-[var(--color-main-text)] transition-colors duration-300"
        />
      </Link>
    );
  }

  const menuItems = [
    {
      name: 'Profile',
      href: userData?.isAdmin ? '/profile/edit' : '/profile',
      icon: <UserRound size={16} />,
    },
    {
      name: 'Edit Profile',
      href: '/profile/edit',
      icon: <Edit size={16} />,
    },
    ...(userData?.isAdmin || isOrderAdmin
      ? []
      : [
        {
          name: 'Orders',
          href: '/profile/orders',
          icon: <Clock size={16} />,
        },
        {
          name: 'Wishlist',
          href: '/profile/wishlist',
          icon: <Star size={16} />,
        },
      ]),
  ];

  return (
    <DropdownMenu open={desktopProfileOpen} onOpenChange={setDesktopProfileOpen}>
      <DropdownMenuTrigger aria-label="Account menu">
        <Avatar className="size-7">
          <AvatarImage
            src={userData?.image || ' '}
            alt={userData?.name || 'user picture'}
          />
          <AvatarFallback className="uppercase bg-muted-foreground text-muted">
            {userData?.name
              ?.split(' ')
              .map((name) => name[0])
              .join('')}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 p-3 bg-white shadow-xl border border-gray-200 rounded-lg" align="end" sideOffset={8}>
        <div className="px-2 py-2">
          <p className="text-sm font-semibold text-[var(--color-main-text)]">Welcome {userData?.name}</p>
          <p className="text-xs text-gray-500 truncate">{userData?.email}</p>
        </div>

        <DropdownMenuSeparator className="my-3 bg-gray-200" />

        <div className="grid grid-cols-2 gap-2 mb-3">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="flex flex-col items-center p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 group"
            >
              <div className="p-2 bg-gray-100 group-hover:bg-[var(--color-logo)]/10 rounded-full mb-2 transition-colors duration-200">
                <div className="text-gray-600 group-hover:text-[var(--color-logo)] transition-colors duration-200">
                  {item.icon}
                </div>
              </div>
              <span className="text-xs text-center font-medium text-gray-700 group-hover:text-[var(--color-main-text)] transition-colors duration-200">{item.name}</span>
            </Link>
          ))}
        </div>

        <DropdownMenuSeparator className="my-3 bg-gray-200" />

        <button
          onClick={async () => {
            try {
              // Use the signOut function from auth context
              const { signOut } = await import('next-auth/react');
              await signOut({ redirect: false });

              // Clear all localStorage data
              localStorage.clear();
              sessionStorage.clear();

              // Redirect to home page
              window.location.href = '/';
            } catch (error) {
              console.error('Logout error:', error);
              // Fallback: clear storage and redirect
              localStorage.clear();
              sessionStorage.clear();
              window.location.href = '/';
            }
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-200 text-gray-700"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Header;
