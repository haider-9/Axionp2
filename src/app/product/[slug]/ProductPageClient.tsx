'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loading from '@/loading';
import React, { useState, useEffect, useMemo, useRef, JSX } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Star, Heart, Minus, Plus, ShoppingCart, Tag, ClockFading } from 'lucide-react';
import { getImageUrl, getPriceRange } from '@/lib/utils';
import { getUserAvatar } from '@/lib/userAvatar';
import { useCart } from '@/contexts/CartContext';
import useWishlist from '@/contexts/WishlistContext';
import { toast } from 'sonner';
import Link from 'next/link';
import { trackViewItem, trackAddToCart } from '@/lib/analytics';

const ReviewImageUpload = dynamic(
  () => import('@/components/ReviewImageUpload').then(mod => ({ default: mod.ReviewImageUpload })),
  {
    ssr: false,
    loading: () => (
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
        <Loading sizeFactor={0.25} label="Loading image upload" showLabel />
      </div>
    )
  }
);
import { useActiveSales } from '@/contexts/ActiveSalesContext';
import VariantSelector from '@/components/VariantSelector';
import AddonSelector from '@/components/AddonSelector';
import PriceSummary from '@/components/PriceSummary';
import {
  Variant,
  Addon,
  SelectedVariant,
  SelectedAddon,
  ProductConfiguration,
  calculateFinalPrice,
  calculateAvailableStock,
  validateRequiredVariants,
  validateRequiredAddons,
  getVariantImage,
} from '@/lib/productVariants';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FaWhatsapp } from 'react-icons/fa';

interface ReviewType {
  _id?: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  userImage?: string;
  productId?: string;
  productSlug?: string;
  rating: number;
  comment: string;
  images?: string[];
  createdAt: string;
  updatedAt?: string;
}

type ProductReviewsResponse = {
  reviews: ReviewType[];
  rating: number;
  numReviews: number;
};

async function fetchProductReviews(slug: string): Promise<ProductReviewsResponse | null> {
  const response = await fetch(`/api/products/${slug}/reviews`, { cache: 'no-store' });
  if (!response.ok) return null;
  const result = await response.json();
  return result.success ? result.data as ProductReviewsResponse : null;
}

export interface Product {
  _id: string;
  slug: string;
  subcategories?: string[];
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  rating: number;
  numReviews: number;
  colors: string[];
  sizes: string[];
  images: string[];
  video?: string;
  category: string;
  related?: number[];
  stock: number;
  variants?: Variant[];
  addons?: Addon[];
  specifications?: { name: string; value: string }[];
  shipping?: {
    weight?: number;
    dimensions?: { length?: number; width?: number; height?: number };
    freeShipping?: boolean;
    shippingCost?: number;
    estimatedDelivery?: string;
    returnPolicy?: string;
  };
  saleInfo?: {
    discountPercent: number;
    endsAt: string;
    saleName: string;
  };
  reviews?: {
    _id?: string;
    userId: string;
    userName: string;
    userEmail: string;
    userImage?: string;
    productId?: string;
    productSlug?: string;
    rating: number;
    comment: string;
    images?: string[];
    createdAt: string;
    updatedAt?: string;
  }[];
  // SEO Meta fields (optional)
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

export interface ProductPageClientProps {
  slug: string;
  productUrl: string;
  initialProduct: Product | null;
  relatedProducts?: React.ReactNode;
}

interface WishlistItemType {
  _id: string;
  name: string;
  price: number;
  image: string;
  images: string[];
  slug: string;
}

/**
 * Initialise selectedVariants from a product object (used on mount from server-provided data).
 */
function buildInitialVariants(product: Product): SelectedVariant[] {
  if (!product.variants || product.variants.length === 0) return [];

  const result: SelectedVariant[] = [];

  product.variants.forEach((variant) => {
    if (!variant.options || variant.options.length === 0) return;

    const selectedOption = variant.options[0];
    const variantSelection: SelectedVariant = {
      variantName: variant.name,
      optionValue: selectedOption.value,
    };

    if (
      typeof selectedOption.subVariants !== 'string' &&
      Array.isArray(selectedOption.subVariants) &&
      selectedOption.subVariants.length > 0
    ) {
      variantSelection.subVariants = selectedOption.subVariants
        .filter((sv) => sv.options && sv.options.length > 0)
        .map((sv) => {
          const subOption = sv.options[0];
          const subSel: {
            subVariantName: string;
            optionValue: string;
            subSubVariants?: { subSubVariantName: string; optionValue: string }[];
          } = {
            subVariantName: sv.name,
            optionValue: subOption.value,
          };

          if (Array.isArray(subOption.subSubVariants) && subOption.subSubVariants.length > 0) {
            subSel.subSubVariants = subOption.subSubVariants
              .filter((ssv) => ssv.options && ssv.options.length > 0)
              .map((ssv) => ({ subSubVariantName: ssv.name, optionValue: ssv.options[0].value }));
          }
          return subSel;
        });
    }

    result.push(variantSelection);
  });

  return result;
}

function ProductSaleCountdown({ endsAt: saleEndsAt }: { endsAt: string }) {
  const [saleTimeLeft, setSaleTimeLeft] = useState<string | null>(null);
  useEffect(() => {
    if (!saleEndsAt) { setSaleTimeLeft(null); return; }
    const update = () => {
      const diff = new Date(saleEndsAt).getTime() - Date.now();
      if (isNaN(diff) || diff <= 0) { setSaleTimeLeft('00:00:00'); return; }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hh = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
      const mm = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
      const ss = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
      setSaleTimeLeft(days > 1 ? `${days}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [saleEndsAt]);

  if (!saleTimeLeft) return null;
  return (
    <div className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-red-600">
      <ClockFading className="size-4" aria-hidden="true" /> Ends in {saleTimeLeft}
    </div>
  );
}

const ProductPageClient = ({ slug, productUrl, initialProduct, relatedProducts }: ProductPageClientProps) => {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  // Bulk order WhatsApp
  const bulkOrderNumber = process.env.NEXT_PUBLIC_CONTACT_BULK_ORDER;
  const bulkOrderMessage = encodeURIComponent(
    `Hi! I'm interested in placing a bulk order for this product: ${productUrl}

I would like to know:
- Bulk pricing and discount rates
- Minimum order quantities
- Delivery timeframes
- Customization options

Please provide me with a detailed quote. Thank you!`,
  );
  const bulkOrderWhatsappLink = `https://wa.me/${bulkOrderNumber}?text=${bulkOrderMessage}`;

  const product = initialProduct;
  const [selectedVariants, setSelectedVariants] = useState<SelectedVariant[]>(
    () => (product ? buildInitialVariants(product) : []),
  );
  const [selectedImage, setSelectedImage] = useState(() => {
    if (!product) return '';
    const image = getVariantImage({ variants: product.variants ?? [], selectedVariants }, product.images);
    return image ? getImageUrl(image) : '';
  });
  const initialSelectedImage = useRef(selectedImage).current;
  const [selectedAddons, setSelectedAddons] = useState<SelectedAddon[]>([]);
  const [selectedColor, setSelectedColor] = useState<string>(
    () =>
      initialProduct?.colors?.length === 1 ? initialProduct.colors[0] : '',
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    () =>
      initialProduct?.sizes?.length === 1 ? initialProduct.sizes[0] : '',
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [sortBy, setSortBy] = useState<'recent' | 'highest' | 'lowest'>('recent');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState<{ rating: number; comment: string; images: string[] }>({
    rating: 5,
    comment: '',
    images: [],
  });
  const [reviews, setReviews] = useState<ReviewType[]>(() => (product?.reviews ?? []) as ReviewType[]);
  const [reviewSummary, setReviewSummary] = useState(() => ({
    rating: product?.rating ?? 0,
    numReviews: product?.numReviews ?? 0,
  }));
  const [selectedReview, setSelectedReview] = useState<ReviewType | null>(null);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchProductReviews(slug)
      .then((data) => {
        if (!active || !data) return;
        setReviews(data.reviews);
        setReviewSummary({ rating: data.rating, numReviews: data.numReviews });
      })
      .catch((error) => console.error('Error loading product reviews:', error));
    return () => {
      active = false;
    };
  }, [slug]);

  const { sales, loading: salesLoading } = useActiveSales();
  const bestSale = sales.reduce<(typeof sales)[number] | undefined>((best, sale) => {
    const applies = sale.productIds?.includes(product?._id ?? '') || sale.categorySlugs?.includes(product?.category ?? '');
    if (!applies) return best;
    if (!best || sale.discountPercent > best.discountPercent) return sale;
    if (sale.discountPercent === best.discountPercent && Date.parse(sale.endsAt) < Date.parse(best.endsAt)) return sale;
    return best;
  }, undefined);
  const initialSale = salesLoading ? product?.saleInfo : undefined;
  const salePercent = bestSale?.discountPercent ?? initialSale?.discountPercent ?? 0;
  const saleName = bestSale?.name ?? initialSale?.saleName ?? null;
  const saleEndsAt = bestSale?.endsAt ?? initialSale?.endsAt ?? null;
  const discount = product?.saleInfo ? salePercent : Math.max(product?.discount ?? 0, salePercent);
  // ─── GA4: fire view_item once when the product is confirmed available ─────────
  useEffect(() => {
    if (!product) return;
    trackViewItem('PKR', product.price, [{
      item_id: product._id,
      item_name: product.name,
      item_category: product.category,
      price: product.price,
    }]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?._id]); // stable on product identity, not every re-render

  // ─── Clamp quantity to available stock when variants/addons change ─────────────
  const config = useMemo<ProductConfiguration>(() => ({
    variants: product?.variants ?? [],
    addons: (product?.addons ?? []).map((addon) => ({ ...addon, required: true })),
    basePrice: product?.price ?? 0,
    selectedVariants,
    selectedAddons,
  }), [product, selectedVariants, selectedAddons]);
  const availableStock = useMemo(
    () => config.variants.length ? calculateAvailableStock(config) : Math.max(0, product?.stock ?? 0),
    [config, product?.stock],
  );

  useEffect(() => {
    if (quantity > availableStock && availableStock > 0) setQuantity(availableStock);
    else if (availableStock === 0 && quantity > 0) setQuantity(0);
    else if (quantity === 0 && availableStock > 0) setQuantity(1);
  }, [availableStock, quantity]);

  useEffect(() => {
    if (!product) return;
    const image = getVariantImage({ variants: product.variants ?? [], selectedVariants }, product.images);
    if (image) setSelectedImage(getImageUrl(image));
  }, [product, selectedVariants]);

  const handleAddonChange = (addonName: string, optionLabel: string, qty: number) => {
    setSelectedAddons((prev) => {
      const filtered = prev.filter((a) => !(a.addonName === addonName && a.optionLabel === optionLabel));
      return qty > 0 ? [...filtered, { addonName, optionLabel, quantity: qty }] : filtered;
    });
  };

  // ─── Linkify plain-text URLs ───────────────────────────────────────────────────
  const linkifyText = (text: string): (string | JSX.Element)[] => {
    if (!text) return [];
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, i) => {
      if (urlRegex.test(part)) {
        return (
          <a key={`url-${i}-${part}`} href={part} target="_blank" rel="noopener noreferrer nofollow" className="text-brand underline break-all">
            {part}
          </a>
        );
      }
      return part;
    });
  };

  // ─── Submit review (POST, then reload to reflect new data) ────────────────────
  const handleSubmitReview = async () => {
    if (!user) { toast.error('Please login to submit a review'); return; }
    if (!reviewData.comment.trim()) { toast.error('Please write a review comment'); return; }
    try {
      const response = await fetch(`/api/products/${slug}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userName: user.name || 'Anonymous',
          userEmail: user.email || '',
          userImage: user.image || '',
          rating: reviewData.rating,
          comment: reviewData.comment,
          images: reviewData.images,
        }),
      });
      const result = await response.json();
      if (result.success) {
        toast.success('Review submitted successfully!');
        setShowReviewModal(false);
        setReviewData({ rating: 5, comment: '', images: [] });
        const latestReviews = await fetchProductReviews(slug);
        if (latestReviews) {
          setReviews(latestReviews.reviews);
          setReviewSummary({ rating: latestReviews.rating, numReviews: latestReviews.numReviews });
        }
      } else {
        toast.error(result.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review. Please try again.');
    }
  };

  // ─── Not found (server returned null) ─────────────────────────────────────────
  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white text-center px-4 py-12">
        <div className="bg-brand-soft rounded-full w-24 h-24 flex items-center justify-center mb-6 shadow-lg">
          <span className="text-brand text-4xl font-extrabold">404</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Product Not Found</h1>
        <p className="text-gray-500 mb-6 max-w-md mx-auto">
          Sorry, the product you are looking for does not exist or has been removed.
          <br />
          Please check the URL or browse our categories for more products.
        </p>
        <Link href="/products" className="inline-block bg-brand hover:bg-brand-strong text-white font-semibold px-6 py-3 rounded-full shadow transition-all">
          Browse Products
        </Link>
      </div>
    );
  }

  // ─── Derived values ────────────────────────────────────────────────────────────
  const galleryImages = product.images.map((img) => getImageUrl(img));
  const galleryItems = [
    ...galleryImages.map((img) => ({ type: 'image', url: img })),
    ...(product.video ? [{ type: 'video', url: getImageUrl(product.video) }] : []),
  ];
  const gallerySource = selectedImage || galleryImages[0] || getImageUrl('');
  const showingVideo = galleryItems.some((item) => item.type === 'video' && item.url === gallerySource);
  const initialGallerySource = initialSelectedImage || galleryImages[0];


  return (
    <>
      {/* Breadcrumb navigation without H1 */}
      <div className="w-full bg-white">
        <div className="max-w-[85rem] mx-auto px-4 sm:px-6">
          <div className="text-sm sm:text-md mt-8 font-semibold capitalize">
            <Link href="/" className="text-gray-500 hover:text-brand transition-colors">
              Home
            </Link>
            <span className="mx-2 text-gray-400">/</span>
            <Link href="/products" className="text-gray-500 hover:text-brand transition-colors">
              Products
            </Link>
            <span className="mx-2 text-gray-400">/</span>
            <span className="text-black">{product.name}</span>
          </div>
        </div>
      </div>
      <div className="max-w-[85rem] mx-auto px-8 sm:px-6 py-6 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* ─── Left: Gallery ─────────────────────────────────────────────────── */}
          <div>
            <div className="flex flex-col items-center">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl shadow-lg">
                {!showingVideo ? (
                    <div
                      key={gallerySource}
                      className="absolute inset-0 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
                    >
                      <Image
                        src={gallerySource}
                        alt={product.name || 'Product image'}
                        fill
                        sizes="(max-width: 639px) calc(100vw - 64px), (max-width: 767px) calc(100vw - 48px), (max-width: 1023px) calc(50vw - 44px), (max-width: 1455px) calc(50vw - 92px), 636px"
                        loading="eager"
                        fetchPriority={gallerySource === initialGallerySource ? 'high' : 'auto'}
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <video
                      key={gallerySource}
                      src={gallerySource}
                      controls autoPlay loop muted
                      className="h-full w-full object-cover motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
                    >
                      Your browser does not support the video tag.
                    </video>
                  )}
              </div>

              <div className="flex flex-wrap gap-3 mt-6 sm:justify-center w-full">
                {galleryItems.map((item, i) => (
                  <button
                    key={`thumb-${i}-${item.url}`}
                    type="button"
                    aria-label={item.type === 'video' ? 'Play product video' : `View product image ${i + 1}`}
                    aria-pressed={selectedImage === item.url}
                    onClick={() => setSelectedImage(item.url)}
                    className={`relative rounded-lg object-cover object-center cursor-pointer border transition-all duration-200 shadow-sm hover:scale-105 ${
                      selectedImage === item.url ? 'border-brand ring-2 ring-brand-border' : 'border-gray-300'
                    }`}
                    style={{ width: '70px', height: '70px' }}
                    data-selected={selectedImage === item.url}
                    data-product-thumbnail
                  >
                    {item.type === 'video' ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg">
                          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                          </svg>
                      </div>
                    ) : (
                      <Image src={item.url} alt="" width={70} height={70} className="rounded-lg object-cover object-center w-full h-full" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ─── Right: Info ───────────────────────────────────────────────────── */}
          <div>
            <h1 className="text-2xl md:text-4xl text-black font-semibold capitalize">{product.name}</h1>
            <p className="text-muted-foreground mt-2 line-clamp-2">
              {product.description?.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, '')}
            </p>

            <div className="flex items-center mt-3 gap-2">
              <div className="flex text-yellow-500">
                {Array(5).fill(0).map((_, i) => (
                  <Star key={`star-${i}`} size={20} fill={i < Math.round(reviewSummary.rating) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <span className="text-gray-500">{reviewSummary.numReviews} Reviews</span>
            </div>

            <div className="mt-4 hidden">
              {salePercent > 0 ? (
                <div className="space-y-1">
                  <div className="text-3xl font-bold text-brand">Rs. {getPriceRange(product, salePercent).range}</div>
                  {saleName && (
                    <div className="font-medium inline-flex items-center gap-2">
                      <Tag className="size-4" /> {saleName}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-3xl font-bold text-brand">Rs. {getPriceRange(product).range}</div>
              )}
            </div>

            {saleEndsAt && <ProductSaleCountdown endsAt={saleEndsAt} />}

            {Array.isArray(product.subcategories) && product.subcategories.length > 1 && (
              <div className="mt-4">
                <h2 className="text-lg font-semibold">Subcategories</h2>
                <div className="flex flex-wrap gap-2 mt-1">
                  {product.subcategories.map((sc, idx) => (
                    <span key={`${sc}-${idx}`} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{sc}</span>
                  ))}
                </div>
              </div>
            )}

            {product.variants && product.variants.length > 0 ? (
              <VariantSelector variants={product.variants} selectedVariants={selectedVariants} onVariantChange={setSelectedVariants} />
            ) : (
              <>
                {product.colors && product.colors.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-lg font-semibold">Color</h2>
                    <div className="flex gap-3 mt-2 flex-wrap">
                      {product.colors.map((c, idx) => (
                        <button
                          key={`color-${c}-${idx}`}
                          className={`w-10 h-10 rounded-full border-2 shadow-md bg-[var(--swatch-color)] hover:scale-110 transition-all duration-200 ${
                            selectedColor === c ? 'ring-2 ring-brand ring-offset-2 border-brand' : 'border-gray-300 hover:border-gray-400'
                          }`}
                          style={{ '--swatch-color': c } as React.CSSProperties}
                          onClick={() => setSelectedColor(c)}
                          title={`Color: ${c}`}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-lg font-semibold">Size</h2>
                    <div className="flex gap-3 mt-2 flex-wrap">
                      {product.sizes.map((s, idx) => (
                        <button
                          key={`size-${s}-${idx}`}
                          className={`px-4 py-2 border rounded-lg ${selectedSize === s ? 'border-brand text-brand' : 'border-gray-300'}`}
                          onClick={() => setSelectedSize(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {product.addons && product.addons.length > 0 && (
              <AddonSelector
                addons={product.addons.map((a) => ({ ...a, type: 'checkbox' as const, required: false }))}
                selectedAddons={selectedAddons}
                onAddonChange={handleAddonChange}
              />
            )}

            {((product.variants && product.variants.length > 0) || (product.addons && product.addons.length > 0)) && (
              <PriceSummary
                configuration={config}
                discountPercent={discount}
                saleInfo={salePercent > 0 ? { discountPercent: salePercent, appliesToVariants: true } : undefined}
                className="mt-6"
              />
            )}

            <div className="mt-6">
              <h2 className="text-lg font-semibold">Quantity</h2>
              <div className="flex items-center gap-3 mt-2">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-2 border rounded" disabled={quantity <= 1}>
                  <Minus />
                </button>
                <span className="px-4">{quantity}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))} className="p-2 border rounded" disabled={quantity >= availableStock} title={quantity >= availableStock ? 'Cannot exceed available stock' : undefined}>
                  <Plus />
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-1">In stock: {availableStock} units</p>
            </div>

            <div className="flex flex-col gap-4 mt-8">
              <div className="flex gap-4">
                <Button
                  className="flex-1 bg-brand text-white hover:bg-brand-strong"
                  disabled={Boolean(user?.isAdmin || user?.role === 'admin' || user?.role === 'order admin')}
                  onClick={async () => {
                    const variantValidation = validateRequiredVariants(config);
                    if (!variantValidation.isValid) {
                      toast.error(`Please select: ${variantValidation.missingVariants.join(', ')}`);
                      return;
                    }

                    const missingSubVariants: string[] = [];
                    selectedVariants.forEach((sv) => {
                      const vDef = product.variants?.find((v) => v.name === sv.variantName);
                      const opt = vDef?.options.find((o) => o.value === sv.optionValue);
                      if (Array.isArray(opt?.subVariants) && opt.subVariants.length > 0) {
                        opt.subVariants.forEach((subV) => {
                          const selSub = sv.subVariants?.find((s) => s.subVariantName === subV.name);
                          if (!selSub) {
                            missingSubVariants.push(`${sv.variantName} - ${subV.name}`);
                            return;
                          }
                          const subOpt = subV.options.find((so) => so.value === selSub.optionValue);
                          if (Array.isArray(subOpt?.subSubVariants) && subOpt.subSubVariants.length > 0) {
                            subOpt.subSubVariants.forEach((ssDef) => {
                              const hasSS = selSub.subSubVariants?.some((x) => x.subSubVariantName === ssDef.name);
                              if (!hasSS) missingSubVariants.push(`${sv.variantName} - ${subV.name} - ${ssDef.name}`);
                            });
                          }
                        });
                      }
                    });
                    if (missingSubVariants.length > 0) {
                      toast.error(`Please select: ${missingSubVariants.join(', ')}`);
                      return;
                    }

                    const addonValidation = validateRequiredAddons(config);
                    if (!addonValidation.isValid) {
                      toast.error(`Please select required add-ons: ${addonValidation.missingAddons.join(', ')}`);
                      return;
                    }

                    const cappedQty = Math.min(quantity, availableStock);
                    if (availableStock <= 0) { toast.error('This product is out of stock'); return; }
                    if (quantity > availableStock) toast.warning(`Quantity reduced to available stock (${availableStock}).`);

                    const finalPrice = calculateFinalPrice(config);
                    const variantImage = getVariantImage(config, product.images);
                    const pct = discount;
                    const summaryForCart = pct > 0 ? finalPrice * (1 - pct / 100) : finalPrice;

                    const variantsForCart = selectedVariants.map((sv) => {
                      const vDef = product.variants?.find((v) => v.name === sv.variantName);
                      const opt = vDef?.options.find((o) => o.value === sv.optionValue);
                      const subForCart = (sv.subVariants || []).map((ssv) => {
                        const subDef = Array.isArray(opt?.subVariants) ? opt.subVariants.find((x) => x.name === ssv.subVariantName) : undefined;
                        const subOpt = subDef?.options.find((so) => so.value === ssv.optionValue);
                        const subSubForCart = (ssv.subSubVariants || []).map((sss) => {
                          const ssDef = subOpt?.subSubVariants?.find((d) => d.name === sss.subSubVariantName);
                          const ssOpt = ssDef?.options.find((o) => o.value === sss.optionValue);
                          return {
                            subSubVariantName: sss.subSubVariantName,
                            optionValue: ssOpt?.label || sss.optionValue,
                            optionLabel: ssOpt?.label,
                          };
                        });
                        return {
                          subVariantName: ssv.subVariantName,
                          optionValue: subOpt?.label || ssv.optionValue,
                          optionLabel: subOpt?.label,
                          subSubVariants: subSubForCart.length > 0 ? subSubForCart : undefined,
                        };
                      });
                      return {
                        variantName: sv.variantName,
                        optionValue: opt?.label || sv.optionValue,
                        optionLabel: opt?.label,
                        subVariants: subForCart.length > 0 ? subForCart : undefined,
                      };
                    });

                    const colorV = variantsForCart.find((v) => v.variantName.toLowerCase() === 'color');
                    const sizeV = variantsForCart.find((v) => v.variantName.toLowerCase() === 'size');

                    try {
                      await addToCart({
                        _id: product._id.toString(),
                        name: product.name,
                        price: summaryForCart,
                        image: variantImage || product.images[0],
                        color: colorV ? colorV.optionValue : selectedColor,
                        size: sizeV ? sizeV.optionValue : selectedSize,
                        slug: product.slug,
                        quantity: cappedQty,
                        variants: variantsForCart,
                        addons: selectedAddons,
                        saleName: saleName ?? undefined,
                        salePercent: salePercent || undefined,
                      });

                      // GA4: track add_to_cart event
                      trackAddToCart('PKR', summaryForCart * cappedQty, [{
                        item_id: product._id.toString(),
                        item_name: product.name,
                        item_category: product.category,
                        price: summaryForCart,
                        quantity: cappedQty,
                        item_variant: variantsForCart.map(v => `${v.variantName}:${v.optionValue}`).join(' | '),
                      }]);
                    } catch (error) {
                      console.error('Error adding to cart:', error);
                      toast.error('Failed to add item to cart. Please try again.');
                    }
                  }}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
                <Button
                  variant="outline"
                  aria-label={isInWishlist(product._id.toString()) ? 'Remove from wishlist' : 'Add to wishlist'}
                  disabled={Boolean(user?.isAdmin || user?.role === 'order admin' || user?.role === 'admin' || !user)}
                  onClick={async (e: React.MouseEvent) => {
                    e.preventDefault();
                    const wishlistItem: WishlistItemType = {
                      _id: product._id.toString(),
                      name: product.name,
                      price: product.price,
                      image: product.images[0],
                      images: product.images,
                      slug: product.slug,
                    };
                    try {
                      if (isInWishlist(product._id.toString())) {
                        await removeFromWishlist(product._id.toString());
                        toast.success('Removed from wishlist');
                      } else {
                        await addToWishlist(wishlistItem);
                        toast.success('Added to wishlist');
                      }
                    } catch (err) {
                      console.error('Wishlist operation failed:', err);
                      toast.error('Failed to update wishlist');
                    }
                  }}
                  className={isInWishlist(product._id.toString()) ? 'text-red-500 border-red-500' : ''}
                >
                  <Heart className={isInWishlist(product._id.toString()) ? 'fill-current' : ''} />
                </Button>
              </div>

              <Button variant="outline" className="w-full py-3 hover:bg-green-500 group text-Black" asChild>
                <a href={bulkOrderWhatsappLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-start gap-2">
                  <FaWhatsapp className="size-6 group-hover:text-white text-green-500" />
                  Message Now and get discounts on Bulk Orders
                </a>
              </Button>
            </div>
          </div>
        </div>

        {/* ─── Tabs ──────────────────────────────────────────────────────────── */}
        <div className="mt-12">
          <div className="flex gap-6 border-b">
            {['description', 'reviews', 'shipping'].map((tab) => (
              <button
                key={`tab-${tab}`}
                className={`pb-3 font-semibold capitalize ${
                  activeTab === tab ? 'border-b-2 border-brand text-brand' : 'text-gray-600'
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {activeTab === 'description' && (
              <div className="w-full sm:max-w-[70%]">
              <div className="text-gray-700 prose prose-sm max-w-none font-poppins leading-relaxed
                [&_*]:font-poppins [&_p]:leading-relaxed [&_li]:leading-relaxed
                [&_p]:my-2 [&_p]:text-sm
                [&_p:empty]:my-0 [&_p:empty]:h-3
                [&_ul]:my-2 [&_ul]:space-y-0.5 [&_ul]:text-sm
                [&_ol]:my-2 [&_ol]:space-y-0.5 [&_ol]:text-sm
                [&_li]:my-0.5 [&_li]:text-sm
                [&_ul_ul]:my-0.5 [&_ul_ul]:pl-4 [&_ul_ul]:text-xs
                [&_ol_ol]:my-0.5 [&_ol_ol]:pl-4 [&_ol_ol]:text-xs
                [&_ul_ul_li]:my-0 [&_ol_ol_li]:my-0
                [&_h1]:mt-5 [&_h1]:mb-2 [&_h1]:text-xl [&_h1]:font-bold
                [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold
                [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold
                [&_h4]:mt-4 [&_h4]:mb-1 [&_h4]:text-sm [&_h4]:font-semibold
                [&_table]:w-full [&_table]:text-sm [&_table]:border-collapse [&_table]:my-3
                [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:bg-gray-50 [&_th]:px-3 [&_th]:py-2 [&_th]:border [&_th]:border-gray-200
                [&_td]:text-sm [&_td]:px-3 [&_td]:py-2 [&_td]:border [&_td]:border-gray-200
                [&_code]:text-xs [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:rounded
                [&_pre]:text-xs [&_pre]:bg-gray-900 [&_pre]:text-gray-100 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:my-3
                [&_blockquote]:text-sm [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:text-gray-600 [&_blockquote]:italic [&_blockquote]:my-2
              "
                style={{ '--tw-prose-links': 'var(--color-logo)', '--tw-prose-headings': 'var(--color-logo)' } as React.CSSProperties}
                dangerouslySetInnerHTML={{ __html: product.description || '' }}
              />
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex text-yellow-500">
                      {Array(5).fill(0).map((_, i) => (
                        <Star key={`avg-star-${i}`} size={20} fill={i < Math.round(reviewSummary.rating) ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                    <p className="text-sm sm:text-base text-gray-700">
                      <span className="font-medium">{reviewSummary.rating.toFixed(1)}</span> out of 5 based on
                      <span className="font-medium"> {reviewSummary.numReviews} Reviews</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label htmlFor="review-sort" className="text-sm text-gray-600">Sort</label>
                    <Select value={sortBy} onValueChange={(value) => setSortBy(value as typeof sortBy)}>
                      <SelectTrigger id="review-sort" aria-label="Sort reviews">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="recent">Most recent</SelectItem>
                        <SelectItem value="highest">Highest rated</SelectItem>
                        <SelectItem value="lowest">Lowest rated</SelectItem>
                      </SelectContent>
                    </Select>
                    <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
                      <DialogTrigger asChild>
                        <Button type="button" variant="brand">Write a review</Button>
                      </DialogTrigger>
                      <DialogContent
                        overlayClassName="bg-black/20 backdrop-blur-sm"
                        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
                      >
                        <DialogHeader>
                          <DialogTitle>Write a review</DialogTitle>
                          <DialogDescription className="sr-only">Rate the product and share your experience.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Your Rating</label>
                            <div className="flex items-center">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button key={star} type="button" onClick={() => setReviewData({ ...reviewData, rating: star })} aria-label={`${star} of 5 stars`} aria-pressed={reviewData.rating === star} className="rounded-sm focus-visible:ring-2 focus-visible:ring-brand">
                                  <Star className={`w-8 h-8 ${star <= reviewData.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                </button>
                              ))}
                              <span className="ml-2 text-sm text-gray-500">{reviewData.rating} out of 5</span>
                            </div>
                          </div>

                          <div>
                            <label htmlFor="review-comment" className="block text-sm font-medium text-gray-700 mb-1">Your Review</label>
                            <textarea
                              id="review-comment"
                              rows={4}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                              placeholder="Share your experience with this product..."
                              value={reviewData.comment}
                              onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Add Photos (Optional)</label>
                            <ReviewImageUpload onImagesChange={(images: string[]) => setReviewData({ ...reviewData, images })} maxImages={5} initialImages={reviewData.images} />
                          </div>

                          {user && (
                            <div className="bg-gray-50 rounded-lg p-3 flex items-center gap-3">
                              <Image
                                src={user.image || getUserAvatar(user.email || user.name)}
                                alt={user.name || 'User'}
                                width={32}
                                height={32}
                                className="w-8 h-8 rounded-full object-cover"
                                unoptimized
                              />
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Posting as:</span> {user.name}
                              </p>
                            </div>
                          )}
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setShowReviewModal(false)}>Cancel</Button>
                          <Button type="button" variant="brand" onClick={handleSubmitReview}>Submit review</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                {reviews.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[...reviews]
                      .sort((a, b) => {
                        if (sortBy === 'recent') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                        if (sortBy === 'highest') return b.rating - a.rating;
                        return a.rating - b.rating;
                      })
                      .map((review, idx) => (
                        <div
                          key={idx}
                          role="button"
                          tabIndex={0}
                          onClick={() => { setSelectedReview(review); setIsReviewDialogOpen(true); }}
                          onKeyDown={(e: React.KeyboardEvent) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedReview(review);
                              setIsReviewDialogOpen(true);
                            }
                          }}
                          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm cursor-pointer transition-transform hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                                <Image
                                  src={review.userImage || getUserAvatar(review.userEmail || review.userName)}
                                  alt={review.userName}
                                  width={40}
                                  height={40}
                                  className="w-full h-full object-cover"
                                  unoptimized
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900 leading-tight">{review.userName}</p>
                              </div>
                            </div>
                            <span className="text-xs text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' })}
                            </span>
                          </div>

                          <p className="text-gray-700 mt-4 leading-relaxed break-words line-clamp-3" style={{ display: '-webkit-box', WebkitLineClamp: 3 as unknown as number, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {linkifyText(review.comment)}
                          </p>

                          {review.images && review.images.length > 0 && (
                            <div className="mt-3">
                              <div className="flex flex-wrap gap-2">
                                {review.images.map((img: string, imgIdx: number) => (
                                  <div
                                    key={`review-${idx}-img-${imgIdx}`}
                                    className="w-20 h-20 rounded-md overflow-hidden border border-gray-200 cursor-pointer hover:opacity-90 transition-opacity"
                                    onClick={(e) => { e.stopPropagation(); window.open(img, '_blank'); }}
                                  >
                                    <Image src={img} alt={`Review image ${imgIdx + 1}`} width={80} height={80} className="w-full h-full object-cover" unoptimized />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-between mt-5">
                            <div className="flex text-yellow-500">
                              {Array(5).fill(0).map((_, i) => (
                                <Star key={`rev-star-${idx}-${i}`} size={18} fill={i < review.rating ? 'currentColor' : 'none'} />
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-gray-400 mb-2">
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <p className="text-gray-600 text-lg">No reviews yet</p>
                    <p className="text-gray-500 text-sm mt-1">Be the first to review this product!</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Shipping and Return Policy</h2>
                <div className="prose max-w-none text-gray-700">
                  <h3 className="text-lg font-semibold text-gray-800">Shipping</h3>
                  <p>Any product you purchase from Axion through any platform, including website, Facebook, and Instagram, will come with free shipping. We offer shipping services throughout Pakistan and you are automatically eligible for free shipping upon ordering any product(s).</p>
                  <h3 className="text-lg font-semibold text-gray-800 mt-4">Return policy</h3>
                  <p>If any product arrives to you damaged or discolored, you can file for return. Do note that the return filing should be immediate upon receiving the parcel. The company will look into the matter and facilitate accordingly. We are open to any returns if the product you receive does not satisfy its description.</p>
                  <p className="mt-4 font-medium">Do note the following when ordering:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>The color of the item may vary slightly because of various factors including your screen colors and monitor brightness.</li>
                    <li>We request you to allow for slight deviation in measurement data.</li>
                  </ol>
                  <p className="mt-4">If you have any query regarding your orders or you are having trouble dealing with a parcel/shipment, you can contact us at <span className="font-semibold">{process.env.NEXT_PUBLIC_WHATSAPP}</span>.</p>
                  <p className="mt-4">For the full policy, see our <Link href="/shipping-policy" className="text-brand underline">Shipping and Return Policy</Link> page.</p>
                </div>
              </div>
            )}

            {/* Review Detail Dialog */}
            <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
              <DialogContent overlayClassName="bg-black/20 backdrop-blur-sm" className="sm:max-w-xl max-h-[80vh] p-0">
                {selectedReview && (
                  <ScrollArea className="max-h-[80vh] p-6">
                    <div className="space-y-4">
                      <DialogHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                              <Image
                                src={selectedReview.userImage || getUserAvatar(selectedReview.userEmail || selectedReview.userName)}
                                alt={selectedReview.userName}
                                width={44}
                                height={44}
                                className="w-full h-full object-cover"
                                unoptimized
                              />
                            </div>
                            <div>
                              <DialogTitle className="leading-tight">{selectedReview.userName}</DialogTitle>
                              <DialogDescription>
                                {new Date(selectedReview.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' })}
                              </DialogDescription>
                            </div>
                          </div>
                        </div>
                      </DialogHeader>
                      <div className="flex text-yellow-500">
                        {Array(5).fill(0).map((_, i) => (
                          <Star key={`dialog-star-${i}`} size={18} fill={i < selectedReview.rating ? 'currentColor' : 'none'} />
                        ))}
                      </div>
                      <div className="text-gray-800 leading-relaxed overflow-wrap-anywhere max-w-full overflow-hidden break-all">
                        {linkifyText(selectedReview.comment)}
                      </div>
                      {selectedReview.images && selectedReview.images.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Photos</h4>
                          <div className="grid grid-cols-3 gap-2">
                            {selectedReview.images.map((img: string, imgIdx: number) => (
                              <div key={`dialog-img-${imgIdx}`} className="aspect-square rounded-lg overflow-hidden border border-gray-200 cursor-pointer hover:opacity-90 transition-opacity" onClick={(e) => { e.stopPropagation(); window.open(img, '_blank'); }}>
                                <Image src={img} alt={`Review image ${imgIdx + 1}`} width={120} height={120} className="w-full h-full object-cover" unoptimized />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {relatedProducts}
      </div>
    </>
  );
};

export default ProductPageClient;
