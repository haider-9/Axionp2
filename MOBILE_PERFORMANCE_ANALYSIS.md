# Mobile Performance Analysis - Axion Lighting Website

## Overview
This document identifies potential performance issues affecting mobile phone users.

---

## 🔴 **CRITICAL ISSUES**

### 1. **No Image Caching Strategy**
**Location**: All API routes fetching products/blogs/projects
**Issue**: Using `cache: 'no-store'` on all data fetches
```typescript
// Found in multiple files:
const res = await fetch(`${baseUrl}/api/products`, {
  cache: 'no-store',  // ❌ Forces fresh fetch every time
});
```
**Impact**: 
- Every page load fetches fresh data
- No browser caching
- Slow repeat visits
- High data usage on mobile

**Files Affected**:
- `src/app/products/page.tsx`
- `src/app/product/[slug]/page.tsx`
- `src/app/blog/page.tsx`
- `src/app/projects/page.tsx`

---

### 2. **Heavy Framer Motion Usage**
**Location**: Multiple components
**Issue**: `framer-motion` library loaded but might be used minimally
```typescript
import { motion } from 'framer-motion';  // Heavy library ~50KB
```
**Impact**:
- Adds ~50KB to bundle
- Animation overhead on mobile
- Possible jank on low-end devices

**Files Affected**:
- `src/components/Layout.tsx`
- `src/app/product/[slug]/ProductPageClient.tsx`

---

### 3. **All Homepage Sections Load Simultaneously**
**Location**: `src/app/page.tsx`
**Issue**: No lazy loading or code splitting for below-fold content
```typescript
// All components load immediately
<HeroSection />
<ExploreSection />
<Collections />
<Featured />           // Heavy - fetches products
<SaleSection />        // Heavy - fetches sale data
<TestimonialsSection />
<ClientsMarquee />
<HowItWorksSection />
<BulkOrder />
<BlogSection />        // Heavy - fetches blogs
<NewsletterSection />
```
**Impact**:
- Large initial bundle
- Slow First Contentful Paint (FCP)
- Mobile browsers struggle with many components

---

## 🟠 **MAJOR ISSUES**

### 4. **Unoptimized Images**
**Location**: Multiple files
**Issues**:
- JPEG/PNG files used instead of WebP
- No explicit `sizes` attribute on most images
- Some images lack `priority` flag

**Examples**:
```typescript
// ❌ No sizes attribute, default loading
<Image src="/hero-section-31.jpg" />

// ❌ Large PNG instead of WebP
src="/Logo.png"

// ❌ Heavy background images
src="/collection-3.jpg"
```

**Impact**:
- Larger file sizes
- More data usage
- Slower loading on mobile

**Files Affected**:
- `src/features/landing-page/HeroSection.tsx`
- `src/features/landing-page/CollectionSection.tsx`
- `src/features/landing-page/OnSale.tsx`
- `src/app/layout.tsx`

---

### 5. **Heavy TipTap/TinyMCE Editors**
**Location**: Package dependencies
**Issue**: Both rich text editors in dependencies
```json
"@tinymce/tinymce-react": "^6.3.0",   // ~200KB
"@tiptap/react": "^3.3.1",             // ~100KB
"@tiptap/starter-kit": "^3.3.1",
// + 10 more @tiptap extensions
```
**Impact**:
- Large bundle size
- Not needed on client-side for viewing
- Should be admin-only

---

### 6. **Multiple Animation Classes**
**Location**: Throughout components
**Issue**: Many `transition-all` and `animate-pulse` classes
```typescript
className="transition-all duration-300"  // Animates ALL properties
className="animate-pulse"  // Continuous animation
```
**Impact**:
- CPU-intensive on mobile
- Battery drain
- Janky animations on low-end devices

**Files Affected**: 30+ files

---

## 🟡 **MODERATE ISSUES**

### 7. **Product Review Calculation on Every Request**
**Location**: `src/app/api/products/route.ts` & `src/app/api/products/[slug]/route.ts`
**Issue**: Complex aggregation queries on every product fetch
```typescript
// Runs MongoDB aggregation for EVERY product
const reviewCounts = await Review.aggregate([
  { $match: { productId: { $in: productIds } }},
  { $group: { _id: '$productId', ... }}
]);
```
**Impact**:
- Slow API responses
- Database overhead
- Should be cached or precomputed

---

### 8. **No Component Code Splitting**
**Location**: All page components
**Issue**: No dynamic imports for heavy components
```typescript
// ❌ Static import loads immediately
import QuickView from '@/components/QuickView';
import VariantSelector from '@/components/VariantSelector';

// ✅ Should be:
const QuickView = dynamic(() => import('@/components/QuickView'));
```

---

### 9. **Heavy Dependencies**
**Package Analysis**:
```
@radix-ui/* packages: 15+ packages  (~100KB total)
@tiptap/* packages: 13 packages    (~150KB total)
framer-motion:                      (~50KB)
```

---

### 10. **Missing Suspense Boundaries**
**Issue**: Limited use of Suspense for data fetching
- Only used in: search, contact, products, blog pages
- Homepage has no Suspense boundaries
- Sub-components fetch data without Suspense

---

## 🟢 **MINOR ISSUES**

### 11. **Hover Effects on Mobile**
**Issue**: `:hover` effects don't work well on touch devices
```typescript
group-hover:scale-105
hover:bg-gray-100
```

---

### 12. **Console Logs in Production**
**Issue**: Debug logs still present
```typescript
console.log('=== SINGLE PRODUCT API DEBUG ===');
console.log('=== META FIELDS DEBUG ===');
```

---

## 📊 **PERFORMANCE METRICS ESTIMATION**

Based on issues found:

| Metric | Current (Estimated) | After Fixes (Target) |
|--------|---------------------|----------------------|
| **Bundle Size** | ~800KB | ~500KB (-37%) |
| **Initial Load** | 3-5s (3G) | 1.5-2.5s (3G) |
| **FCP** | 2-3s | 1-1.5s |
| **LCP** | 4-6s | 2-3s |
| **TTI** | 5-8s | 2-4s |

---

## 🎯 **RECOMMENDED FIXES (Priority Order)**

### **Phase 1: Quick Wins (1-2 days)**
1. ✅ **Enable caching**: Change `cache: 'no-store'` to `revalidate: 3600`
2. ✅ **Convert images to WebP**: Batch convert all JPEG/PNG to WebP
3. ✅ **Remove unused animations**: Replace `transition-all` with specific properties
4. ✅ **Add dynamic imports**: Lazy load QuickView, Modal components

### **Phase 2: Medium Effort (3-5 days)**
5. ✅ **Lazy load homepage sections**: Use Intersection Observer
6. ✅ **Optimize dependencies**: Tree-shake unused @radix-ui components
7. ✅ **Cache review calculations**: Precompute or add Redis cache
8. ✅ **Add proper Suspense boundaries**: Wrap data-fetching components

### **Phase 3: Major Refactoring (1-2 weeks)**
9. ✅ **Code splitting**: Split by route and component
10. ✅ **Image CDN**: Move to dedicated CDN with responsive images
11. ✅ **Server Components**: Convert more components to RSC
12. ✅ **Database optimization**: Add indexes, optimize queries

---

## 🔧 **TOOLS TO MEASURE IMPROVEMENTS**

1. **Lighthouse** (Mobile):
   ```bash
   npx lighthouse https://yoursite.com --view --preset=mobile
   ```

2. **WebPageTest**:
   - Test on real mobile devices
   - 3G/4G throttling

3. **Chrome DevTools**:
   - Performance tab
   - Network tab (Slow 3G throttling)
   - Coverage tab (unused code)

4. **Next.js Bundle Analyzer**:
   ```bash
   npm install @next/bundle-analyzer
   ```

---

## 📝 **NOTES**

- **Current strengths**: Using Next.js Image optimization, TypeScript
- **Main bottleneck**: No caching + heavy initial bundle
- **Target**: <2s LCP on 4G, <500KB initial bundle
- **Priority**: Fix caching first (biggest impact with least effort)

---

**Generated**: 2026-07-03
**Status**: Analysis Complete - No Changes Made
