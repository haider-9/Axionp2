'use client';

import { redirect } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Edit3 } from 'lucide-react';
import useWishlist from '@/contexts/WishlistContext';
import Loading from '@/loading';
import PageHeader from '@/components/PageHeader';
import { getUserAvatar } from '@/lib/userAvatar';

import { useAuth } from '@/contexts/AuthContext';
import { useProfileOrders } from '@/hooks/useProfileOrders';

export default function ProfilePage() {
  const { user: userData, loading: isLoading } = useAuth();
  const { wishlistItems } = useWishlist();
  const { orders: orderHistory, loading: loadingOrders, failed, retry } = useProfileOrders(
    userData?.isAdmin ? undefined : userData?.id,
  );

  if (isLoading) {
    return <Loading />;
  }

  if (!userData) {
    redirect('/login');
  }

  // Single card layout (no sidebar)
  return (
    <div className="min-h-screen  bg-gray-50">
      <PageHeader title="Profile" subtitle="Manage your account details, orders, and preferences" />

      <section className="max-w-[90rem] mx-auto px-4 mt-10 sm:px-6">
        <div className="bg-white rounded-2xl border shadow-sm p-6 sm:p-8">
          {/* Header row: avatar, name, email, actions */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-gray-100">
                <Image
                  src={userData?.image || getUserAvatar(userData?.email || userData?.name)}
                  alt={userData?.name || 'User'}
                  width={80}
                  height={80}
                  className="w-full h-full min-size-4 object-cover"
                  unoptimized
                />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {userData?.name || 'User'}
                </h2>
                <p className="text-gray-600 text-sm sm:text-base">{userData?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" asChild>
                <Link href="/profile/edit" className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4" /> Edit Profile
                </Link>
              </Button>
            </div>
          </div>

          {/* Content grid */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left column */}
            <div className="space-y-8">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-gray-500">Name</div>
                    <div className="text-gray-800">{userData?.name || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wide text-gray-500">Email</div>
                    <div className="text-gray-800">{userData?.email || '—'}</div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-gray-500">Address</div>
                      <div className="text-gray-800">{userData?.address || '—'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className="space-y-8">
              {/* Order History - Hidden for admin users */}
              {!userData?.isAdmin && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Order History</h3>
                    <Link
                      href="/profile/orders"
                      className="text-sm text-[var(--color-logo)] hover:underline"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="space-y-4">
                    {loadingOrders ? (
                      <div className="flex items-center justify-center py-4">
                        <Loading sizeFactor={0.3} label="Loading recent orders" />
                      </div>
                    ) : failed ? (
                      <Button variant="outline" onClick={retry}>Retry loading orders</Button>
                    ) : orderHistory.length > 0 ? (
                      orderHistory.slice(0, 3).map((o) => (
                        <Link href={`/order/${o.id}`} key={o.id}>
                          <div className="flex items-center mb-2 justify-between hover:bg-gray-50 p-2 rounded-lg transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-md overflow-hidden bg-gray-100">
                                <Image
                                  src={o.images[0] || '/prodcut-1.jpg'}
                                  alt={o.name}
                                  width={48}
                                  height={48}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = '/prodcut-1.jpg'; // Fallback image
                                  }}
                                />
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900 text-sm">
                                  Order #{o.orderId}
                                </div>
                                <div className="text-xs text-gray-600">{o.name}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div
                                className={`text-xs font-medium ${o.status === 'Delivered' ? 'text-green-600' : o.status === 'Processing' ? 'text-amber-600' : 'text-brand'}`}
                              >
                                {o.status}
                              </div>
                              <div className="text-[11px] text-gray-500">{o.date}</div>
                            </div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="text-center py-4">
                        <div className="text-sm text-gray-500 mb-2">No orders yet</div>
                        <Link 
                          href="/products" 
                          className="text-xs text-brand hover:underline"
                        >
                          Start shopping
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Wishlist - Hidden for admin users */}
              {!userData?.isAdmin && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Wishlist</h3>
                    <Link
                      href="/profile/wishlist"
                      className="text-sm text-[var(--color-logo)] hover:underline"
                    >
                      View All
                    </Link>
                  </div>
                  {wishlistItems.length > 0 ? (
                    <div className="flex items-center gap-3 overflow-x-auto">
                      {wishlistItems.slice(0, 8).map((item) => (
                        <Link href={`/product/${item.slug}`} key={item._id}>
                          <div className="w-20 h-20 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                            <Image
                              src={item.images[0] || '/prodcut-1.jpg'}
                              alt={item.name}
                              width={80}
                              height={80}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">Your wishlist is empty.</div>
                  )}
                </div>
              )}

              {/* Admin-specific content */}
              {userData?.isAdmin && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Dashboard</h3>
                  <div className="space-y-3">
                    <Link
                      href="/dashboard"
                      className="block p-4 bg-brand-tint hover:bg-brand-soft rounded-lg border border-brand-border transition-colors"
                    >
                      <div className="font-medium text-brand-ink">Go to Dashboard</div>
                      <div className="text-sm text-brand-strong">Manage orders, products, and more</div>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
