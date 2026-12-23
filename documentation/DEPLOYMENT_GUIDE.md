# Deployment Guide - SSR Optimization

## Environment Variables Required

For the SSR optimization to work on production, you **MUST** set one of these environment variables to your production domain:

### **Option 1: Use NEXT_PUBLIC_SITE_URL (Recommended)**

```bash
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

### **Option 2: Use NEXT_PUBLIC_BASE_URL**

```bash
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
```

### **Option 3: Use NEXT_PUBLIC_API_URL**

```bash
NEXT_PUBLIC_API_URL=https://yourdomain.com
```

**Note:** The code will try these in order:
1. `NEXT_PUBLIC_BASE_URL` (if you already have this)
2. `NEXT_PUBLIC_SITE_URL` (if you already have this)
3. `NEXT_PUBLIC_API_URL` (legacy)
4. `VERCEL_URL` (Vercel automatic)
5. Falls back to `localhost` (will fail on production)

**Examples:**
- Vercel: `https://axion-lighting.vercel.app`
- Custom domain: `https://www.axionlights.com`
- Netlify: `https://axion-lighting.netlify.app`

---

## Platform-Specific Instructions

### **Vercel Deployment**

1. **Go to your Vercel project dashboard**
2. **Settings** → **Environment Variables**
3. **Add or update variable:**
   - Key: `NEXT_PUBLIC_SITE_URL` (or `NEXT_PUBLIC_BASE_URL`)
   - Value: `https://your-vercel-app.vercel.app` (or your custom domain)
   - Environment: **Production**, **Preview**, and **Development**
4. **Redeploy** your application

**Note:** Vercel automatically provides `VERCEL_URL` which our code uses as a fallback, but explicit `NEXT_PUBLIC_API_URL` is recommended.

---

### **Netlify Deployment**

1. **Go to Site settings** → **Environment variables**
2. **Add new variable:**
   - Key: `NEXT_PUBLIC_API_URL`
   - Value: `https://your-netlify-app.netlify.app` (or your custom domain)
3. **Trigger a new deploy**

---

### **Other Platforms (AWS, Railway, Render, etc.)**

Add the environment variable in your platform's dashboard:

```bash
NEXT_PUBLIC_API_URL=https://your-production-domain.com
```

---

## How It Works

### **Development (Local)**
```typescript
const baseUrl = 'http://localhost:3000';  // Auto-detected
```

### **Production (Deployed)**
```typescript
// Priority order:
// 1. NEXT_PUBLIC_API_URL (explicit - recommended)
// 2. VERCEL_URL (Vercel automatic)
// 3. Falls back to localhost (will fail on production)

const baseUrl = process.env.NEXT_PUBLIC_API_URL 
  || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
```

---

## Troubleshooting

### **Issue: Featured Products / Sale Section Not Showing**

**Symptoms:**
- Works on `localhost:3000`
- Empty on production deployment
- No errors in console

**Cause:** `NEXT_PUBLIC_API_URL` is not set, so SSR tries to fetch from `http://localhost:3000` on the production server.

**Solution:**
1. Add `NEXT_PUBLIC_API_URL` environment variable in your deployment platform
2. Set it to your production domain
3. Redeploy the application
4. Clear cache (hard refresh with Ctrl+Shift+R)

---

### **Issue: CORS Errors**

**Symptoms:**
- API calls fail with CORS errors
- `Access-Control-Allow-Origin` errors

**Solution:**
Ensure your API routes accept requests from your domain. If using external API, whitelist your domain.

---

### **Issue: Stale Data After Deployment**

**Symptoms:**
- Old products/sales showing
- Changes not reflecting

**Cause:** Data is cached for 1 hour (3600s)

**Solutions:**
1. **Wait 1 hour** for automatic revalidation
2. **Redeploy** the application (triggers fresh build)
3. **Reduce cache time** (edit `revalidate` value in fetch calls)

```typescript
fetch(url, { 
  next: { revalidate: 300 } // 5 minutes instead of 1 hour
})
```

---

## Testing Deployment

### **1. Check Environment Variables**

In your deployment platform, verify:
```bash
NEXT_PUBLIC_API_URL=https://your-domain.com  ✅
```

### **2. Check Build Logs**

Look for SSR fetch logs:
```
[FeaturedProducts SSR] Fetching from: https://your-domain.com
[OnSale SSR] Fetching from: https://your-domain.com
[BlogSection SSR] Fetching from: https://your-domain.com
```

### **3. Verify Homepage**

Visit your production URL and check:
- ✅ Featured Products section shows products
- ✅ On Sale section shows sale products
- ✅ Blog section shows blog posts
- ✅ No loading spinners (data pre-rendered)

### **4. Check Network Tab**

Open browser DevTools → Network tab:
- ❌ Should see **0 API calls** to `/api/products`, `/api/sale`, `/api/blogs` on initial load
- ✅ Data already in HTML source (View Page Source)

---

## Quick Fix Checklist

If featured products/sale are not showing on production:

- [ ] Add `NEXT_PUBLIC_API_URL` environment variable
- [ ] Set value to your production domain (with https://)
- [ ] Redeploy the application
- [ ] Hard refresh browser (Ctrl+Shift+R)
- [ ] Check build logs for fetch URLs
- [ ] Verify data in page source (View Page Source, search for product names)

---

## Performance Monitoring

After deployment, monitor:

1. **Lighthouse Scores** (target: 90+ on mobile)
2. **Time to First Byte (TTFB)** (should be low due to cache)
3. **Largest Contentful Paint (LCP)** (should be <2.5s)
4. **API Response Times** (check Vercel/Netlify analytics)

---

## Cache Management

### **Current Cache Strategy:**
- **Revalidation**: Every 1 hour (3600 seconds)
- **Type**: Stale-While-Revalidate
- **Behavior**: Serves cached data, revalidates in background

### **To Adjust Cache Time:**

Edit these files and change `revalidate` value:
- `src/features/landing-page/FeaturedProducts.tsx`
- `src/features/landing-page/OnSale.tsx`
- `src/features/landing-page/BlogSection.tsx`

```typescript
fetch(url, { 
  next: { revalidate: 600 } // 10 minutes
})
```

### **To Disable Cache (Not Recommended):**

```typescript
fetch(url, { 
  cache: 'no-store' 
})
```

---

## Support

If issues persist after following this guide:

1. Check deployment platform logs
2. Verify `NEXT_PUBLIC_API_URL` is set correctly
3. Test API endpoints directly: `https://your-domain.com/api/products?featured=true`
4. Check if MongoDB connection is working on production

---

**Last Updated:** 2026-07-03  
**Version:** 1.0
