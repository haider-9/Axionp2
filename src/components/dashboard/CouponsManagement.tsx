'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Search, Plus, Edit, Trash2, Calendar, Users, Tag, Ticket } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import Loading from '@/loading';
import Image from 'next/image';
import { toast } from 'sonner';
import { DateTimePicker } from '@/components/ui/date-time-picker';

interface Product {
  _id: string;
  name: string;
  images: string[];
  price: number;
  category?: { name: string; slug: string };
}

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Coupon {
  _id: string;
  code: string;
  discountPercent: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  applicationType: 'all' | 'categories' | 'products';
  categories: string[];
  products: string[];
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export default function CouponsManagement() {
  const { user } = useAuth();
  const isAdmin = Boolean(user?.isAdmin);

  // State
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState<{ id: string; code: string } | null>(null);
  
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [applicationType, setApplicationType] = useState<'all' | 'categories' | 'products'>('all');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>(undefined);
  const [usageLimit, setUsageLimit] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  
  // Search and filter
  const [searchQuery, setSearchQuery] = useState('');
  const [productSearchQuery, setProductSearchQuery] = useState('');

  // Load data
  useEffect(() => {
    if (!isAdmin) return;
    
    const loadData = async () => {
      try {
        const [couponsRes, productsRes, categoriesRes] = await Promise.all([
          fetch('/api/coupons'),
          fetch('/api/dashboard/products'),
          fetch('/api/categories')
        ]);

        const [couponsData, productsData, categoriesData] = await Promise.all([
          couponsRes.json(),
          productsRes.json(),
          categoriesRes.json()
        ]);

        if (couponsData.success) setCoupons(couponsData.data);
        if (productsData.success) setAllProducts(productsData.data);
        if (categoriesData.success) setCategories(categoriesData.data);
      } catch (error) {
        console.error('Failed to load data:', error);
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isAdmin]);

  // Filter products based on search
  const filteredProducts = useMemo(() => {
    const q = productSearchQuery.trim().toLowerCase();
    if (!q) return allProducts.slice(0, 20);
    return allProducts.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.category?.name.toLowerCase().includes(q)
    ).slice(0, 20);
  }, [productSearchQuery, allProducts]);

  // Filter coupons based on search
  const filteredCoupons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return coupons;
    return coupons.filter(c => 
      c.code.toLowerCase().includes(q)
    );
  }, [searchQuery, coupons]);

  // Reset form
  const resetForm = () => {
    setCode('');
    setDiscountPercent(10);
    setApplicationType('all');
    setSelectedCategories([]);
    setSelectedProducts([]);
    setExpiresAt(undefined);
    setUsageLimit(1);
    setEditingCoupon(null);
    setProductSearchQuery('');
  };

  // Open edit dialog
  const openEditDialog = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setCode(coupon.code);
    setDiscountPercent(coupon.discountPercent);
    setApplicationType(coupon.applicationType);
    setSelectedCategories(coupon.categories);
    setSelectedProducts(coupon.products);
    setExpiresAt(new Date(coupon.expiresAt));
    setUsageLimit(coupon.usageLimit);
    setDialogOpen(true);
  };

  // Submit coupon
  const submitCoupon = async () => {
    if (!code.trim()) {
      toast.error('Coupon code is required');
      return;
    }

    if (discountPercent < 1 || discountPercent > 100) {
      toast.error('Discount must be between 1 and 100');
      return;
    }

    if (!expiresAt) {
      toast.error('Expiry date is required');
      return;
    }

    if (expiresAt <= new Date()) {
      toast.error('Expiry date must be in the future');
      return;
    }

    if (applicationType === 'categories' && selectedCategories.length === 0) {
      toast.error('Please select at least one category');
      return;
    }

    if (applicationType === 'products' && selectedProducts.length === 0) {
      toast.error('Please select at least one product');
      return;
    }

    const method = editingCoupon ? 'PUT' : 'POST';
    const body = {
      ...(editingCoupon && { _id: editingCoupon._id }),
      code: code.toUpperCase(),
      discountPercent,
      applicationType,
      categories: applicationType === 'categories' ? selectedCategories : [],
      products: applicationType === 'products' ? selectedProducts : [],
      expiresAt: expiresAt.toISOString(),
      usageLimit
    };

    const promise = (async () => {
      setSubmitting(true);
      try {
        const res = await fetch('/api/coupons', {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to save coupon');
        }

        // Refresh coupons list
        const couponsRes = await fetch('/api/coupons');
        const couponsData = await couponsRes.json();
        if (couponsData.success) setCoupons(couponsData.data);

        resetForm();
        setDialogOpen(false);
        return data;
      } finally {
        setSubmitting(false);
      }
    })();

    toast.promise(promise, {
      loading: `${editingCoupon ? 'Updating' : 'Creating'} coupon...`,
      success: `Coupon ${editingCoupon ? 'updated' : 'created'} successfully!`,
      error: (err) => err?.message || 'Failed to save coupon',
    });
  };

  // Delete coupon
  const deleteCoupon = async () => {
    if (!couponToDelete) return;

    const promise = (async () => {
      const res = await fetch('/api/coupons', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: couponToDelete.id })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete coupon');
      }

      // Refresh coupons list
      const couponsRes = await fetch('/api/coupons');
      const couponsData = await couponsRes.json();
      if (couponsData.success) setCoupons(couponsData.data);

      setDeleteDialogOpen(false);
      setCouponToDelete(null);
      return data;
    })();

    toast.promise(promise, {
      loading: 'Deleting coupon...',
      success: `Coupon "${couponToDelete.code}" deleted successfully!`,
      error: (err) => err?.message || 'Failed to delete coupon',
    });
  };

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">Access denied. Admin privileges required.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loading sizeFactor={0.4} label="Loading coupons" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Ticket className="w-6 h-6 text-[var(--color-logo)]" />
            Coupon Management
          </h1>
          <p className="text-gray-600 mt-1">Create and manage discount coupons</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90"
              onClick={() => {
                resetForm();
                setDialogOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Coupon
            </Button>
          </DialogTrigger>
              <DialogContent className="max-w-[80vw] max-h-[80vh] w-full sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Ticket className="w-5 h-5" />
                {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
              </DialogTitle>
            </DialogHeader>

            <ScrollArea className="h-[70vh] pr-4">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="code">Coupon Code *</Label>
                    <Input
                      id="code"
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="e.g., SAVE20"
                      maxLength={20}
                      className="uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="discount">Discount Percentage *</Label>
                    <Input
                      id="discount"
                      type="number"
                      min={1}
                      max={100}
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(Number(e.target.value))}
                      placeholder="10"
                    />
                  </div>
                </div>

                {/* Date and Usage */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expires">Expires At *</Label>
                    <DateTimePicker
                      date={expiresAt}
                      onDateChange={setExpiresAt}
                      placeholder="Select expiry date and time"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="usage">Usage Limit *</Label>
                    <Input
                      id="usage"
                      type="number"
                      min={1}
                      value={usageLimit}
                      onChange={(e) => setUsageLimit(Number(e.target.value))}
                      placeholder="1"
                    />
                  </div>
                </div>

                {/* Application Type */}
                <div className="space-y-3">
                  <Label>Apply To *</Label>
                  <div className="flex gap-6">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="all"
                        checked={applicationType === 'all'}
                        onCheckedChange={() => setApplicationType('all')}
                      />
                      <Label htmlFor="all">All Products</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="categories"
                        checked={applicationType === 'categories'}
                        onCheckedChange={() => setApplicationType('categories')}
                      />
                      <Label htmlFor="categories">Specific Categories</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="products"
                        checked={applicationType === 'products'}
                        onCheckedChange={() => setApplicationType('products')}
                      />
                      <Label htmlFor="products">Specific Products</Label>
                    </div>
                  </div>
                </div>

                {/* Categories Selection */}
                {applicationType === 'categories' && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Select Categories *</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-40 overflow-y-auto">
                        {categories.map((category) => (
                          <div key={category._id} className="flex items-center space-x-2">
                            <Checkbox
                              id={category._id}
                              checked={selectedCategories.includes(category.slug)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedCategories([...selectedCategories, category.slug]);
                                } else {
                                  setSelectedCategories(selectedCategories.filter(s => s !== category.slug));
                                }
                              }}
                            />
                            <Label htmlFor={category._id} className="text-sm font-normal">
                              {category.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Products Selection */}
                {applicationType === 'products' && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Select Products *</CardTitle>
                      <CardDescription>
                        Search and select products that this coupon applies to
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="Search products..."
                          value={productSearchQuery}
                          onChange={(e) => setProductSearchQuery(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      
                      {/* Selected Products */}
                      {selectedProducts.length > 0 && (
                        <div>
                          <Label className="text-sm font-medium">Selected Products ({selectedProducts.length})</Label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {selectedProducts.map((productId) => {
                              const product = allProducts.find(p => p._id === productId);
                              if (!product) return null;
                              return (
                                <Badge key={productId} variant="secondary" className="flex items-center gap-1">
                                  {product.name}
                                  <X 
                                    className="w-3 h-3 cursor-pointer hover:text-red-500" 
                                    onClick={() => setSelectedProducts(selectedProducts.filter(id => id !== productId))}
                                  />
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Product List */}
                      <ScrollArea className="h-60 border rounded-lg p-3">
                        <div className="space-y-2">
                          {filteredProducts.map((product) => (
                            <div
                              key={product._id}
                              onClick={() => {
                                if (selectedProducts.includes(product._id)) {
                                  setSelectedProducts(selectedProducts.filter(id => id !== product._id));
                                } else {
                                  setSelectedProducts([...selectedProducts, product._id]);
                                }
                              }}
                              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                                selectedProducts.includes(product._id) ? 'bg-brand-tint border border-brand-border' : 'border border-transparent'
                              }`}
                            >
                              <Checkbox
                                checked={selectedProducts.includes(product._id)}
                                onChange={() => {}} // Handled by div onClick
                                className="pointer-events-none"
                              />
                              <Image
                                src={product.images[0] || '/placeholder.png'}
                                alt={product.name}
                                width={40}
                                height={40}
                                className="rounded object-cover"
                              />
                              <div className="flex-1">
                                <p className="text-sm font-medium">{product.name}</p>
                                <p className="text-xs text-gray-500">Rs. {product.price.toLocaleString()}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={submitCoupon}
                    className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90"
                    disabled={submitting}
                  >
                    {submitting ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Saving…</> : editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            type="text"
            placeholder="Search coupons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Coupons List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCoupons.map((coupon) => {
          const isExpired = new Date() > new Date(coupon.expiresAt);
          const isUsageLimitReached = coupon.usedCount >= coupon.usageLimit;
          const isValid = coupon.isActive && !isExpired && !isUsageLimitReached;

          return (
            <Card key={coupon._id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg text-[var(--color-logo)] flex items-center gap-2">
                      <Ticket className="w-5 h-5" />
                      {coupon.code}
                    </CardTitle>
                    <CardDescription className="text-2xl font-bold text-green-600 mt-1">
                      {coupon.discountPercent}% OFF
                    </CardDescription>
                  </div>
                  <Badge variant={isValid ? "default" : "secondary"}>
                    {isValid ? "Active" : isExpired ? "Expired" : isUsageLimitReached ? "Limit Reached" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    <span>
                      {coupon.applicationType === 'all' ? 'All Products' : 
                       coupon.applicationType === 'categories' ? `${coupon.categories.length} Categories` :
                       `${coupon.products.length} Products`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Expires: {new Date(coupon.expiresAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>Used: {coupon.usedCount}/{coupon.usageLimit}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openEditDialog(coupon)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setCouponToDelete({ id: coupon._id, code: coupon.code });
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredCoupons.length === 0 && (
        <div className="text-center py-12">
          <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No coupons found.</p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Coupon</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete the coupon “{couponToDelete?.code}”? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setCouponToDelete(null);
                }}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={deleteCoupon}
              >
                Delete Coupon
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}